import { DiagnosticError, logger, registerLogSecret } from '../logging/logger'
import { ProviderUsage } from '../runtime/dashboard-types'
import { brainDecisionJsonSchema, brainSystemPrompt, parseBrainDecision } from './brain-decision'
import { BrainDecision, BrainMessage, BrainModel } from './model'
import {
  emptyProviderUsage,
  mergeQuotaMetrics,
  readOpenRouterQuota,
  readQuotaHeaders,
  recordTokenUsage,
} from './provider-usage'
import { ConversationProjectContext } from './types'

export type CloudProvider = 'cerebras' | 'groq' | 'gemini' | 'openrouter'
export type ProviderFailure =
  | 'rate_limited'
  | 'quota_exhausted'
  | 'unavailable'
  | 'timeout'
  | 'network'
  | 'invalid_response'
  | 'authentication'
  | 'configuration'
  | 'refused'
export class BrainProviderError extends DiagnosticError {
  constructor(
    readonly provider: string,
    readonly code: ProviderFailure,
  ) {
    super(
      `Nexus Brain (${provider}) : ${code}. ${code === 'authentication' ? 'Vérifiez la clé API sur le poste Nexus.' : code === 'configuration' ? 'Vérifiez le modèle et la configuration du fournisseur.' : 'La demande n’a pas pu aboutir.'}`,
    )
    this.name = 'BrainProviderError'
  }
  get retryable(): boolean {
    return !['authentication', 'configuration', 'refused'].includes(this.code)
  }
}

const ENDPOINTS: Record<Exclude<CloudProvider, 'gemini'>, string> = {
  cerebras: 'https://api.cerebras.ai/v1/chat/completions',
  groq: 'https://api.groq.com/openai/v1/chat/completions',
  openrouter: 'https://openrouter.ai/api/v1/chat/completions',
}
export interface CloudBrainOptions {
  readonly provider: CloudProvider
  readonly apiKey: string
  readonly model: string
  readonly timeoutMs?: number
}

/** One bounded request, without SDK retries or logging of provider response bodies. */
export class CloudBrainModel implements BrainModel {
  readonly provider: CloudProvider
  readonly model: string
  private readonly usage: ProviderUsage
  private quotaRefresh?: Promise<void>
  private quotaCheckedAt?: number
  constructor(private readonly options: CloudBrainOptions) {
    this.provider = options.provider
    this.model = options.model
    this.usage = emptyProviderUsage(this.provider, this.model, true)
    registerLogSecret(options.apiKey)
    if (
      !options.apiKey.trim() ||
      !options.model.trim() ||
      (this.provider === 'openrouter' &&
        this.model !== 'openrouter/free' &&
        !this.model.endsWith(':free'))
    ) {
      throw new BrainProviderError(this.provider, 'configuration')
    }
  }

  getUsage(): ProviderUsage {
    return structuredClone(this.usage)
  }

  async refreshQuota(): Promise<void> {
    if (this.provider !== 'openrouter') return
    if (this.quotaRefresh) return this.quotaRefresh
    if (this.quotaCheckedAt !== undefined && Date.now() - this.quotaCheckedAt < 60_000) return
    this.quotaCheckedAt = Date.now()
    this.quotaRefresh = (async () => {
      try {
        const response = await fetch('https://openrouter.ai/api/v1/key', {
          headers: { Authorization: `Bearer ${this.options.apiKey}` },
          signal: AbortSignal.timeout(4000),
          redirect: 'error',
        })
        if (!response.ok) {
          void response.body?.cancel().catch(() => {})
          throw new Error('quota unavailable')
        }
        const body = (await response.json()) as { data?: Record<string, unknown> }
        const metrics = body?.data ? readOpenRouterQuota(body.data) : []
        this.usage.limits = mergeQuotaMetrics(this.usage.limits, metrics)
        this.usage.quotaStatus = metrics.length ? 'available' : 'unavailable'
      } catch {
        this.usage.quotaStatus = 'unavailable'
      }
    })()
    try {
      await this.quotaRefresh
    } finally {
      this.quotaRefresh = undefined
    }
  }

