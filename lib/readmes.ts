// Curated, faithful excerpts from each product's README.md (or docs/architecture.md
// for eay-scrapy, which has no README.md yet).
// Enforced by tests/build.test.mjs: keep copy free of em/en dashes and clone commands.

import { EAYUI_FACTS, EAYUI_VERSION, type ProductId } from '@/lib/content';

export interface ProductReadme {
  filename: string;
  sourceUrl: string;
  markdown: string;
}

export const PRODUCT_READMES: Record<ProductId, ProductReadme> = {
  workspace: {
    filename: 'README.md',
    sourceUrl: 'https://github.com/nannndev/eay-workspace/blob/main/README.md',
    markdown: `# EAY Workspace

**Agentic AI Workspace, Project Mission Control & Gateway Control Plane** for [eay-core](https://github.com/Eay-Core/eay-core) (cross-platform macOS, Windows, and Linux desktop app that finds, starts, or installs the shared \`eay-core\` on your computer, or static React SPA).

Chat and vibe-code against any model, combo, agent, or team; plan and execute **Agentic Project Tasks** with Kanban, List, and Topological DAG Dependency Graphs; inspect live tool calls and subagent trees; review agent diffs through a built-in **Review Gate**; install skills; and manage providers, OAuth accounts, virtual keys, MCP servers, and multi-repo GitHub workspaces.

## Key Features

| Area | Highlights |
| :--- | :--- |
| **Agentic Project Tasks** | Kanban Board, List/Table with bulk actions, and interactive Topological DAG Dependency Graph; slide-over drawer with acceptance criteria, blocker editor, live run stream, scoped Git Diff, and pinned Review Gate. |
| **Workspace Chat & Canvas** | Streaming chat across \`/v1/chat/completions\`, \`/v1/responses\`, and \`/v1/messages\`; \`@file\` and \`@git-diff\` mentions; \`/slash\` prompts; auto-extracted Canvas artifacts with live HTML preview. |
| **Multi-Repo Git & Terminal** | Working-tree Git status across single or nested repos, diff viewer, stage/commit/push/pull, branch switcher, AI commit messages, File Explorer CRUD, and integrated PTY Terminal. |
| **Agents, Teams & Skills** | Visual Agent Configuration, Tool Mode and Approval Gate, subagent budget, Allow/Deny glob rules, wildcard \`*\` MCP discovery, Team Rosters, and \`skills.sh\` Marketplace. |
| **Agent Tree & Controls** | Interactive subagent tree from \`/gateway/events\`, worker spawning with \`parent_id\`, live approval countdowns, OAuth logins, quota monitors, routing presets, and virtual keys. |

## Keyboard Shortcuts

\`Ctrl/Cmd+K\` Command Palette · \`Ctrl/Cmd+P\` Global Search · \`Ctrl/Cmd+B\` Toggle Sidebar · \`Ctrl/Cmd+.\` Toggle Canvas · \`Ctrl/Cmd+Shift+K\` Appearance Studio · \`Ctrl/Cmd+Shift+T\` Terminal Mode

## Local Development

\`\`\`sh
eay-gateway --port 20129 --console-origin http://localhost:3000,http://localhost:1420

npm install
npm run dev        # Web SPA at http://localhost:3000
npm run tauri:dev  # Native desktop app (Tauri v2)
npm run build      # production bundle in dist/
\`\`\`

## Documentation

- [Features Guide](https://github.com/nannndev/eay-workspace/blob/main/docs/features.md)
- [Architecture & React Conventions](https://github.com/nannndev/eay-workspace/blob/main/docs/ARCHITECTURE.md)
- [Gateway Integration Reference](https://github.com/nannndev/eay-workspace/blob/main/docs/gateway-integration.md)
- [Roadmap](https://github.com/nannndev/eay-workspace/blob/main/docs/roadmap.md)`,
  },
  core: {
    filename: 'README.md',
    sourceUrl: 'https://github.com/Eay-Core/eay-core/blob/main/README.md',
    markdown: `# eay-core

> **Every AI, Yours.** One Core. Every AI Tool.

**\`eay-core\`** (formerly \`eay-gateway\`) is the local-first AI runtime, multi-provider routing engine, and multi-agent orchestrator at the heart of the **EAY** ecosystem.

It exposes a single local, OpenAI-, Anthropic-, and Responses-compatible endpoint (\`http://127.0.0.1:20129\`) unifying all your AI subscriptions and API keys with automatic failover, progressive Skills, Agent Teams, project workspaces, MCP tools, guardrails, and real-time subagent activity over SSE.

## Ecosystem

| Project | Role |
| :--- | :--- |
| **eay-core** | Local Rust runtime (routing engine, OAuth/API providers, MCP host, agents, skills, workspace APIs). Ships the \`eay-gateway\` daemon binary and \`eay-gateway-core\` crate. |
| **eay-workspace** | Desktop workspace for vibe coding, deep research, multi-agent orchestration, and live preview. |
| **eay-notch** | Notch for macOS and Windows: watch agents, approve tool calls, and start tasks. |
| **eay-battle** | Side-by-side multi-model arena and prompt evaluation studio powered by \`eay-core\`. |

## Key Features

- **19 subscription logins** (Claude, ChatGPT/Codex, GitHub Copilot, Gemini CLI, Antigravity, Kimi, Cline, Kiro, CodeBuddy, GLM Coding Plan, Trae, Zed) and **70+ API-key, search & media providers** (OpenAI, Anthropic, DeepSeek, OpenRouter, Groq, NVIDIA, AWS Bedrock, Tavily, Exa, ElevenLabs, FLUX).
- **Multi-protocol endpoints:** \`/v1/chat/completions\`, \`/v1/messages\`, \`/v1/responses\`, \`/v1/embeddings\`, \`/v1/images/generations\`, \`/v1/audio/speech\`, \`/v1/audio/transcriptions\`, \`/v1/search\`, and \`/v1/fetch\`.
- **Smart Routing & Failover:** \`auto\`, \`<alias>/auto\`, custom combos (\`auto/coding\`), priority / round-robin / fill-first account strategies, and automatic quarantine cooldowns after rate limits.
- **Agents, Skills & Project Tasks:** progressive \`SKILL.md\` loading, \`eay_ask_user\` prompts, agent profiles (\`agent/<name>\`), teams (\`x-eay-team\`), SQLite DAG task engine, and 2-way GitHub Issues sync.
- **Usage per app:** requests, tokens, and cost by the app that sent them (\`x-eay-app\`), so all EAY apps can share one gateway.
- **Guardrails & Security:** binds to \`127.0.0.1\` by default, AES-256-GCM encrypted credentials at rest (\`gateway.key\`), virtual keys (\`gw-sk-...\`) with provider allowlists, rate limits, USD budgets, and manual tool approvals.

## Quick Start

\`\`\`sh
brew install nannndev/tap/eay-gateway && brew services start eay-gateway

curl -X POST http://127.0.0.1:20129/gateway/providers/deepseek/connect \\
  -H 'content-type: application/json' -d '{"api_key":"sk-..."}'

curl http://127.0.0.1:20129/v1/chat/completions -H 'content-type: application/json' \\
  -d '{"model":"auto","messages":[{"role":"user","content":"Hello from eay-core!"}]}'
\`\`\`

Point Claude Code CLI directly at \`eay-core\`:

\`\`\`sh
export ANTHROPIC_BASE_URL="http://127.0.0.1:20129"
export ANTHROPIC_API_KEY="gw-sk-local"
claude
\`\`\`

## Documentation

- [Getting started](https://github.com/Eay-Core/eay-core/blob/main/docs/getting-started.md)
- [Providers](https://github.com/Eay-Core/eay-core/blob/main/docs/providers.md)
- [Routing](https://github.com/Eay-Core/eay-core/blob/main/docs/routing.md)
- [HTTP API](https://github.com/Eay-Core/eay-core/blob/main/docs/api.md)
- [Project Tasks](https://github.com/Eay-Core/eay-core/blob/main/docs/tasks.md)

MIT License`,
  },
  notch: {
    filename: 'README.md',
    sourceUrl: 'https://github.com/Eay-Core/eay-notch/blob/main/README.md',
    markdown: `# eay-notch

An agentic notch for macOS and Windows, for [eay-core](https://github.com/Eay-Core/eay-core), built in Rust with [eayui](https://github.com/Eay-Core/eayui).

- **Watch:** the notch shows how many agents are running and what each one is doing.
- **Approve:** when an agent needs permission to run a tool, the notch opens with the full call and Approve / Deny buttons.
- **Answer:** when an agent has a question, the notch shows it with the suggested answers and room for your own.
- **Delegate:** click the notch, type a task, and watch the answer as it is written. Tools that write wait for your approval.
- **Usage:** tokens, requests, and estimated cost by provider, model, and app, plus what is left of your Claude and Codex limits.
- **Shelf:** drag files onto the notch and send them with AirDrop, or with the share window on Windows. The last 20 copied items are there too.
- **Tools:** screenshot, terminal, mute, lock, keep the computer awake, and a quick note.
- **Timer:** focus sessions with short breaks and a longer rest after four of them.

Clipboard history is kept in memory only and skips items that password managers mark as secret.

## Install on macOS

Apple Silicon, macOS 13 or newer. This also installs \`eay-gateway\`, which runs the agents:

\`\`\`sh
brew install --cask nannndev/tap/eay-notch
\`\`\`

The app is signed with a Developer ID and notarized by Apple. Apple's Liquid Glass needs macOS 26 or newer; older versions and Windows get a solid panel.

## Install on Windows

Windows 10 or 11, 64-bit. Unpack the zip and start \`eay-notch.exe\`. The app is not signed yet, so Windows warns at the first start: choose **More info**, then **Run anyway**.

If the notch says it is not connected, press **Install eay-gateway**. It downloads the gateway from the eay-core releases and refuses it without the release signature.`,
  },
  code: {
    filename: 'README.md',
    sourceUrl: 'https://github.com/Eay-Core/eay-code/blob/main/README.md',
    markdown: `# eay-code

**Multi-Provider Terminal Coding Agent (CLI & TUI)** powered by [eay-core](https://github.com/Eay-Core/eay-core).

Code, refactor, run builds and tests, inspect git diffs, approve tool calls, and orchestrate specialist agents directly from your terminal using **any model, OAuth subscription, API key, agent, team, skill, or MCP server** routed by your local gateway.

## Why eay-code?

- **Switch models mid-session:** Jump from \`anthropic/claude-sonnet\` to \`openai/gpt-5\`, \`gemini-2.5-pro\`, \`ollama/qwen2.5-coder\`, \`auto/coding\`, or \`agent/builder\` without losing conversation memory.
- **Synced with eay-workspace:** Projects, sessions (\`x-eay-session-id\`), saved agents, team rosters, skills, and MCP servers live in the gateway.
- **Safe Built-In Project Tools:** Confined 10-tool \`eay_project\` runtime (\`read_file\`, \`write_file\`, \`edit_file\`, \`find_files\`, \`grep\`, \`git_status\`, \`move_file\`, \`delete_file\`, \`run_command\`) with interactive terminal approval prompts.
- **Native Single Binary:** Built in **Rust** (\`ratatui\` + \`tokio\` + \`clap\`), instant \`<15ms\` startup, ~10 MB footprint, zero Node or Python runtime needed.

## Architecture Overview

\`\`\`text
+-----------------------------------------------------------+
|                      eay-code (TUI/CLI)                   |
|  Streaming Markdown · Tool Cards · Diffs · Approval Modal |
+----------------------------+------------------------------+
                             | HTTP + SSE (/v1/chat/completions)
                             v
+-----------------------------------------------------------+
|                        eay-core                           |
|  Multi-Provider Router · Agents & Teams · Skills · MCP    |
|  eay_project (10 file/git/shell tools) · Approvals · DB   |
+----------------------------+------------------------------+
         |                   |                   |
         v                   v                   v
   Claude / OpenAI     Gemini / NVIDIA     Ollama / Local
\`\`\`

## Planned CLI Usage

\`\`\`sh
# Launch interactive TUI in the current directory
eay-code

# Start with a specific model, agent, or skill loadout
eay-code --model agent/builder --skills frontend-design,concise

# Headless one-shot mode (scripts, git hooks, CI)
eay-code -p "Fix all TypeScript lint errors and verify with npm run build" --yes

# Resume a previous session (shared with eay-workspace)
eay-code --resume
\`\`\`

## Documentation

- [Architecture, Stack & Coding Conventions](https://github.com/Eay-Core/eay-code/blob/main/docs/architecture.md)
- [TUI UX, Slash Commands & Headless Mode](https://github.com/Eay-Core/eay-code/blob/main/docs/commands-and-ux.md)
- [Implementation Roadmap](https://github.com/Eay-Core/eay-code/blob/main/docs/roadmap.md)`,
  },
  battle: {
    filename: 'README.md',
    sourceUrl: 'https://github.com/nannndev/eay-battle/blob/main/README.md',
    markdown: `# eay-battle

**Local Multi-Model & Multi-Agent AI Battle Arena** powered by [eay-core](https://github.com/Eay-Core/eay-core).

Pit AI models across different providers, compare variants from the same provider, run automated multi-agent debates and roast rings, render side-by-side live vibe-code previews, and build your own **Personal ELO Leaderboard** locally against your gateway daemon.

## Arena Modes

| Mode | What It Does | Best For |
| :--- | :--- | :--- |
| **1. Blind 1v1 / 4-Way Arena** | Fire one prompt simultaneously to 2-4 fighters with identities hidden. Vote to reveal models and update local ELO ratings. | Unbiased model comparison |
| **2. Multi-Agent Debate & Roast Ring** | Turn-based ring (3-5 rounds) where saved \`agent/<name>\` profiles argue or rebut, scored by an AI Judge and your vote. | Exploring trade-offs |
| **3. Vibe-Code Live Preview Battle** | Pit 2-4 models on UI prompts and render their HTML/CSS/JS outputs side-by-side in sandboxed iframes. | Comparing frontend taste |
| **4. Red vs Blue & AI Mafia** | Team-based battles using gateway rosters: Red Team hunts bugs while Blue Team patches, or 5-model AI Mafia. | Multi-agent demos |
| **5. Speedrun & Cost Gauntlet** | Run a prompt suite across connected providers for TTFT, tokens/sec, pass rate, and cost efficiency. | Picking routing combos |

## Architecture Overview

\`\`\`text
+----------------------------------------------------------+
|                       eay-battle UI                      |
|  Blind Arena · Debate Ring · Live Preview · Leaderboard  |
+---------------------------+------------------------------+
                            | HTTP + Parallel SSE Streams
                            v
+----------------------------------------------------------+
|                        eay-core                          |
|  /v1/chat/completions · /gateway/models · /gateway/elo   |
|  /gateway/providers   · /gateway/combos · /gateway/events|
+---------------------------+------------------------------+
          |                 |                 |
          v                 v                 v
    Anthropic / OpenAI   Gemini / NVIDIA   Ollama / Local
\`\`\`

- **Zero provider SDK lock-in:** Every fighter is a \`model\` ID routed through \`eay-core\`.
- **Real-time telemetry:** Tracks TTFT, tokens/sec, total duration, and token usage per fighter while streaming.
- **1-Click Promote Winner:** Turn top-ranked ELO fighters directly into a routing combo.

## Prerequisites

\`\`\`bash
# Local browser origins including http://127.0.0.1:5174 are already allowed.
eay-gateway --port 20129
npm run dev   # http://127.0.0.1:5174
\`\`\`

Live rounds call \`/v1/chat/completions\` with \`x-eay-source: battle\` and \`x-eay-no-failover: true\`, then store votes in \`/gateway/battles\` and \`/gateway/elo\`.

## Documentation

- [Architecture & Gateway Integration](https://github.com/nannndev/eay-battle/blob/main/docs/architecture.md)
- [Arena Modes & Scoring Spec](https://github.com/nannndev/eay-battle/blob/main/docs/arena-modes.md)
- [Benchmarking & Evaluation Suite](https://github.com/nannndev/eay-battle/blob/main/docs/benchmarking.md)`,
  },
  eayui: {
    filename: 'README.md',
    sourceUrl: 'https://github.com/Eay-Core/eayui/blob/main/README.md',
    markdown: `# eayui

**Pure Rust GPU UI framework and design system for native desktop and WebAssembly: a custom \`wgpu\` engine, ${EAYUI_FACTS.components} documented components, ${EAYUI_FACTS.icons} icons, and a declarative \`ui!\` macro.**

Live Interactive WASM Demo: [eay-core.github.io/eayui](https://eay-core.github.io/eayui/)

Built on \`winit\`, \`wgpu\`, \`taffy\`, \`cosmic-text\`, and \`bytemuck\` with zero webviews and zero HTML/CSS rendering. Instanced six-mode WGSL SDF rendering, spring and tween motion, universal \`BoxDecoration\` styling, RTL support, bundled **Inter** + **JetBrains Mono**, and contrast-guarded design tokens across native desktop (Metal/Vulkan/DX12) and WebAssembly (WebGPU + WebGL2 fallback).

\`\`\`toml
[dependencies]
eayui = "${EAYUI_VERSION.match(/\d+\.\d+/)?.[0]}"
\`\`\`

\`\`\`rust
use eayui::prelude::*;
\`\`\`

> **Status:** \`${EAYUI_VERSION}\`, pre-1.0. IME input, async tasks, multiple windows, custom fonts, and the accessibility tree are in place. iOS and Android run in the simulator and emulator but are not tested on a device yet, and screen readers still need a manual test pass.

## Highlights

- **Zero-Webview GPU Engine (\`eayui-core\`):** Flat \`Vec<UiNode>\` arena, \`taffy\` Flexbox solver, z-ordered scissor-batched draw passes, six-mode WGSL SDF shader, image, backdrop-blur, and liquid-glass pipelines.
- **Declarative \`ui!\` Macro (\`eayui-macros\`):** Flutter-style compile-time DSL (\`Column\`, \`Row\`, \`Container\`, \`if\` / \`for\` / \`match\` / \`let\`) with zero runtime cost.
- **${EAYUI_FACTS.components} Components + ${EAYUI_FACTS.icons} Icons:** Form controls, layout and views, navigation, overlays and feedback, data and display, effects and motion.
- **Motion & High-Throughput Primitives:** Springs, tweens, \`Animate\`, \`Presence\`, FLIP layout animation, damped scrolling, and \`VirtualList\` (1M+ rows in constant arena nodes).
- **Theming:** \`EayTheme\` tokens, named presets, density scaling, live cross-fade, and TOML theme files.

## Quick Start

\`\`\`bash
cargo run -p eayui-minimal   # Starter (AppShell + forms + theme)
cargo run -p eayui-docs      # Native GPU documentation portal
cargo run -p eayui-showcase  # Component showcase
cargo xtask check            # fmt + clippy + tests + token lint
\`\`\`

## Customizing Themes

\`\`\`rust
use eayui_core::{ColorRole, EayTheme};

let brand = EayTheme::dark()
    .to_builder()
    .accent_hex("#3E63DD")
    .color_hex(ColorRole::FocusRing, "#3E63DD")
    .build()?;
\`\`\`

MIT License · EAY Corp`,
  },
  sweep: {
    filename: 'README.md',
    sourceUrl: 'https://github.com/Eay-Core/eay-sweep/blob/main/README.md',
    markdown: `# eay-sweep

Desktop storage manager, junk/cache cleaner, file deduplicator, and AI-powered file organizer built in Rust and integrated into the **eay-core** ecosystem.

The desktop UI uses [eayui](https://github.com/Eay-Core/eayui) from crates.io.

## Quick Start

\`\`\`bash
cargo test --workspace
cargo run -p sweep-desktop                 # pick a folder in the header, then Scan
cargo run -p sweep-desktop -- ~/Developer  # open a folder right away
\`\`\`

### macOS app bundle

\`\`\`bash
./scripts/bundle-macos.sh           # builds target/release/eay-sweep.app
open target/release/eay-sweep.app
\`\`\`

Grant Full Disk Access under System Settings > Privacy & Security if you want Trash and Mail included in scans.

## Core Features

- **Safe Junk Cleanup:** Read-only until confirmed. Junk folders (\`node_modules\`, Rust \`target/\`, Python/Gradle/JS caches, Xcode DerivedData) only move to the OS Trash after confirmation, re-checked by \`SafetyGuard\`.
- **Duplicates:** Compares files of 1 MB or more in three stages (size, first 8 KB, full BLAKE3 hash), skipping dependency/build folders, \`.git\`, and hard links. Smart Select keeps the oldest or newest copy.
- **History & Undo:** Records every cleanup in \`history.json\` along with where each item landed in the Trash. Undo restores items without overwriting until the Trash is emptied.
- **Smart File Filter:** Lists files of 10 MB or more, narrowed by size, age, and type (such as untouched installers).
- **What Changed:** Shows which folders grew or shrank since an earlier scan. Saved scans open at once.
- **Excluded Folders:** Never scanned, listed, or cleaned, also by the MCP server.
- **Drives:** Lists every mounted drive with free space; click any drive to scan it.

## Packaging

Release workflow builds signed/packaged artifacts for macOS (arm64), Windows (x64 installer + portable zip), and Linux (x64) with \`SHA256SUMS.txt\`.

## Documentation

- [Architecture Blueprint](https://github.com/Eay-Core/eay-sweep/blob/main/docs/ARCHITECTURE.md)
- [Product Roadmap](https://github.com/Eay-Core/eay-sweep/blob/main/docs/ROADMAP.md)
- [AI Agent Tools & ActionPlan Schema](https://github.com/Eay-Core/eay-sweep/blob/main/docs/AGENT_TOOLS.md)`,
  },
  scraper: {
    filename: 'README.md',
    sourceUrl: 'https://github.com/Eay-Core/eay-engine-scraper/blob/main/README.md',
    markdown: `# EAY Engine Scraper (eay-engine-scraper)

A modular scraping engine in **Rust & Tokio** that collects, normalizes, and stores news and web content: Indonesian news portals, global media, and public social/feed channels.

## Features

- **Hot-reloadable YAML Recipes:** add or change a Provider with a \`.yaml\` file in \`recipes/\`, no rebuild required.
- **Two ingest modes:** \`article\` (feed -> page -> CSS selectors + Readability fallback) and \`feed_only\` (store feed items directly).
- **Headless rendering:** \`requires_js: true\` renders through Chrome (CDP) with stealth flags and falls back to HTTP on failure.
- **Job queue + worker pool:** scheduler enqueues jobs with leases, retry backoff, and dead-letter queue (SQLite by default).
- **Crawler & Proxy pool:** \`robots.txt\` (RFC 9309), sitemaps, link following, HTTP/HTTPS/SOCKS5 proxies with health scoring and automatic quarantine.
- **Telemetry & Dedup:** Prometheus \`/metrics\`, \`/healthz\`, \`/readyz\`, canonical URL normalization, and unique SHA256 hash in SQLite.

## Workspace Layout

\`\`\`text
crates/
  core/            # domain model, traits, URL normalizer, Readability
  fetcher/         # HTTP fetcher, proxy pool, feed parsers, crawler, ChromeRenderer
  storage-sqlite/  # SQLite Sink + SqliteQueue
  daemon/          # engine runtime, workers, scheduler, REST API (axum)
  cli/             # eay-scraper binary
\`\`\`

## REST API

| Method & Path | Purpose |
| :--- | :--- |
| \`GET /healthz\` · \`/readyz\` | Liveness and storage/queue readiness |
| \`GET /metrics\` | Prometheus telemetry |
| \`GET /api/v1/articles\` | List normalized articles (\`provider\`, \`limit\`, \`offset\`) |
| \`GET/POST /api/v1/recipes\` | List or save YAML recipes |
| \`POST /api/v1/recipes/reload\` | Reload the recipe folder |
| \`POST /api/v1/scrape/url\` | Scrape one URL now |
| \`POST /api/v1/scrape/provider/:id\` | Enqueue a provider job (\`202\`) |
| \`POST /api/v1/crawl\` | Enqueue a crawl job (\`202\`) |
| \`GET /api/v1/queue\` · \`/queue/dead\` | Queue counts and dead-letter contents |
| \`GET /api/v1/proxies\` | Proxy health (credentials redacted) |

## Recipe Example (\`recipes/*.yaml\`)

\`\`\`yaml
id: "detik"
name: "detikNews"
base_url: "https://news.detik.com"
rate_limit_ms: 1000
requires_js: false
feeds:
  - "https://news.detik.com/berita/rss"
selectors:
  title: "h1.detail__title, h1"
  content: "div.detail__body-text"
\`\`\`

## Running

\`\`\`bash
cargo build --release                         # with Chrome rendering
cargo build --release --no-default-features   # HTTP only

EAY_PROXIES=socks5://10.0.0.2:1080 \\
  ./target/release/eay-scraper --workers 4 daemon --port 8089 --interval 300
\`\`\``,
  },
  scrapy: {
    filename: 'Overview',
    sourceUrl: 'https://github.com/Eay-Core/eay-scrapy',
    markdown: `# EAY Scrapy

> This repository does not have a \`README.md\` yet. The summary below is taken from \`docs/architecture.md\` and \`package.json\`.

Desktop app for running and browsing the [eay-engine-scraper](https://github.com/Eay-Core/eay-engine-scraper) engine. The engine ships inside the installer as a local sidecar so users install nothing else.

## Architecture

\`\`\`text
+----------------------- EAY Scrapy (Tauri v2) -----------------------+
|  React UI (Vite)  --fetch-->  http://127.0.0.1:<port>/api/v1/...    |
|        ^                                    |                       |
|        | invoke('get_engine_info')          v                       |
|  Rust shell (src-tauri)  --spawn-->  sidecar: eay-scraper daemon    |
|   - picks a free port                - SQLite: articles + job queue |
|   - passes data dir & proxies        - recipes/*.yaml (hot reload)  |
+---------------------------------------------------------------------+
\`\`\`

- The frontend talks HTTP only and never reads SQLite or recipe files directly.
- Shared architecture with \`eay-workspace\` + \`eay-core\`: thin Tauri shell managing a local Rust sidecar.

## Stack

| Concern | Choice |
| :--- | :--- |
| **Shell** | Tauri v2 (\`plugin-shell\`, \`plugin-updater\`, \`plugin-process\`, \`plugin-opener\`) |
| **UI** | React 19, TypeScript, Vite, Tailwind CSS v4, \`lucide-react\` |
| **Data & Routing** | TanStack Query v5, React Router (\`HashRouter\`) |
| **Tests** | Vitest + Testing Library + jsdom |

## Modules

- \`articles\` - Browse and inspect normalized scraped articles.
- \`sources\` - Manage and hot-reload YAML recipes.
- \`scrape\` - On-demand URL scraping, provider runs, and crawl jobs.
- \`queue\` - Job queue status, retries, and dead-letter monitoring.
- \`settings\` - Engine connection, proxy, and desktop preferences.

## Development Scripts

\`\`\`sh
npm run dev          # Express API bridge + Vite UI
npm run tauri:dev    # Prepare sidecar and launch desktop app
npm run tauri:build  # Build desktop bundle
npm test             # vitest run
\`\`\``,
  },
};
