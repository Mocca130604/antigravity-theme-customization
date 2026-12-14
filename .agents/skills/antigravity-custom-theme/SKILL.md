---
name: antigravity-custom-theme
description: Use when the user wants to generate a new Antigravity custom theme (from AI artwork, a local image, a YouTube URL, or a local MP4 video), create/import Pixel Companions, customize Boot Animations or Live ASCII Backdrops, or install, build, hot-reload, and troubleshoot Antigravity Theme Customization (Pure Rust Edition).
---

# Antigravity Custom Theme Skill (Pure Rust Edition)

Create, generate, and apply custom static-image themes, Live MP4 video themes (including directly from YouTube URLs), Live ASCII Backdrops, and Pixel Companions for **Antigravity 2.0** via CDP — **without modifying `app.asar`**.

## Repository Layout

- `themes/themes.json` — Built-in theme presets (colors, `overlayRgb`, wallpaper/video paths, glass surfaces).
- `themes/assets/` — Static wallpapers (`.jpg`/`.webp`/`.png`), Live MP4 loops (`.mp4` + poster `.jpg`/`.webp`), SVG ornaments, Boot audio, and `companions/` (1,000 lazy-loaded pixel-art SVGs + `manifest.json`).
- `engine/core.js` — Standalone DOM + CSS injection engine (Zero Live Blur, Zero `:has()`, pre-baked L-glass, split-browser hole cutout, 9 GPU Boot presets, Live ASCII Backdrop, Prism Effects, Custom Theme Studio).
- `src/` — Pure-Rust CLI (`agy-theme.exe`) & silent daemon (`agy-theme-daemon.exe`) with local HTTP Media Server (`127.0.0.1:47821`, `Range 206` streaming, MD5 dedup, `/save_config`, `/prism/*`).
- `references/theme-schema.md` — Full `themes.json` key reference and contrast rules.

---

## Workflows

### 1. Generate a New Static-Image Theme (AI Artwork or Local Image)

1. **Generate or inspect the artwork:**
   - If the user asks to generate a character/aesthetic theme (e.g., *"Buatkan tema Nijika gambar statis"* or *"Make a cyberpunk Tokyo theme"*), use the `image-generator` subagent with a **16:9 widescreen** prompt:
     - Place the main character/focal subject on the **right third** of the frame so the left and center-left have calm, dark negative space for crisp chat readability.
     - Request no text and no watermarks.
   - Visually inspect the generated or user-provided image via `read_file` before picking colors.
2. **Stage the asset:**
   - Save under `themes/assets/<slug>-bg.jpg` (or `.webp`/`.png`).
3. **Derive a cohesive palette in `themes/themes.json`:**
   - Read `references/theme-schema.md` if unsure about any key.
   - Sample the dominant accent (`primary`), highlight (`secondary`), deep dark tint (`overlayRgb`), and matching translucent surfaces (`bg`, `frameBg`, `sidebarBg`, `aiCardBg`, `headerBg`, `inputCardBg`, `modalBg`, `cardBg`, `cardSelectedBg`, `sidebarHoverBg`).
   - For bright/daytime/pastel themes, set `"isLight": true` with high-contrast dark text (`uiTextColor`, `pillTextColor`).
   - Add the new preset to `themes/themes.json` referencing `"wallpaper": "assets/<slug>-bg.jpg"`.
4. **Build, activate, and verify** (see Workflow 5).

---

### 2. Create a Live MP4 Video Theme (from YouTube URL or Local Video)

1. **Download from YouTube (if a URL is given):**
   - Use Python `yt-dlp` + `imageio-ffmpeg` (no system admin install needed):
     ```powershell
     python -m pip install --user -q yt-dlp imageio-ffmpeg
     $ff = python -c "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())"
     python -m yt_dlp --ffmpeg-location $ff -f "bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/bv*+ba/b" --merge-output-format mp4 -o "<temp_dir>\%(title)s [%(id)s].%(ext)s" "<YOUTUBE_URL>"
     ```
2. **Optimize into a smooth hardware-decoded 1080p silent loop + poster:**
   - Always transcode AV1/4K/high-bitrate sources into **1080p H.264 (`libx264`, `yuv420p`, `+faststart`, `-an`)** so Electron plays it at 60 FPS with minimal CPU/RAM, and extract a crisp poster frame for instant startup & pre-baked glass blur:
     ```powershell
     & $ff -y -i "<source.mp4>" -vf "scale=1920:1080:flags=lanczos" -c:v libx264 -preset fast -crf 20 -pix_fmt yuv420p -movflags +faststart -an "themes\assets\<slug>-bg.mp4"
     & $ff -y -ss 00:00:02 -i "themes\assets\<slug>-bg.mp4" -frames:v 1 -q:v 2 "themes\assets\<slug>-poster.jpg"
     ```
