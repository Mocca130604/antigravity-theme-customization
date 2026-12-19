# Release Notes

## v2.1.0 — 1-Click Update System, Symmetric Companion Drag & New Presets (2026-12-19)

Dedicated release branch: `release/v2.1.0`

### Highlights
- **1-Click Update System (Option A):**
  - Pure-Rust update checker (`src/updater.rs`) with 15-minute cache via `GET /update/check` and safe fast-forward updater via `POST /update/apply` (preserves `theme_config.json` and `themes/user_media/`).
  - New CLI command `agy-theme.exe update [--check]`.
  - Custom Theme Studio now shows the active version (`v2.1.0`), a **Check Updates** button, and an automatic **"Update Available → Update Now"** banner when a newer version is published on GitHub.
- **Pixel Companion Symmetric Drag Fix:**
  - Fixed horizontal drag clamping so the companion stops symmetrically `12px` inside both left and right corners of the composer (previously overhung the right edge by `24px` while stopping `56px` short of the left edge) and eliminated drag dead-zones on release.
- **2 New Built-in Theme Presets (8 Total):**
  - **Crimson Blind Faith** *(Live MP4 1080p H.264)* — Dark obsidian-crimson aesthetic.
  - **Nijika Ijichi** *(Static 16:9)* — STARRY livehouse warm amber-gold aesthetic.
- **Built-in AI Agent Skill:**
  - Added `.agents/skills/antigravity-custom-theme/SKILL.md` (and updated root `SKILL.md`) for generating static themes, converting YouTube URLs to Live MP4 themes, and authoring Pixel Companions.

---

## v2.0.0 — Ryo & Fern Pure-Rust Edition (2026-12-11)

First major customized release forked from [tarsisius-nanda/antigravity-custom-theme-mod](https://github.com/tarsisius-nanda/antigravity-custom-theme-mod), keeping the ultra-light Pure-Rust daemon (`~2 MB` idle RAM, 0 live `backdrop-filter: blur`, 0 global `:has()`).

---

### Highlights

#### New Built-in Theme Presets
- **Ryo Yamada (Live MP4)** — Clean monochrome cobalt-blue live video wallpaper (`ryo-yamada-bg.mp4`), dark calm composer frame, crisp flat borders, and zero chat-bubble clutter.
- **Fern (*Frieren: Beyond Journey's End*)** — Custom 16:9 dark midnight-violet wallpaper (`fern-bg.jpg`) with soft amethyst accents designed for comfortable code & chat readability.

#### Native Settings-Style 2-Column Custom Theme Studio
- Redesigned frameless 2-column layout matching Antigravity's native Settings UI (`Appearance`, `Boot Screen`, `Pixel Companion`, `Prism Effects`, `Voice & Greetings`, `Chat & Avatars`).
- Replaced checkboxes with modern toggle switches (`.agy-sw`) and synchronized the sidebar **Custom Theme** master switch with the main sidebar `ON/OFF` pill.
- Added global keyboard shortcut **`Alt + Shift + T`** to open Custom Theme Studio anytime.
- Fixed sidebar button disappearing after **`Ctrl + R`** with a `DOMContentLoaded`/`load` observer re-attach & lightweight hydration guard.

#### 9 GPU-Optimized Boot Animation Presets
- Added **6 new presets** alongside `Chill`, `Minimal`, and `Cyber HUD`:
  - **Frosted Iris**, **Cinema Curtain**, **Cobalt Ripple**, **Terminal Type**, **Aurora Drift**, and **Lo-Fi Vinyl**.
- Live animated miniature previews directly inside the Boot Screen tab.
- **Performance Optimization:** Eliminated full-screen `filter: blur(...)`, `width`, `top`, and `clip-path` animations in favor of 100% GPU compositor animations (`transform` & `opacity` + `contain: strict`) with automatic DOM & style cleanup after fade-out.
- Added **Custom Boot Background Upload** and **Boot Voice Language (`JP` / `EN` / `Mix`)**.

#### 1,000 Pixel Companions Across 81 Folders
- **75 Anime Series Folders** (750 companions, including hand-polished *Bocchi the Rock!* sprites: Ryo Yamada, Bocchi Gotoh, Ikuyo Kita, Nijika Ijichi, Seika, PA-san, Kikuri, Futari, Jimihen, etc.) + **6 Collections** (`AI Models`, `Hoyoverse`, `Anime All-Stars`, `Games`, `Animals & Creatures`, `Dev Mascots`).
- Served lazily via the local Rust Media Server (`themes/assets/companions/manifest.json`) with per-folder browsing, cross-folder search, and pagination (`36/page`) for zero lag.
- **Smart Auto-Climb:** Companion automatically climbs smoothly onto stacked composer banners (*Queued Messages*, *Error / Retry*) instead of covering action buttons.

#### Pure-Rust Prism Backend & Toggleable Effects (`src/prism.rs`)
- **512K Context Vial** (`GET /prism/telemetry`) — Live token usage telemetry rendered natively in Rust.
- **Thought Translator** (`POST /prism/translate`) — Chunked translation with in-memory Rust LRU cache.
- Independently toggleable **Smooth Caret**, **Click Ripple**, **Ink Stream**, **Code Fold**, and **Corner Radius Style** (`Sharp` / `Balanced` / `Round`).

#### Ryo Yamada JP / EN Voices & Unified Live Volume
- Bundled studio-quality Japanese (`ryo_v3_studio`) and English (`ryo_v3_studio_en`) boot & task-completion voice packs.
- Unified **Master Voice Volume** slider controls both Boot Voice and Task Complete Voice in real time (`0%` = clean mute).

#### Full Native Antigravity 2.0 Overlay Theming
- Native Settings modal (`.settings-modal-container`), timeline/minimap hover cards (`[data-hover-card-popup]`), popovers (`.agy-overlay`), model picker, context menus, toasts, and **Queued Messages** / takeover cards now match the active theme preset.

---

### Credits
- [tarsisius-nanda/antigravity-custom-theme-mod](https://github.com/tarsisius-nanda/antigravity-custom-theme-mod) (Direct Upstream — Tawa Rust Edition)
- [furinamikuvn/antigravity-custom-theme-mod](https://github.com/furinamikuvn/antigravity-custom-theme-mod)
- [giakiet22102006/antigravity-custom-theme-skill](https://github.com/giakiet22102006/antigravity-custom-theme-skill)
- [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) (Prism UI & Pixel Companion inspiration)
