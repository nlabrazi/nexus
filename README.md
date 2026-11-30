<a id="readme-top"></a>

<!-- PROJECT SHIELDS -->
[![Contributors][contributors-shield]][contributors-url]
[![Forks][forks-shield]][forks-url]
[![Stargazers][stars-shield]][stars-url]
[![Issues][issues-shield]][issues-url]
[![Proprietary License][license-shield]][license-url]
[![LinkedIn][linkedin-shield]][linkedin-url]

<!-- TABLE OF CONTENTS -->
<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#description">Description</a></li>
        <li><a href="#core-features">Core Features</a></li>
        <li><a href="#architecture">Architecture</a></li>
        <li><a href="#planned-features">Planned Features</a></li>
        <li><a href="#built-with">Built With</a></li>
      </ul>
    </li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
        <li><a href="#installation">Installation</a></li>
        <li><a href="#configuration">Configuration</a></li>
        <li><a href="#usage">Usage</a></li>
        <li><a href="#security-model">Security Model</a></li>
        <li><a href="#private-packaging">Private Packaging</a></li>
        <li><a href="#tests">Tests</a></li>
      </ul>
    </li>
    <li>
      <a href="#contributing">Contributing</a>
      <ul>
        <li><a href="#license">License</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>
    </li>
  </ol>
</details>

<!-- ABOUT THE PROJECT -->
<a id="about-the-project"></a>
# 🧠 About The Project — Nexus

<p align="center">
  <a href="https://github.com/nlabrazi/nexus">
    <img src="docs/banner.jpg" alt="Nexus Banner" width="100%" />
  </a>
</p>

<a id="description"></a>
### ℹ️ Description

**Nexus** is a private standalone TypeScript daemon (`Nexus.exe` + WSL backend) and mobile/web application (**Nuxt 4** + **Capacitor 8** Android) that turns a smartphone or browser into a real-time, voice-enabled remote control for local coding agents (**OpenAI Codex**, **Google Gemini Antigravity**, **Anthropic Claude Code**, and **Nexus Brain**).

The goal is simple: keep your real development environment, Git repositories, and agent CLIs safely on your workstation while interacting with them from anywhere on your private LAN or Tailscale network.

`Nexus.exe` runs quietly in the Windows System Tray, supervises the WSL `nexus-daemon` process (`dist/daemon.js`, default port `4040`), serves the static Web PWA, streams real-time WebSocket events, and orchestrates local coding agents against your repositories. *(Earlier VS Code extension entrypoints were retired in favor of this standalone unified daemon.)*

```text
📱 Android App (APK) / Web PWA
    ↓  (HTTP REST + WebSocket /ws + FCM Push)
🖥️ Nexus.exe (Windows Tray) ──► 🛡️ Nexus Unified Daemon (WSL :4040)
    ↓
🧠 Nexus Brain  |  🤖 OpenAI Codex  |  ✨ Gemini Antigravity  |  🟣 Claude Code
    ↓
📁 Active Git / Code Workspace
    ↓
🔄 Real-Time Streaming + Diff Inspector + Instant Approvals + Voice (TTS/STT)
    ↓
📱 Android App / Web PWA
```

Nexus does not replace your IDE, Git, Codex, Antigravity, or Claude Code — it acts as a unified, low-latency bridge between your workstation and mobile device.

---

<a id="core-features"></a>
### ⚡ Core Features