  async decide(
    messages: readonly BrainMessage[],
    project: ConversationProjectContext | undefined,
    toolsAllowed: boolean,
    signal: AbortSignal,
  ): Promise<BrainDecision> {
    signal.throwIfAborted()
    const startedAt = Date.now()
    this.usage.requests++
    this.usage.lastRequestAt = startedAt
    this.usage.lastStatus = 'running'
    const deadline = AbortSignal.timeout(this.options.timeoutMs ?? 15_000)
    const combined = AbortSignal.any([signal, deadline])
    const system = brainSystemPrompt(project, toolsAllowed)
    const gemini = this.provider === 'gemini'
    const url = gemini
      ? `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:generateContent`
      : ENDPOINTS[this.provider as Exclude<CloudProvider, 'gemini'>]
    const provider = this.provider
    const model = this.model
    const formatMessageText = (m: BrainMessage): string =>
      m.role === 'assistant' ? JSON.stringify({ action: 'reply', text: m.text }) : m.text
    function failInvalid(reason: string): never {
      logger.warn('Brain', 'invalid_response', {
        provider,
        model,
        status: reason,
      })
      throw new BrainProviderError(provider, 'invalid_response')
    }
    const body = gemini
      ? {
          systemInstruction: { parts: [{ text: system }] },
          contents: messages.map((m) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: formatMessageText(m) }],
          })),
          generationConfig: {
            responseMimeType: 'application/json',
            responseJsonSchema: brainDecisionJsonSchema(toolsAllowed),
            maxOutputTokens: 4096,
          },
        }
      : {
          model: this.model,
          stream: false,
          max_tokens: 4096,
          messages: [
            { role: 'system', content: system },
            ...messages.map((m) => ({
              role: m.role === 'tool' ? 'user' : m.role,
              content: formatMessageText(m),
            })),
          ],
          response_format: { type: 'json_object' },
          ...(this.provider === 'openrouter' ? { provider: { require_parameters: true } } : {}),
        }
    try {
      const response = await fetch(url, {
        method: 'POST',
        redirect: 'error',
        signal: combined,
        headers: {
          'Content-Type': 'application/json',
          ...(gemini
            ? { 'x-goog-api-key': this.options.apiKey }
            : { Authorization: `Bearer ${this.options.apiKey}` }),
        },
        body: JSON.stringify(body),
      })
      this.usage.limits = mergeQuotaMetrics(
        this.usage.limits,
        readQuotaHeaders(this.provider, response.headers),
      )
      if (!response.ok) {
        // Never include the raw response: it can echo credentials or conversation text.
        const code: ProviderFailure =
          response.status === 429
            ? 'rate_limited'
            : response.status === 402
              ? 'quota_exhausted'
              : response.status === 401 || response.status === 403
                ? 'authentication'
                : response.status === 408
                  ? 'timeout'
                  : response.status >= 500
                    ? 'unavailable'
                    : 'configuration'
        void response.body?.cancel().catch(() => {})
        throw new BrainProviderError(this.provider, code)
      }
      const data = (await response.json()) as {
        choices?: Array<{
          message?: { content?: unknown; refusal?: string }
          finish_reason?: string
        }>
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string; thought?: boolean }> }
          finishReason?: string
        }>
        promptFeedback?: { blockReason?: string }
      }
      if (!data || typeof data !== 'object') failInvalid('non_object_payload')
      recordTokenUsage(this.usage, data)
      const actualModel = (data as { model?: unknown }).model
      if (typeof actualModel === 'string' && /^[a-zA-Z0-9_./:@-]{1,200}$/.test(actualModel))
        this.usage.actualModel = actualModel
      let raw: unknown
      if (gemini) {
        const candidate = data.candidates?.[0]
        if (
          data.promptFeedback?.blockReason ||
          (candidate?.finishReason && !['STOP', 'MAX_TOKENS'].includes(candidate.finishReason))
        )
          throw new BrainProviderError(this.provider, 'refused')
        if (candidate?.finishReason === 'MAX_TOKENS') failInvalid('max_tokens')
        raw = candidate?.content?.parts
          ?.filter((p) => !p.thought)
          .map((p) => p.text ?? '')
          .join('')
      } else {
        const choice = data.choices?.[0]
        if (choice?.message?.refusal || choice?.finish_reason === 'content_filter')
          throw new BrainProviderError(this.provider, 'refused')
        if (choice?.finish_reason && choice.finish_reason !== 'stop')
          failInvalid(choice.finish_reason === 'length' ? 'max_tokens' : 'unexpected_finish_reason')
        raw = choice?.message?.content
      }
      if (typeof raw !== 'string' || !raw.trim()) failInvalid('empty_content')
      try {
        const result = parseBrainDecision(raw, toolsAllowed)
        this.usage.lastStatus = 'success'
        return result
      } catch (parseError) {
        const reason =
          parseError instanceof Error
            ? parseError.message === 'Invalid decision JSON'
              ? 'invalid_json'
              : parseError.message === 'Invalid decision'
                ? 'non_object_decision'
                : parseError.message === 'Invalid decision shape'
                  ? 'invalid_shape'
                  : parseError.message === 'Tools are disabled'
                    ? 'tools_disabled'
                    : 'parse_failed'
            : 'parse_failed'
        failInvalid(reason)
      }
    } catch (error) {
      this.usage.lastStatus = signal.aborted
        ? 'cancelled'
        : deadline.aborted
          ? 'timeout'
          : error instanceof BrainProviderError
            ? error.code
            : error instanceof SyntaxError
              ? 'invalid_response'
              : 'failed'
      signal.throwIfAborted()
      if (deadline.aborted) throw new BrainProviderError(this.provider, 'timeout')
      if (error instanceof BrainProviderError) throw error
      if (error instanceof SyntaxError) failInvalid('response_json_parse')
      throw new BrainProviderError(this.provider, 'network')
    } finally {
      this.usage.lastDurationMs = Date.now() - startedAt
    }
  }
}