3. **Inspect the poster & add preset to `themes/themes.json`:**
   - Open `themes/assets/<slug>-poster.jpg` with `read_file` to extract accurate colors.
   - Add the preset with:
     ```json
     "wallpaper": "assets/<slug>-poster.jpg",
     "wallpaperVideo": "assets/<slug>-bg.mp4",
     "mediaType": "video"
     ```
4. **Build, activate (`wpMode: "video"`), and verify** (see Workflow 5).

---

### 3. Add or Generate Custom Pixel Companions (SVG / ZIP)

- Companions live under `themes/assets/companions/<folder-slug>/<character-slug>.svg` and are indexed in `themes/assets/companions/manifest.json`.
- **SVG spec for generated companions:**
  - Square pixel-art `viewBox="0 0 16 16"` or `viewBox="0 0 24 24"`, `shape-rendering="crispEdges"`, transparent background, no `<script>` or external URLs.
  - Keep character head/silhouette centered with crisp 1px dark outline so it reads cleanly perched above the composer.
- Users can also bulk-import a `.zip` of SVGs directly from **Custom Theme Studio → Pixel Companion → Import**.

---

### 4. Live ASCII Backdrop, Boot Screen & Slash Commands

- Switching modes or themes directly from chat works via built-in slash commands:
  `/theme ascii`, `/theme video`, `/theme image`, `/theme <preset-name>`, `/theme random`, `/theme pause`, `/theme play`, `/theme on`, `/theme off`.
- All 9 Boot Animation presets (`chill`, `minimal`, `cyber`, `iris`, `curtain`, `ripple`, `typewriter`, `aurora`, `vinyl`) are GPU compositor-only (`transform` + `opacity`) and auto-teardown after fade-out.

---

### 5. Build, Hot-Reload, Activate & Verify

1. **Ensure Rust binaries exist:**
   - If `target/release/agy-theme.exe` or `target/release/agy-theme-daemon.exe` is missing, run `cargo build --release` (or `.\agy-theme.bat install` on Windows).
2. **Rebuild payload (auto hot-reloads running daemon):**
   ```powershell
   .\target\release\agy-theme.exe build
   ```
3. **First-time install (if daemon is not yet running):**
   - **Windows:** `.\target\release\agy-theme.exe install`
   - **macOS / Linux:** `bash scripts/install-unix.sh`
   - If `DevToolsActivePort` is not active yet, ask the user to **quit Antigravity completely (System Tray → Quit)** and reopen it from Desktop / Start Menu so `--remote-debugging-port=0` takes effect.
4. **Activate the new preset live (optional, when user asks to apply immediately):**
   - Call `window.__ANTIGRAVITY_APPLY_CUSTOM_THEME__({ themeEnabled: true, themeName: "<Preset Name>", bubbleName: "<Preset Name>", wpEnabled: true, wpMode: "image"|"video", customWp: "", customVideo: "" })` on the active CDP target (from `%APPDATA%\Antigravity\DevToolsActivePort`).
5. **Verify live via CDP:**
   ```powershell
   .\target\release\agy-theme.exe verify
   ```
   - Confirm **`PASS: 1/1`**, `themeActive: true`, `activeTheme: "<Preset Name>"`, `hasLiveBlurRule: false`, `hasSelectorCount: 0`, and `settingsTriggerPresent: true`.

---

## Non-Negotiable Architecture Rules

- **Zero Live Blur & Zero `:has()`:** Never add CSS `backdrop-filter: blur(...)` to `.agy-shell`, `.agy-chat-frame`, modals, or scrollable panes, and never add CSS `:has()` selectors. `engine/core.js` pre-bakes blurred canvas textures (`syncPrebakedGlass`) instead.
- **No `app.asar` Patching:** Everything runs cleanly via CDP + local Rust Media Server (`127.0.0.1:47821`).
- **Data-Only Theme Authoring:** Add new themes in `themes/themes.json` + `themes/assets/`. Leave `engine/core.js` untouched unless fixing an engine bug or upstream Antigravity DOM change.
- **Split-Browser Cutout:** Keep `data-has-browser-hole` + `evenodd` `clip-path` intact so embedded Chromium browser panes stay sharp.
- **No Personal Data Leakage:** Never commit personal OS paths (`C:\Users\...`) or personal `theme_config.json`.
