# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [v1.6.0] - 2026-11-19

### Added

- Add model selection and session persistence with storage integration

### Changed

- Update test coverage configuration and daemon port handling
- Add comprehensive tests for daemon server endpoints and websocket connections

## [v1.5.4] - 2026-11-18

### Changed

- Add test coverage scripts and update gitignore

## [v1.5.3] - 2026-11-15

### Changed

- Update typescript and @types/node dependencies
- Remove renovate notification stage from Jenkinsfile
- Update vscode configuration files and add npm registry config

## [v1.5.2] - 2026-11-13

### Changed

- Add renovate configuration file

## [v1.5.1] - 2026-11-01

### Fixed

- Escape quotes in WSL command arguments

## [v1.5.0] - 2026-10-24

### Added

- Add mobile-friendly collapsible diff inspector on assistant messages
- Add git diff inspection endpoints and automated task diff capture
- Add collapsible live task progress with step-by-step disclosure
- Add 1-click Brain-to-Code handoff button on assistant proposals
- Synchronize chat history with Upstash on mobile and web with offline fallback
- Add /api/chat/history endpoints with Upstash persistence and 50-message bound

### Changed

- Remove obsolete VBS/PS1 scripts and extract embedded icon in Nexus.exe
- Remove deprecated VS Code extension entrypoint and commands
- Remove deprecated core, desktop node and protocol architecture
- Remove unused eslint setup, redundant web deps and empty test files
- Modularize app.vue into composables, components and shared types
- Unify AgentService contract, shared model types and error formatters
- Deduplicate session persistence, model preferences and brain instructions
- Deduplicate diff hunk parser and centralize API URL formatting
- Consolidate speech error classes into a single module
- Clean up fileSummary handling in daemon server
- Extract markdown rendering and haptic feedback into modular tested utilities
- Add unit test suites for ProjectRegistry and FcmService

### Fixed

- Remove obsolete mocha type definition from tsconfig
- Enforce HTTP body size limit in NexusCore and resolve Biome warnings
- Align claude backend support across protocol, desktop node and status
- Update default Gemini cloud model to gemini-3.5-flash-lite for sub-second responses

## [v1.4.0] - 2026-10-23

### Added

- Add Fish Audio TTS layer with custom reference_id and local TTS backup

### Changed

- Streamline Fish Audio settings into single editable field and remove backup selector
- Redesign Voice & STT settings with visual choice cards and clear engine separation
- Add empty lines to test and utility files

### Fixed

- Hoist voiceBackendStatus declaration to avoid TDZ initialization error
- Clarify Fish Audio placeholder and show server referenceId badge
- Default to s2.1-pro-free and auto-fallback from paid tier
- Remove Android Google popup, fix dictation race condition and speed up native TTS
- Unify persona and project memory sync, free-form context injection and decision parsing
- Make scroll-down affordance pills interactive with smooth scrolling

## [v1.3.0] - 2026-10-18

### Added

