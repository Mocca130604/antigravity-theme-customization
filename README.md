# Antigravity Theme Customization (Ryo & Fern Edition — Pure Rust Fork)

A prebuilt dynamic wallpaper, Boot Animation Studio, 1,000+ Pixel Companions, lightweight Prism UI effects, and frosted-glass UI customizer for **Antigravity** that works **without modifying core application files (`app.asar`)**. Built on the **Pure-Rust Tawa Edition** (`agy-theme.exe` and `agy-theme-daemon.exe`) featuring ultra-low idle RAM usage, zero live blur, zero `:has()`, and lazy HTTP resource loading.

![Antigravity Custom Theme Preview](docs/demo.webp)

> **Upstream Credits & License (MIT):**
> - Forked from [tarsisius-nanda/antigravity-custom-theme-mod](https://github.com/tarsisius-nanda/antigravity-custom-theme-mod) (Tawa Rust Edition — English Fork, MIT License)
> - Adapted from [furinamikuvn/antigravity-custom-theme-mod](https://github.com/furinamikuvn/antigravity-custom-theme-mod) (MIT License)
> - Originally based on [giakiet22102006/antigravity-custom-theme-skill](https://github.com/giakiet22102006/antigravity-custom-theme-skill) (MIT License)
> - Lightweight Prism UI & Pixel Companion concepts inspired by [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) (re-implemented natively in Pure Rust + zero-blur CSS)
>
> **Enhancements in this fork (`Mocca130604/antigravity-theme-customization`):**
> - **New Built-in Theme Presets:**
>   - **Ryo Yamada** — Clean monochrome cobalt-blue live MP4 wallpaper (`ryo-yamada-bg.mp4`), dark calm composer frame, and clean flat borders.
>   - **Fern** (*Frieren: Beyond Journey's End*) — Custom 16:9 dark midnight-violet artwork (`fern-bg.jpg`) with soft amethyst accents.
> - **Native Settings-Style 2-Column Custom Theme Studio:** Redesigned modal matching Antigravity's native Settings UI with left navigation sidebar (`Appearance`, `Boot Screen`, `Pixel Companion`, `Prism Effects`, `Voice & Greetings`, `Chat & Avatars`), toggle switches (`.agy-sw`), and `Alt + Shift + T` shortcut.
> - **9 GPU-Optimized Boot Animation Presets:** `Chill`, `Minimal`, `Cyber HUD`, `Frosted Iris`, `Cinema Curtain`, `Cobalt Ripple`, `Terminal Type`, `Aurora Drift`, and `Lo-Fi Vinyl` — each with live miniature previews, custom Boot BG upload, and zero-lag GPU compositing (`transform`/`opacity` only, `contain: strict`, auto DOM cleanup).
> - **1,000 Pixel Companions Across 81 Folders:** Organized into 75 anime series folders + 6 collections (`AI Models`, `Hoyoverse`, `Anime All-Stars`, `Games`, `Animals & Creatures`, `Dev Mascots`) served lazily via Rust Media Server (`themes/assets/companions/manifest.json`) with folder browser, search, pagination, sleep/typing animations, and **Auto-Climb** onto stacked composer banners (*Queued Messages*, *Error/Retry*).
> - **Pure-Rust Prism Backend (`src/prism.rs`):** Native Rust endpoints for **512K Context Vial** telemetry (`/prism/telemetry`) and **Thought Translator** (`/prism/translate` with chunking + Rust LRU cache), plus toggleable `Smooth Caret`, `Click Ripple`, `Ink Stream`, `Code Fold`, and `Corner Radius` styles.
> - **Ryo Yamada JP / EN / Mix Voices + Unified Live Volume:** Studio-quality Japanese & English boot and task-completion voice packs with real-time Master Voice Volume control.
> - **Full Native Antigravity 2.0 Overlay Theming:** Styles native `.settings-modal-container`, `.agy-overlay`, `[data-hover-card-popup]` (timeline minimap cards), model picker, context menus, and toasts, plus resilient `Ctrl + R` sidebar button hydration guard.

---

## Architecture Overview

The system operates with two decoupled layers to remain resilient across Antigravity updates:

1. **Rust Background Daemon & Local HTTP Media Server (`src/daemon.rs`, `src/media.rs`, `agy-theme-daemon.exe`):**
   - Compiled with `windows_subsystem = "windows"` on Windows so it runs silently with zero console windows and requires **no Node.js, Python, or `wscript.exe`** at runtime.
   - Automatically detects Antigravity's `DevToolsActivePort`, attaches only to valid UI pages (`https://127.0.0.1:*`, `workbench`, `launchpad`), and ignores local dev servers (`http://127.0.0.1:*`).
   - Enables `Page.setBypassCSP({ enabled: true })`, omits `Runtime.enable` to minimize V8 heap retention, and cleans up old `Page.removeScriptToEvaluateOnNewDocument` hooks before reloading.
   - Runs a pure-Rust HTTP Media Server (`std::net::TcpListener`) on `127.0.0.1:47821` (configurable via `AGY_MEDIA_PORT`) serving `/assets/*` and `/user_media/*` in 64 KiB streams with `Range 206` video seeking, `/user_media_list`, `POST /upload` (64 KiB streaming MD5 deduplication), and `POST /delete_media`.
   - Watches `dist/theme_payload.js` by `(modified, len)` for instant hot-reload and persists settings atomically to `theme_config.json` via `Runtime.addBinding` (`agySaveThemeConfig`), syncing across open windows.

2. **Runtime Theme Engine (`engine/core.js`, `engine/studio.js`, `engine/boot.js`, `engine/reveal.js`) & Lazy HTTP Builder (`src/builder.rs`):**
   - `agy-theme.exe build` compiles `themes/themes.json` + `engine/core.js` into a compact `dist/theme_payload.js` while keeping wallpapers, MP4 videos, starfield images, Mali WOFF2 fonts, and voice files served lazily over local HTTP.
   - Maintains **0 global `:has()`** selectors and **0 global live `backdrop-filter: blur(...)`** rules, using `ResizeObserver`, LRU-managed `blob:` URLs, automatic `<video>` pause on `document.hidden`, and offscreen canvas pre-baked glass blur (`syncPrebakedGlass`).

---

## Key Features

- **Instant ON / OFF Toggle:** Switch between your custom theme and the stock Antigravity UI anytime from the sidebar `ON`/`OFF` pill or the Studio header switch without losing your saved configuration.
- **Separate Static Image & Live Video Modes:** Manage uploaded static images and video backgrounds separately with previews and one-click library deletion.
- **Built-in Presets:** Includes `Gemini-chan Live` (`themes/assets/wallpapergeminichan.mp4`), `Furina Live` (`themes/assets/furina-bg.mp4`), `WLOP Cosmic`, and `Midnight Obsidian`.
- **Sketch → Bloom Reveal:** Extracts contours directly from the active video frame or wallpaper with multi-channel edge detection and smooth curve rendering.
- **Boot HUD Sequence:** Starfield startup sequence with optional Arisu-Tawa voice clips, toggleable or replayable anytime from Custom Theme Studio.
- **Custom Greetings:** Display custom rotating greetings on empty conversation screens with bundled offline Mali fonts.
- **Task Completion Voice:** Supports multiple audio files (`.mp3`, `.wav`, `.ogg`, `.m4a`, `.aac`, `.flac`), playing a random clip when an agent task completes and disposing the audio object immediately afterward.
- **Chat & Avatar Customization:** Customize the composer frame, user chat bubbles, User/Agent avatars (auto-compressed to WebP), background dimming, and frosted glass blur intensity.

---

## Requirements

- **Antigravity** running with a CDP debugging port (`DevToolsActivePort`; `install` automatically patches `--remote-debugging-port=0` onto Antigravity shortcuts if missing).
- **Runtime (Windows / macOS / Linux):** Only the compiled release binaries (`agy-theme.exe` + `agy-theme-daemon.exe`) — **no Node.js or Python required at runtime**.
- **Building from source:** Rust toolchain (`cargo` / `rustc`).

---

## Installation & Usage

### One-Prompt AI Install (Inside Antigravity)

Paste this prompt into Antigravity so your agent sets everything up automatically:

```text
Clone https://github.com/tarsisius-nanda/antigravity-custom-theme-mod, read README.md and SKILL.md, and install this custom theme for Antigravity. On Windows x64, if cargo is not installed, download the prebuilt binaries from the latest GitHub Release into target\release\ and run install.
```

### Option A: Windows Prebuilt Binaries (No Rust Needed)

1. Clone the repository and download the latest Windows x64 release binaries into `target\release\`:

```powershell
git clone https://github.com/tarsisius-nanda/antigravity-custom-theme-mod.git
cd antigravity-custom-theme-mod
New-Item -ItemType Directory -Force -Path ".\target\release" | Out-Null
Invoke-WebRequest -Uri "https://github.com/tarsisius-nanda/antigravity-custom-theme-mod/releases/latest/download/agy-theme.exe" -OutFile ".\target\release\agy-theme.exe" -UseBasicParsing
Invoke-WebRequest -Uri "https://github.com/tarsisius-nanda/antigravity-custom-theme-mod/releases/latest/download/agy-theme-daemon.exe" -OutFile ".\target\release\agy-theme-daemon.exe" -UseBasicParsing
.\target\release\agy-theme.exe install
```

2. **Quit Antigravity completely** (right-click the System Tray icon → **Quit**) and reopen it from your Desktop or Start Menu so `--remote-debugging-port=0` takes effect.

### Option B: Build from Source (Windows / macOS / Linux)

#### Quickest Launcher on Windows

Run **`agy-theme.bat`** from the repository root (or from PowerShell):

```powershell
.\agy-theme.bat install
```

If release binaries are not yet built in `target/release/`, `agy-theme.bat` automatically runs `cargo build --release` on first run (on Windows without Visual Studio C++ Build Tools, install Rust with `rustup-init -y --default-toolchain stable-x86_64-pc-windows-gnu`).

#### Manual Build & CLI Setup

1. **Build Release Binaries:**

```powershell
cargo build --release
```

2. **Build `dist/theme_payload.js` (Lazy HTTP):**

```powershell
.\target\release\agy-theme.exe build
```

3. **Install Auto-Start & Launch Background Daemon:**

- **Windows (PowerShell):**

```powershell
powershell -ExecutionPolicy Bypass -File ".\scripts\install-win.ps1"
```

This runs `agy-theme.exe install`: patches `--remote-debugging-port=0` onto Antigravity `.lnk` shortcuts if missing, registers the Windows Scheduled Task `AntigravityCustomTheme` (falling back to a Startup shortcut if Task Scheduler is unavailable), and starts `agy-theme-daemon.exe`.

> **Note:** After the first install, completely quit Antigravity (System Tray → Quit) and reopen it from your Desktop or Start Menu so `--remote-debugging-port=0` takes effect.

- **macOS / Linux (Bash):**

```bash
bash scripts/install-unix.sh
```

Supports `install` (LaunchAgent on macOS / `systemd --user` on Linux), `--foreground`, `stop`, `status`, and `uninstall`.

4. **Check Daemon Status, RAM Usage & Live CDP:**

```powershell
.\target\release\agy-theme.exe status
.\target\release\agy-theme.exe verify
.\target\release\agy-theme.exe themes
```

A healthy `verify` run outputs `PASS` with `themeActive: true`, `hasSelectorCount: 0`, `hasLiveBlurRule: false`, `settingsTriggerPresent: true`, and `composerPresent: true`. Click **Custom theme** in the left sidebar to open Custom Theme Studio, or click the **`ON` / `OFF`** pill on that row to toggle back to the default UI anytime.

---

## Uninstall

To stop the background daemon, remove auto-start entries (Scheduled Task / LaunchAgent / systemd service), and restore the default UI on open Antigravity windows:

```powershell
.\target\release\agy-theme.exe uninstall
```

*(On Windows, if you also want to remove `--remote-debugging-port=0` from your `Antigravity.lnk` shortcuts, clear it manually from the shortcut Properties.)*

---

## Directory Structure

```text
.
├── src/
│   ├── lib.rs                 # Core library & UTC timestamp helper
│   ├── main.rs                # agy-theme CLI (build, daemon, start, stop, status, install, uninstall, verify, themes)
│   ├── bin/daemon.rs          # Windowless background binary agy-theme-daemon
│   ├── builder.rs             # Lazy HTTP payload compiler (themes.json + core.js -> dist/theme_payload.js)
│   ├── media.rs               # Pure-Rust HTTP Media Server (Range 206, 64 KiB streaming MD5 upload, delete_media)
│   ├── daemon.rs              # CDP session manager, file watcher (mtime, size), delta sync
│   ├── cdp.rs                 # HTTP /json, Antigravity target filter, evaluate_once, verify_live
│   ├── ws.rs                  # Pure-Rust RFC 6455 WebSocket client
│   ├── config.rs              # Atomic theme_config.json read/merge & daemon.log rotation
│   ├── installer.rs           # Task Scheduler / shortcut CDP flag / LaunchAgent / systemd setup
│   ├── md5.rs                 # Streaming RFC 1321 MD5
│   ├── paths.rs               # Root, DevToolsActivePort & sibling binary discovery
│   └── sys.rs                 # Win32 / Unix PID, memory stats, working-set trim, detached spawn
├── tests/
│   └── integration_tests.rs   # CLI, Lazy HTTP builder, HTTP Range/upload/delete, CDP, config/MD5 integration tests
├── engine/
│   ├── core.js                # Runtime theme engine, ON/OFF toggle, CSS & metrics
│   ├── studio.js              # Custom Theme Studio modal UI
│   ├── boot.js                # Starfield Boot HUD sequence
│   └── reveal.js              # Sketch -> Bloom canvas reveal
├── scripts/
│   ├── install-win.ps1        # Windows installer wrapper
│   └── install-unix.sh        # macOS / Linux installer wrapper
├── themes/
│   ├── themes.json            # 4 built-in theme presets
│   ├── assets/                # Videos, posters, Mali WOFF2 fonts, and default voice assets
│   └── user_media/            # User-uploaded media
├── docs/
│   └── demo.webp              # Preview animation
├── references/
│   └── theme-schema.md        # themes.json schema reference
├── agy-theme.bat              # Interactive Windows CLI launcher
├── Cargo.toml                 # Crate definition & release profile
├── SKILL.md                   # Skill specification
└── LICENSE                    # MIT License