- 🖥️ **Native Windows System Tray (`Nexus.exe`)**: Single-click native C# launcher ([windows/NexusTray.cs](windows/NexusTray.cs)) supervising the WSL background daemon in `tmux`, with `/health` monitoring, one-click browser launch, Tailscale/LAN URL copy, and "Start with Windows" integration.
- 🔀 **Multi-Agent Orchestration**: Switch seamlessly between **Nexus Brain**, **OpenAI Codex**, **Google Gemini Antigravity (`agy`)**, and **Anthropic Claude Code (`claude`)** via a unified [`AgentService`](src/runtime/agent-service.ts) contract covering session lifecycle, model & reasoning-effort selection, token telemetry, turn timeouts, and cancellation.
- 🧠 **Nexus Brain (Cloud Providers & Local Fallback)**: Conversational assistant for brainstorming, architecture, and read-only codebase exploration routed through Cerebras, Groq, Gemini, free OpenRouter models, and local Ollama fallback — consuming zero paid coding-agent quota during planning. Persists persona, preferences, and project memory locally and via Upstash Redis. Includes one-tap **Brain → Code Handoff**. See [docs/brain-cloud.md](docs/brain-cloud.md) and [docs/agent-memory.md](docs/agent-memory.md).
- 🤖 **OpenAI Codex Integration**: Communicates via `codex app-server --stdio` over JSON-RPC with workspace-bound session reuse, streaming deltas, diff capture, and interactive approvals. See [docs/codex-sessions.md](docs/codex-sessions.md).
- ✨ **Google Gemini Antigravity Integration**: Headless persistent execution via the `agy` CLI with NDJSON streaming (`stream-json`), workspace binding, Git branch synchronization, and quota telemetry. See [docs/antigravity-setup.md](docs/antigravity-setup.md).
- 🟣 **Anthropic Claude Code Integration**: Headless streaming JSON execution (`--output-format stream-json --verbose`) with per-workspace session continuation (`--resume`), persisted model and effort preferences (`claude-sonnet-4-6`, reasoning effort), cumulative token/cost telemetry stored via `KeyValueStorage`, and live tool/file progress tracking.
- ⚡ **Instant Remote Approvals & Push Notifications**: Real-time WebSocket approval modals with haptic feedback, native Android notifications, and **Firebase Cloud Messaging (FCM HTTP v1)** wake-up push alerts when the device is locked or backgrounded. Fail-closed posture rejects unknown or expired approvals automatically.
- 🔍 **Visual Git Diff Inspector**: Per-message collapsible unified diff viewer with `+additions` / `-deletions` counts and syntax-highlighted hunks.
- 🗣️ **Voice Dictation (STT) & Vocal Responses (TTS)**: Inline native Android speech recognition and fallback local Whisper (`faster-whisper`) transcription, paired with **Fish Audio** neural TTS and automatic fallback to native Android / Web `SpeechSynthesis`. See [docs/speech-local.md](docs/speech-local.md) and [docs/speech-voice.md](docs/speech-voice.md).
- 📊 **Live Usage, Quota & Reliability Telemetry**: Tracks Brain provider rate limits, active agent sessions, context window utilization, quota reset timers, and client states (`READY`, `THINKING`, `CODING`, `SPEAKING`, `ERROR`, `OFFLINE`). See [docs/usage-dashboard.md](docs/usage-dashboard.md), [docs/logging.md](docs/logging.md), and [docs/reliability-audit.md](docs/reliability-audit.md).
- ⚙️ **Tooling & Automation**: Shared `@nlabrazi/config-biome` checks, Node built-in test runner with coverage enforcement, Jenkins CI (`nabster-ci` on Node 24), and Renovate (`dev-platform` base preset).

---

<a id="architecture"></a>
### 🏗️ Architecture