- Center approval modal with lighter backdrop blur and replace decision modal with discreet centered toast
- Parse verbose approval JSON into clear human-readable reason and action summary
- Add soft-edge scroll fade masks and scroll-down affordance hints
- Add brain mode purple theme, living heartbeat animations, and rotating home card borders
- Align settings navigation grid and fix reasoning effort selector layout
- Streamline shared top navbar and move mic button inside composer input
- Add Upstash-synced Persona & Memory editor and effort selector pills
- Add quick slash command bar and reset backend session on clearChat
- Support model context and reasoning effort selection with active model badge
- Add slash commands (/new, /status, /usage, /persona, /memory) and /api/sessions/reset
- Add /api/dashboard, /api/voice/* and fix /api/models/select
- Hydrate Upstash on startup and expose /api/persona and /api/projects/memory
- Display Claude Code token usage and cost in usage dashboard
- Wire Upstash storage, Claude dashboard metrics and session/model selection
- Support real 4.6/4.5 models, effort flag, session resume and token telemetry
- Persist global persona, project preferences and decisions in Upstash
- Add bidirectional Upstash Redis hydration and key listing
- Redesign UI with cyberpunk/hacker HUD, A/B mode home screen, and centered STT mic
- Integrate Claude Code agent, add Brain handoff to code, and clean obsolete docs
- Add native C# System Tray source and 1-click csc.exe compiler script for Nexus.exe
- Windows System Tray application with background daemon lifecycle
- Native Google FCM push notifications via HTTP v1 API
- Native Java heads-up notifications with SMS ringtone, vibration, and screen wakeup
- Foreground service, wake lock and high-priority notification channel for background alerts
- Live streaming, interactive question approvals, and local notifications
- Implement Upstash Redis, local file and hybrid persistence for sessions
- Switch default backend to codex and integrate real-time websocket streaming and approvals
- Add task history, async execution, DirectoryListing and approval status
- Enrich status and task completion payloads with active context
- Implement unified secure nexus daemon with jail, auth and http/ws api

### Changed

- Add mock for child process spawn in authentication test
- Update compile-tests script to clean output directory before compilation
- Format runtime status and file summary files
- Fix formatting to restore build pipeline
- Decouple and remove legacy telegram bridge and tests

### Fixed

- Add Nexus logo to SMS alerts and ensure delivery when app is minimized or closed
- Prevent 120s timeout during approvals and duplicate task collisions on background resume
- Track voice task IDs to prevent draftFromVoice TTS race condition
- Support Android ISO-3 French locales and empty voice list fallback
- Distinguish Claude and Gemini models in agy models parser
- Preserve conversation history across memory updates and inject persona
- Resolve status bar overlap with fitsSystemWindows and safe-area padding
- Resolve PowerShell 5.1 encoding syntax errors and dynamic paths
- Serve static web app on root and harden Windows tray launcher with logging
- Resolve target project path, expand scan depth and quiet poll logs

## [v1.2.0] - 2026-09-29

### Added

- Add project preferences, prompt context augmentation and persistent brain sessions
- Switch default TTS voice to Pierre (speakerId 1)
- Update branding and connection status UI
- Add filesystem request handling and API endpoints
- Add model and quota dashboard with gentle mobile motion
- Expose provider usage models and authenticated quota snapshots

### Changed

- Cleanup and improve brain decision parsing logic
- Cover dashboard accessibility and document quota semantics

### Fixed

- Prefer France voices and preserve native sentence flow

## [v1.1.0] - 2026-09-28

### Added

- Route configured providers with bounded failover and model selection
- Add structured Cerebras Groq Gemini and free OpenRouter adapters
- Improve Nexus interaction feedback
- Add speech configuration
- Improve speech output quality
- Add Nexus diagnostics command
- Persist Nexus runtime logs
- Add structured error reporting
- Add centralized Nexus logger
- Set default Ollama model to qwen3.6:27b-mtp-q4_K_M

### Changed

- Explain cloud credentials routing and release validation
- Audit Nexus routing logging speech and UI
- Exercise dictated replies through the Capacitor bridge
- Verify Nexus reliability integration and document validation
- Reduce unnecessary Nexus notifications
- Simplify runtime status indicators
- Simplify welcome screen and remove agent IA menu
- Format catch blocks and conditional statements for better readability

### Fixed

- Speak replies to dictated messages with native TTS
- Stabilize speech synthesis pipeline

## [v1.0.0] - 2026-09-28

### Added

- Auto-trigger approval popups, add model switcher, and restore tts
- Add model listing and selection protocol across core and desktop node
- Integrate local ollama brain model and free fallback
- Remove folder restrictions, clarify agent roles, and allow free code inspection
- Add vocal assistant responses, clean starter suggestions, and add brain handoff
- Expand brain exploration across projects and workspace paths
- Add new decision actions and android build scripts
- Add project memory tools to codex model
- Add project switching functionality and API endpoints
- Add approval alert system with badge and banner
- Add backend and project id filters to task listing api
- Add web public directory support and new npm scripts
- Integrate web PWA client into docker image
- Add telegram pairing functionality with environment variable support
- Implement approval relay with timeout handling and telegram integration
- Implement remote task execution and cancellation with heartbeat and reconnection
- Add WebSocket connection support to core and desktop modules
- Add standalone desktop node implementation with CLI and documentation
- Add restricted profile support with chatgpt requirement
- Introduce conversational agent abstraction
- Use Piper Jessica for voice acknowledgements
- Acknowledge Telegram voice instructions before agent turn

### Changed

- Format vue template for better readability
- Remove conversational module exports and clean up ollama model implementation
- Update codex model instructions and capabilities
- Apply obsidian titanium theme and thumb-driven mobile ergonomics
- Document Brain Ollama support, model switcher, auto approvals, and voice TTS
- Update web client documentation with activity tracking, security approvals and voice input features
- Update web client documentation with brain chat interface details
- Add documentation for nexus core module
- Update documentation for new runtime components and isolation patterns
- Add nexus protocol documentation and implement error handling
- Add obsidian and copper app launcher icons and splash screens
- Replace android build script with custom implementation
- Update docker and compose for env vars and persistent storage
- Add approval relay and unit tests
- Setup docker environment and desktop node infrastructure
- Add isolated test directory setup for agent runtime tests

### Fixed

- Fix 'Cannot access k before initialization' TDZ crash — move projectLabel after projectsList declaration
- Restore model switcher and fix inputPrompt reference error in web app
- Add clean step to gradlew assembleDebug and format codebase
- Fix Android speech recognition queries and add dialog fallback

## [v0.4.0] - 2026-09-23

### Added

- Acknowledge Telegram voice instructions before agent turn

## [v0.3.3] - 2026-09-22

### Added

- Add turn timeout handling with abort controller
- Add approval waiting and skip permissions feature
- Add custom backend activation handler
- Implement guard-rail approval system for tool execution
- Enhance model selection menu with Antigravity branding and improve status display
- Transcribe voice messages with local speech-to-text
- Add local speech-to-text transcription with faster-whisper
- Implement speech-to-text service with error handling
- Detect incoming voice messages

### Changed

- Update telegram voice transcription documentation
- Update documentation for telegram voice messages and stop command
- Setup biome.js code formatter and linter

### Fixed

- Improve error handling and logging for antigravity client

## [v0.3.2] - 2026-09-19

### Changed

- Add Jenkinsfile for CI pipeline

## [v0.3.0] - 2026-09-14

### Added

- Register antigravity vscode commands and configuration
- Add antigravity and multi-backend command routing
- Implement client, persistence, model preferences, and service
- Add types, errors, and telemetry parsing

### Changed

- Cleanup and formatting improvements
- Add comprehensive documentation for gemini antigravity integration

## [v0.2.0] - 2026-09-14

### Added

- Add model selection and status improvements
- Add french help command with formatted reference
- Add branch switching functionality with telegram and vscode integration

### Changed

- Add proprietary license and icon to package

## [v0.1.0] - 2026-09-13

### Added

- Add file summary feature with telegram formatting
- Add Telegram approvals for Codex requests
- Add codex prompt testing and telegram integration
- Add timeout handling and session management for codex client and service
- Add codex client and service integration
- Add telegram status information to activation command
- Add telegram integration with pairing and polling
- Add telegram configuration command and update status command
- Rename command and add status bar indicator

### Changed

- Add publisher and extension kind to package.json
- Init app
- Update session persistence documentation and links
- Update documentation for Telegram stop command and development setup
- Update documentation for workspace and Git controls
- Add comprehensive documentation for Codex error handling and scenarios
- Add documentation for Telegram response formatting
- Add documentation for codex sessions and telegram status
- Refactor telegram integration with dedicated client and service
