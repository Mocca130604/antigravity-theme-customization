# Antigravity Theme Customization — Pure Rust Edition

A lightweight, high-craft **dynamic wallpaper, Boot Animation Studio, 1,000 Pixel Companions, Pure-Rust Prism Effects, and Frosted-Glass UI Customizer** for **Antigravity 2.0** — works cleanly via CDP **without modifying core application files (`app.asar`)**.

Built on two native Rust binaries (`agy-theme.exe` & `agy-theme-daemon.exe`) with **~2 MB idle RAM**, **0 global `:has()`**, **0 live `backdrop-filter: blur`**, and **Lazy HTTP** resource loading.

![Antigravity Custom Theme Preview](docs/demo.webp)

---

## Credits & Upstream Attribution (MIT License)

This repository is a customized fork built upon the amazing work of previous authors:

- **Direct Upstream:** [tarsisius-nanda/antigravity-custom-theme-mod](https://github.com/tarsisius-nanda/antigravity-custom-theme-mod) — *Tawa Rust Edition (English Fork, Instant ON/OFF toggle, Antigravity v44+ compatibility)* (MIT License)
- **Original Rust / Tawa Engine:** [furinamikuvn/antigravity-custom-theme-mod](https://github.com/furinamikuvn/antigravity-custom-theme-mod) (MIT License)
- **Original Concept & Skill:** [giakiet22102006/antigravity-custom-theme-skill](https://github.com/giakiet22102006/antigravity-custom-theme-skill) (MIT License)
- **Prism UI & Pixel Companion Inspiration:** [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) — *Concepts for 512K Context Vial, Thought Translator, Smooth Caret, Click Ripple, Ink Stream, Code Fold, and Pixel Companion, re-implemented natively in Pure Rust + zero-blur CSS.*
- **Live ASCII Backdrop, Generative Scenes, Chat Layout & `/theme` Command Inspiration:** [erlttt0/antigravity-ascii-wallpapers](https://github.com/erlttt0/antigravity-ascii-wallpapers) *(with contributions from [NoelDeinhammer](https://github.com/NoelDeinhammer))* — *MIT License. Ported cleanly into the Pure-Rust CDP architecture (no `app.asar` patching) and extended with live Video/Image-to-ASCII conversion.*

---

## What's New in This Fork (`Mocca130604/antigravity-theme-customization`)

### 1. Built-in Theme Presets (8 Presets)
- **Ryo Yamada** *(Live MP4)* — Clean monochrome cobalt-blue live video theme (`ryo-yamada-bg.mp4`), dark calm composer frame, crisp flat borders, and zero chat-bubble clutter.
- **Crimson Blind Faith** *(Live MP4)* — Dark obsidian-crimson live video loop (`crimson-blind-faith-bg.mp4`) with vivid crimson accents and high-contrast warm white text.
- **Nijika Ijichi** *(Bocchi the Rock!)* — Custom 16:9 dark STARRY livehouse artwork (`nijika-bg.jpg`) with warm amber-gold accents.
- **Fern** *(Frieren: Beyond Journey's End)* — Custom 16:9 dark midnight-violet artwork (`fern-bg.jpg`) with soft amethyst accents.
- **Gemini-chan Live** *(Live MP4)*, **Furina Live** *(Live MP4)*, **WLOP Cosmic**, and **Midnight Obsidian** *(Zero-Image Ultra-Light)*.

### 2. Native Settings-Style 2-Column Custom Theme Studio
- Redesigned frameless 2-column modal matching Antigravity's native Settings UI.
- Left sidebar navigation (`Appearance`, `Boot Screen`, `Pixel Companion`, `Prism Effects`, `Voice & Greetings`, `Chat & Avatars`), bottom **Custom Theme** master ON/OFF switch, **Export / Import JSON**, and **Reset Defaults**.
- Open anytime via the **Custom theme** sidebar button or keyboard shortcut **`Alt + Shift + T`**.
- Resilient **`Ctrl + R`** hydration guard so the sidebar button never disappears after reload.

### 3. 9 GPU-Optimized Boot Animation Presets
All presets use **GPU compositor-only** animations (`transform` & `opacity`, `contain: strict`, auto DOM/style teardown after fade-out — zero full-screen blur lag):
1. **Chill** — Slow-zoom artwork (`~3.7s`)
2. **Minimal** — Fast clean fade (`~1.9s`)
3. **Cyber HUD** — Telemetry scanline HUD (auto-progress, no manual click gates)
4. **Frosted Iris** — Circular aperture bloom (`~2.8s`)
5. **Cinema Curtain** — Split letterbox reveal (`~2.6s`)
6. **Cobalt Ripple** — Concentric sonar rings (`~2.9s`)
7. **Terminal Type** — Minimalist CLI prompt (`> antigravity --ready_`, `~2.7s`)
8. **Aurora Drift** — Soft glowing light wave (`~3.2s`)
9. **Lo-Fi Vinyl** — Spinning record deck (`~3.4s`)

Includes **live animated miniature previews** in Studio, **Custom Boot Background Upload**, and **Boot Voice Language (`JP` / `EN` / `Mix`)**.

### 4. 1,000 Pixel Companions Across 81 Folders
- **75 Anime Series Folders** (750 companions: *Bocchi the Rock!* with hand-polished sprites, *Frieren*, *Attack on Titan*, *Demon Slayer*, *Jujutsu Kaisen*, *One Piece*, *Naruto*, *Spy x Family*, *Studio Ghibli*, *Re:Zero*, *Steins;Gate*, and more) + **6 Collections** (`AI Models`, `Hoyoverse`, `Anime All-Stars`, `Games`, `Animals & Creatures`, `Dev Mascots`).
- **Zero-Lag Lazy Architecture:** Stored as static SVGs in `themes/assets/companions/` + `manifest.json` served by the Rust Media Server — loaded **per-folder** with pagination (`36/page`), cross-folder search, and `<img loading="lazy">`.
- **Interactive & Smart Positioning:** Sleeps when idle (`zZz` + closed eyes), bounces while typing, draggable, click-to-pet, jumps out from behind the composer after boot/reveal, and **Auto-Climbs** smoothly onto stacked banners (*Queued Messages*, *Error / Retry*) so it never blocks action buttons.

### 5. Lightweight Prism Effects (Pure Rust Backend — `src/prism.rs`)
Every effect can be toggled **ON / OFF** independently in **Prism Effects**:
- **512K Context Vial** — Native Rust telemetry endpoint (`GET /prism/telemetry`) showing live token usage vial.
- **Thought Translator** — Native Rust translation endpoint (`POST /prism/translate`) with chunking & LRU cache to translate agent reasoning blocks on click.
- **Smooth Caret**, **Click Ripple**, **Ink Stream**, **Code Fold** (collapsible long code blocks), and **Corner Radius Style** (`Sharp` / `Balanced` / `Round`).

### 6. Ryo Yamada JP / EN Voices & Unified Live Volume
- Bundled studio-quality Japanese (`ryo_v3_studio`) and English (`ryo_v3_studio_en`) clips for both **Boot Intro** and **Task Complete** notifications (follows `JP` / `EN` / `Mix` setting).
- **Real-Time Master Voice Volume** slider controls both Boot Voice and Task Complete Voice (`0%` = clean mute), plus support for uploading custom `.mp3`/`.wav`/`.ogg`/`.m4a` clips and **Custom Empty Greetings**.

### 7. Full Native Antigravity 2.0 Overlay Theming
- Styles native Settings dialogs (`.settings-modal-container`), timeline/minimap hover cards (`[data-hover-card-popup]`), popovers (`.agy-overlay`), model picker, context menus, and toasts to seamlessly match your active theme.

### 8. Live ASCII Backdrop Mode & Chat Layout Tweaks
- **Three Seamless Backdrop Modes (`Image` | `Video` | `ASCII`):** Switch freely between static artwork, live video, or real-time colored **ASCII Art** directly from **Appearance → Backdrop Wallpaper**.
- **Video/Image-to-ASCII + 10 Generative Scenes:** Converts your active live video (e.g. `ryo-yamada-bg.mp4`) or static wallpaper (`fern-bg.jpg`, custom uploads) into real-time colored ASCII (~19 FPS throttled, auto-pauses when minimized/hidden), or choose from 10 procedural scenes (*Aurora Borealis*, *Digital Rain (Matrix)*, *Starfield Warp*, *Midnight Ocean Waves*, *Fireflies Meadow*, *Sakura Drift*, *Solar System Orbit*, *Cyber Hex Grid*, *Hyper Plasma*, *Quiet Snowfall*).
- **Full ASCII Controls:** Glyph Style (`ASCII`, `Blocks`, `Braille`, `Katakana`), Grid Density (`Fine`, `Normal`, `Chunky`), Color Mode (`Original`, `Theme Tint`, `Matrix`), Intensity slider (`20–100%`), and Play/Pause.
- **Chat Layout Tweaks (`Chat & Avatars`):** Adjustable **Chat Width** (`Compact` / `Default` / `Wide` / `Full`), **Chat Text Size** (`12px–18px`), and **Clean Start Screen** toggle.
- **Instant `/theme` Slash Commands:** Type `/theme ascii`, `/theme video`, `/theme image`, `/theme ryo`, `/theme fern`, `/theme random`, `/theme pause`, `/theme play`, `/theme on`, or `/theme off` directly in the chat box and press Enter.

### 9. Built-in AI Agent Skill (`.agents/skills/antigravity-custom-theme/SKILL.md`)
- Auto-discovered by Antigravity when opening this repo (also mirrored at root `SKILL.md`).
- Teaches your AI agent how to **generate custom static themes** (via AI image generation), **turn any YouTube URL or MP4 into a 1080p hardware-decoded Live Wallpaper theme**, **author/import custom Pixel Companions**, and **build + hot-reload + verify via CDP** in one prompt.

---

## Requirements

- **Antigravity** running with CDP enabled (`install` automatically adds `--remote-debugging-port=0` to Antigravity shortcuts on Windows).
- **Building from source:** Rust toolchain (`cargo` & `rustc` — install via [rustup.rs](https://rustup.rs)).
- **Runtime:** Pure compiled binaries (`agy-theme.exe` & `agy-theme-daemon.exe`) — **no Node.js or Python needed at runtime**.

---

## Installation

### Option 1: One-Prompt AI Install (Inside Antigravity)

Paste this prompt directly into Antigravity so your AI agent installs everything automatically:

```text
Clone https://github.com/Mocca130604/antigravity-theme-customization.git, read README.md and SKILL.md, build the release Rust binaries with cargo build --release, and run install for Antigravity.
```

### Option 2: Manual Install (Windows PowerShell)

1. **Clone the repository:**

```powershell
git clone https://github.com/Mocca130604/antigravity-theme-customization.git
cd antigravity-theme-customization
```

2. **Build the Pure-Rust release binaries:**

```powershell
cargo build --release
```

*(Or simply run `.\agy-theme.bat install` on Windows to auto-build and install in one step.)*

3. **Build the theme payload & install auto-start daemon:**

```powershell
.\target\release\agy-theme.exe build
.\target\release\agy-theme.exe install
```

This patches `--remote-debugging-port=0` onto your Antigravity shortcuts (if missing), registers the silent Windows Scheduled Task `AntigravityCustomTheme`, and launches `agy-theme-daemon.exe`.

4. **Restart Antigravity completely:**
   - Right-click the Antigravity icon in the **System Tray** → **Quit**.
   - Reopen Antigravity from your Desktop or Start Menu.

5. **Verify everything is running cleanly:**

```powershell
.\target\release\agy-theme.exe status
.\target\release\agy-theme.exe verify
```

A healthy `verify` run prints **`PASS`** with `themeActive: true`, `settingsTriggerPresent: true`, `hasLiveBlurRule: false`, and `hasSelectorCount: 0`.

### Option 3: macOS / Linux (Bash)

```bash
git clone https://github.com/Mocca130604/antigravity-theme-customization.git
cd antigravity-theme-customization
cargo build --release
./target/release/agy-theme build
bash scripts/install-unix.sh
```

---

## Useful CLI Commands

| Command | Description |
| :--- | :--- |
| `.\target\release\agy-theme.exe build` | Recompile `themes/themes.json` + `engine/*.js` into `dist/` (hot-reloads open Antigravity windows automatically) |
| `.\target\release\agy-theme.exe status` | Check daemon PID, RAM usage, media port, and attached CDP pages |
| `.\target\release\agy-theme.exe verify` | Verify live theme health (0 live blur, 0 `:has()`, sidebar button present) |
| `.\target\release\agy-theme.exe themes` | List all compiled theme presets |
| `.\target\release\agy-theme.exe stop` | Stop the background daemon |
| `.\target\release\agy-theme.exe uninstall` | Stop daemon, remove auto-start entries, and restore default Antigravity UI |

---

## Keyboard Shortcuts & Chat Commands

- **`Alt + Shift + T`** or **`Ctrl + Alt + W`** — Open **Custom Theme Studio** anytime
- **`Esc`** — Close Custom Theme Studio / skip Boot Intro
- **`Space` / `Enter`** — Skip Boot Intro
- **`/theme <arg>`** — Quick switcher in the chat composer (`ascii`, `video`, `image`, `ryo`, `fern`, `random`, `pause`, `play`, `on`, `off`, or any preset/scene name)

---

## Directory Structure

```text
.
├── src/
│   ├── lib.rs                 # Core library & UTC timestamp helper
│   ├── main.rs                # agy-theme CLI (build, daemon, start, stop, status, install, uninstall, verify, themes)
│   ├── bin/daemon.rs          # Windowless background binary agy-theme-daemon
│   ├── builder.rs             # Lazy HTTP payload compiler (themes.json + engine/*.js -> dist/)
│   ├── media.rs               # Pure-Rust HTTP Media Server (Range 206, MD5 upload, static assets, Prism routes)
│   ├── prism.rs               # Pure-Rust Prism backend (/prism/telemetry, /prism/translate, /prism/file)
│   ├── daemon.rs              # CDP session manager, file watcher, hot-reload & config sync
│   ├── cdp.rs                 # CDP target discovery & live verifier
│   ├── ws.rs                  # Pure-Rust RFC 6455 WebSocket client
│   ├── config.rs              # Atomic theme_config.json read/merge & log rotation
│   ├── installer.rs           # Windows Task Scheduler / shortcut CDP flag / LaunchAgent / systemd setup
│   ├── md5.rs                 # Streaming RFC 1321 MD5
│   ├── paths.rs               # Root, DevToolsActivePort & sibling binary discovery
│   └── sys.rs                 # Win32 / Unix PID, memory stats, detached spawn
├── engine/
│   ├── core.js                # Runtime theme engine, Prism effects, Companion Auto-Climb, Task Voices
│   ├── studio.js              # Native 2-column Custom Theme Studio UI & Folder Companion Browser
│   ├── boot.js                # 9 GPU-optimized Boot Animation Presets & voice player
│   └── reveal.js              # Sketch -> Bloom canvas reveal
├── themes/
│   ├── themes.json            # 6 built-in theme presets (Ryo Yamada, Fern, Gemini-chan, Furina, WLOP, Midnight)
│   ├── assets/
│   │   ├── companions/        # 1,000 pixel companions across 81 folders + manifest.json
│   │   ├── voice/             # Ryo Yamada v3 Studio JP & EN boot/task voice packs
│   │   ├── ryo-yamada-bg.mp4  # Ryo Yamada live video wallpaper + poster
│   │   └── fern-bg.jpg        # Fern dark midnight-violet 16:9 wallpaper
│   └── user_media/            # User-uploaded custom media (gitignored)
├── scripts/
│   ├── install-win.ps1        # Windows installer wrapper
│   └── install-unix.sh        # macOS / Linux installer wrapper
├── agy-theme.bat              # Quick Windows CLI launcher
├── Cargo.toml                 # Rust crate configuration
├── SKILL.md                   # AI Agent installation skill & performance constraints
└── LICENSE                    # MIT License
```

---

## License

MIT License — see [LICENSE](LICENSE). All upstream credits belong to their respective authors listed above.