```text
nexus/
├── src/
│   ├── daemon/
│   │   ├── cli.ts                  # Unified daemon CLI entrypoint (dist/daemon.js)
│   │   ├── daemon-server.ts        # HTTP REST API, static PWA server & WebSocket hub
│   │   └── ws-connection.ts        # RFC 6455 WebSocket frame parser & sender
│   ├── runtime/
│   │   ├── nexus-runtime.ts        # Headless multi-agent orchestrator
│   │   ├── agent-service.ts        # Unified AgentService interface & shared helpers
│   │   ├── model-preferences.ts    # Shared per-workspace model preference store
│   │   ├── session-persistence.ts  # Shared per-workspace session store
│   │   ├── project-registry.ts     # Workspace discovery & registration
│   │   ├── usage-dashboard.ts      # Agent & Brain quota/telemetry aggregator
│   │   ├── workspace.ts            # Standalone WorkspaceGuard
│   │   └── storage.ts              # Key-value storage abstraction
│   ├── conversational/             # Nexus Brain (Cloud providers + Ollama + read-only tools)
│   ├── codex/                      # OpenAI Codex App Server JSON-RPC client & service
│   ├── antigravity/                # Google Gemini Antigravity (agy) NDJSON client & service
│   ├── claude/                     # Anthropic Claude Code CLI client, model & session service
│   ├── memory/                     # Local file & Upstash Redis HybridStorage
│   ├── notifications/              # Firebase Cloud Messaging (FCM HTTP v1) push service
│   ├── security/                   # Token authentication & IP rate-limiting
│   ├── speech/                     # Local STT worker bridge & Fish Audio TTS service
│   ├── logging/                    # Persistent structured daemon logging
│   └── workspace/                  # Git & filesystem safety preflight checks
├── web/
│   ├── app/
│   │   ├── app.vue                 # Main workspace & HUD shell
│   │   ├── components/             # Modular Vue 3 components (Diff, Approvals, Picker, Quota)
│   │   ├── composables/            # Vue composables (Speech, Voice, Notifications, Agent, Chat)
│   │   ├── types/                  # Shared frontend TypeScript definitions
│   │   └── utils/                  # Pure logic (diff parser, markdown, speech, handoff)
│   └── android/                    # Capacitor 8 Android native project (ForegroundService + FCM)
└── windows/
    ├── NexusTray.cs                # Native Windows System Tray launcher source
    └── build-exe.bat               # One-click csc.exe compiler for Nexus.exe
```

---

<a id="planned-features"></a>
## 🚀 Planned Features

- [x] Unified standalone daemon (`dist/daemon.js`) with HTTP REST, WebSocket streaming, and dynamic port handling
- [x] Native Windows System Tray launcher (`Nexus.exe`)
- [x] Nuxt 4 & Capacitor 8 Android mobile client with ForegroundService and FCM push notifications
- [x] Multi-backend orchestration: Nexus Brain, OpenAI Codex, Gemini Antigravity, and Claude Code (with model selection & session persistence)
- [x] Brain → Code one-tap handoff, collapsible unified Git diff inspector, and live quota dashboard
- [x] Fish Audio neural TTS + native Android TTS/STT voice pipeline and Upstash Redis hybrid persistence
- [ ] Multi-node remote workstation federation
- [ ] Custom voice wake-word on Android client
- [ ] Automated background test runner notifications

---

<a id="built-with"></a>
### 🏗️ Built With

* [![TypeScript][TypeScript.io]][TypeScript-url]
* [![Node.js][NodeJS.io]][NodeJS-url]
* [![Nuxt][Nuxt.js]][Nuxt-url]
* [![Vue.js][Vue.js]][Vue-url]
* [![Capacitor][Capacitor.io]][Capacitor-url]
* [![Windows][Windows.io]][Windows-url]
* [![Android][Android.io]][Android-url]
* [![esbuild][esbuild.io]][esbuild-url]
* [![Biome][Biome.io]][Biome-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- GETTING STARTED -->
<a id="getting-started"></a>
# ✅ Getting Started

<a id="prerequisites"></a>
### 📋 Prerequisites

- **Windows 10/11** with **WSL2** (Linux environment)
- **Node.js 24+** & **npm** in WSL
- **`tmux`** in WSL (used by `Nexus.exe` to supervise the background daemon)
- At least one coding agent CLI installed and authenticated in WSL:
  - **OpenAI Codex** (`codex --version`, `codex login status`) — see [docs/codex-sessions.md](docs/codex-sessions.md)
  - **Google Gemini Antigravity** (`agy --version`, `agy models`) — see [docs/antigravity-setup.md](docs/antigravity-setup.md)
  - **Anthropic Claude Code** (`claude --version`)
- Optional: **JDK 21 + Android SDK Platform 35** for building the Capacitor Android APK locally

<a id="installation"></a>
### 💻 Installation

```bash
# Clone the repository
git clone https://github.com/nlabrazi/nexus.git
cd nexus

# Install daemon dependencies and web/mobile client dependencies
npm ci
npm --prefix web ci

# Validate types, lint, bundle the daemon, and generate the static web client
npm run typecheck
npm run check
npm run package
npm run web:build
```

See [docs/development.md](docs/development.md) for detailed development workflows.

<a id="configuration"></a>
### 🧩 Configuration

Copy `.env.example` to `.env` and fill in your local values (never commit `.env`, `firebase-service-account.json`, or `google-services.json`):

```bash
cp .env.example .env
```

Main configuration groups in `.env`:

- **Core daemon**: `NEXUS_CORE_PORT` (default `4040`), `NEXUS_CORE_HOST`, `NEXUS_CORE_AUTH_TOKENS`, `NEXUS_LOG_LEVEL`
- **Nexus Brain providers**: `NEXUS_BRAIN_BACKEND` (`auto` / `ollama` / pinned cloud), `OLLAMA_HOST`, `CEREBRAS_API_KEY`, `GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY` (see [docs/brain-cloud.md](docs/brain-cloud.md))
- **Hybrid memory**: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `UPSTASH_API_KEY`
- **Voice TTS**: `FISH_API_KEY`, `FISH_REFERENCE_ID`, `FISH_MODEL` (see [docs/speech-voice.md](docs/speech-voice.md))

<a id="usage"></a>
### ▶️ Usage

```bash
# Run the unified daemon directly in WSL
npm run daemon

# Start the Nuxt 4 web client in development mode (http://localhost:3000)
npm run web:dev

# Build the production daemon bundle (dist/daemon.js) and static web PWA (web/.output/public)
npm run package
npm run web:build
```

**Windows System Tray (`Nexus.exe`)**:
1. Launch `Nexus.exe` on Windows (or enable **Start with Windows** in the tray menu) to start `dist/daemon.js` inside a detached WSL `tmux` session (`nexus-daemon`).
2. Right-click the tray icon to check daemon health, open `http://localhost:4040`, copy your Tailscale/LAN mobile URL, or restart/stop the daemon.

**Mobile & Web controls**: Switch between **Nexus Brain** and coding agents (**Codex / Antigravity / Claude**), select models and reasoning effort (`low`, `medium`, `high`, `xhigh`), dictate prompts by voice, trigger **Brain → Code Handoff**, inspect syntax-highlighted Git diffs, and approve sensitive operations remotely.

<a id="security-model"></a>
### 🔐 Security Model

Nexus grants remote control over local coding agents and therefore defaults to **fail closed**:

- **Authentication & transport**: Bearer token authentication (`Authorization: Bearer <token>`) with IP brute-force rate limiting and strict HTTP body size limits; designed for private LAN or encrypted **Tailscale** (`100.x.y.z`) networks.
- **Scoped sandboxing & approvals**: Agents operate strictly within registered workspaces; sensitive actions require explicit remote approval and automatically expire/fail closed.
- **Workspace & Git safety**: Preflight filesystem and Git checks run before branch switches or risky operations — see [docs/workspace-safety.md](docs/workspace-safety.md) and [docs/codex-errors.md](docs/codex-errors.md).

<a id="private-packaging"></a>
### 📦 Private Packaging

```bash
# 1. Build the daemon bundle and static PWA in WSL
npm run package
npm run web:build

# 2. Compile Nexus.exe on Windows CMD/PowerShell
#    windows\build-exe.bat

# 3. Sync and build the Capacitor Android APK
npm run android:sync
npm run android:build

# Bump patch version across daemon, web, tray, and Gradle, then build APK
npm run android:release
```

Binary artifacts (`*.exe`, `*.apk`) are excluded via `.gitignore`.

<a id="tests"></a>
### 🧪 Tests

```bash
# TypeScript type-checking and Biome check
npm run typecheck
npm run check

# Run daemon & runtime unit tests (Node built-in test runner)
npm test

# Run daemon unit tests with coverage (75% line coverage threshold)
npm run test:coverage

# Run web client unit tests and coverage
npm --prefix web run test:unit
npm --prefix web run test:coverage
```

Test coverage spans the daemon HTTP/WebSocket server, `NexusRuntime`, `CodexService`, `AntigravityService`, `ClaudeCodeService` (model selection, session persistence, telemetry), `ConversationalService`, `HybridStorage`, `ProjectRegistry`, `FcmService`, `WorkspaceGuard`, speech services, and frontend utilities. See [docs/regression-tests.md](docs/regression-tests.md) and [docs/session-persistence.md](docs/session-persistence.md).

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTRIBUTING -->
<a id="contributing"></a>
# 🙌 Contributing

This is a proprietary personal project. External pull requests and contributions are not accepted.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- LICENSE -->
<a id="license"></a>
### 📄 License

**Proprietary — All rights reserved.** No permission is granted to use, copy, modify, distribute, sublicense, or sell this software without prior written authorization from the copyright holder. Third-party components remain subject to their respective licenses. See [LICENSE](LICENSE) for full terms.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTACT -->
<a id="contact"></a>
### 📬 Contact

- 💼 [LinkedIn][linkedin-url]
- 🌐 [Portfolio](https://www.nabster.dev/)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- MARKDOWN LINKS & IMAGES -->
[contributors-shield]: https://img.shields.io/github/contributors/nlabrazi/nexus.svg?style=for-the-badge
[contributors-url]: https://github.com/nlabrazi/nexus/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/nlabrazi/nexus.svg?style=for-the-badge
[forks-url]: https://github.com/nlabrazi/nexus/network/members
[stars-shield]: https://img.shields.io/github/stars/nlabrazi/nexus.svg?style=for-the-badge
[stars-url]: https://github.com/nlabrazi/nexus/stargazers
[issues-shield]: https://img.shields.io/github/issues/nlabrazi/nexus.svg?style=for-the-badge
[issues-url]: https://github.com/nlabrazi/nexus/issues
[license-shield]: https://img.shields.io/badge/license-Proprietary-red?style=for-the-badge
[license-url]: LICENSE
[linkedin-shield]: https://img.shields.io/badge/-LinkedIn-black.svg?style=for-the-badge&logo=linkedin&colorB=555
[linkedin-url]: https://www.linkedin.com/in/nabil-labrazi/
[TypeScript.io]: https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white
[TypeScript-url]: https://www.typescriptlang.org/
[NodeJS.io]: https://img.shields.io/badge/Node.js_24-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white
[NodeJS-url]: https://nodejs.org/
[Nuxt.js]: https://img.shields.io/badge/Nuxt_4-00DC82?style=for-the-badge&logo=nuxtdotjs&logoColor=white
[Nuxt-url]: https://nuxt.com/
[Vue.js]: https://img.shields.io/badge/Vue_3-4FC08D?style=for-the-badge&logo=vuedotjs&logoColor=white
[Vue-url]: https://vuejs.org/
[Capacitor.io]: https://img.shields.io/badge/Capacitor_8-119EFF?style=for-the-badge&logo=capacitor&logoColor=white
[Capacitor-url]: https://capacitorjs.com/
[Windows.io]: https://img.shields.io/badge/Windows-0078D6?style=for-the-badge&logo=windows&logoColor=white
[Windows-url]: https://www.microsoft.com/windows
[Android.io]: https://img.shields.io/badge/Android-3DDC84?style=for-the-badge&logo=android&logoColor=white
[Android-url]: https://developer.android.com/
[esbuild.io]: https://img.shields.io/badge/esbuild-FFCF00?style=for-the-badge&logo=esbuild&logoColor=black
[esbuild-url]: https://esbuild.github.io/
[Biome.io]: https://img.shields.io/badge/Biome-60A5FA?style=for-the-badge&logo=biome&logoColor=white
[Biome-url]: https://biomejs.dev/
