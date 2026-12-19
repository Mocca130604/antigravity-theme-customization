window.__AGY_LAZY_STUDIO__ = function(ctx) {
  const {
    THEMES,
    THEME_KEYS,
    DEFAULT_THEME_KEY,
    STORAGE_THEME,
    STORAGE_BUBBLE,
    STORAGE_INPUT,
    STORAGE_DIMMING,
    STORAGE_ENABLED,
    STORAGE_WP_ENABLED,
    STORAGE_WP_MODE,
    STORAGE_CUSTOM_WP,
    STORAGE_CUSTOM_VIDEO,
    STORAGE_TASK_VOICE_ENABLED,
    STORAGE_TASK_VOICE_VOL,
    STORAGE_CUSTOM_GREETINGS,
    STORAGE_USER_AVATAR,
    STORAGE_AGENT_AVATAR,
    STORAGE_GLASS_BLUR,
    STORAGE_AVATAR_SIZE,
    STORAGE_AVATAR_RADIUS,
    STORAGE_BOOT_INTRO,
    STORAGE_SKETCH_REVEAL,
    STORAGE_TAWA_GREETING,
    STORAGE_PRISM_CARET,
    STORAGE_PRISM_RIPPLE,
    STORAGE_PRISM_INK,
    STORAGE_PRISM_CODE_FOLD,
    STORAGE_PRISM_CORNER,
    STORAGE_PRISM_MASCOT,
    STORAGE_PRISM_MASCOT_TYPE,
    STORAGE_PRISM_VIAL,
    STORAGE_PRISM_TRANSLATE,
    STORAGE_BOOT_STYLE,
    STORAGE_BOOT_VOICE_LANG,
    STORAGE_CUSTOM_BOOT_BG,
    STORAGE_ASCII_SOURCE,
    STORAGE_ASCII_GLYPH,
    STORAGE_ASCII_DENSITY,
    STORAGE_ASCII_COLOR,
    STORAGE_ASCII_INTENSITY,
    STORAGE_ASCII_PAUSED,
    STORAGE_CHAT_WIDTH,
    STORAGE_CHAT_FONT_SIZE,
    STORAGE_CLEAN_START,
    ASCII_SCENES,
    CHECK_SVG,
    MASCOT_CATALOG,
    INPUT_STYLES,
    getAllMascots,
    addCustomMascot,
    addCustomMascotsBatch,
    removeCustomMascot,
    renderMascotVisual,
    loadCompanionPackManifest,
    escapeHtml,
    canonicalMediaKey,
    isSameMediaUrl,
    deriveMediaName,
    getMediaLibrary,
    upsertSavedMedia,
    removeSavedMediaFromStore,
    normalizeGreetingLines,
    getState,
    resolveMediaUrl,
    sanitizeCssUrl,
    applyTheme,
    syncEmptyGreeting,
    syncUiPowerState,
    playOneShotTaskAudio,
    playRandomTaskVoice,
    mountBootSequence,
    triggerSketchBloomReveal,
  } = ctx;
  function compressAvatarFile(file, callback) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const size = 192;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const natW = img.naturalWidth || size;
          const natH = img.naturalHeight || size;
          const side = Math.min(natW, natH);
          const sx = Math.max(0, Math.floor((natW - side) / 2));
          const sy = Math.max(0, Math.floor((natH - side) / 2));
          ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
          const out = canvas.toDataURL('image/webp', 0.88);
          callback(out && out.startsWith('data:image/webp') ? out : canvas.toDataURL('image/png'));
        } catch (e) {
          callback(String(reader.result || ''));
        }
      };
      img.onerror = () => callback(String(reader.result || ''));
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }

  function openCustomThemeModal() {
    let backdrop = document.getElementById('agy-custom-theme-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'agy-custom-theme-modal-backdrop';
      backdrop.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 32px;
        background: rgba(0, 0, 0, 0.72);
      `;

      backdrop.innerHTML = `
        <div id="agy-custom-theme-modal-dialog" style="position: relative; background: rgba(8, 16, 38, 0.97); border: 1px solid rgba(96, 165, 250, 0.30); border-radius: 14px; width: 100%; max-width: 960px; height: 84vh; max-height: 760px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 24px 64px rgba(0, 0, 0, 0.72); font-family: system-ui, -apple-system, 'Segoe UI', Inter, sans-serif;">
          <button id="agy-theme-modal-close-btn" type="button" title="Close (Esc)" style="position: absolute; top: 14px; right: 14px; z-index: 20; background: transparent; border: none; color: #94a3b8; cursor: pointer; width: 28px; height: 28px; border-radius: 7px; font-size: 16px; display: flex; align-items: center; justify-content: center; transition: color 0.15s ease, background 0.15s ease;">✕</button>
          <div id="agy-theme-modal-body" style="flex: 1; overflow: hidden; height: 100%; display: flex;"></div>
        </div>
      `;

      document.body.appendChild(backdrop);

      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.style.display = 'none';
      });
      backdrop.querySelector('#agy-theme-modal-close-btn').addEventListener('click', () => {
        backdrop.style.display = 'none';
      });
      if (window.__AGY_MODAL_AC__) {
        try { window.__AGY_MODAL_AC__.abort(); } catch (e) {}
      }
      window.__AGY_MODAL_AC__ = new AbortController();
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && backdrop.style.display !== 'none') {
          backdrop.style.display = 'none';
        }
      }, { signal: window.__AGY_MODAL_AC__.signal });
    }

    backdrop.style.display = 'flex';
    const body = backdrop.querySelector('#agy-theme-modal-body');
    renderThemePanels(body);
    syncUiPowerState();
  }

  function renderThemePanels(container) {
    const st = getState();
    const mainTheme = THEMES[st.themeName] || THEMES[DEFAULT_THEME_KEY];
    const effUserAv = st.userAvatar === 'none' ? '' : (st.userAvatar || mainTheme.userAvatar || '');
    const effAgentAv = st.agentAvatar === 'none' ? '' : (st.agentAvatar || mainTheme.agentAvatar || '');
    const effBootBg = sanitizeCssUrl(resolveMediaUrl(st.customBootBg || 'assets/ryo-yamada-poster.jpg'));

    container.innerHTML = `
      <style>
        #agy-theme-modal-close-btn:hover {
          color: #ffffff !important;
          background: rgba(255, 255, 255, 0.10) !important;
        }
        #agy-theme-modal-body .agy-sw {
          appearance: none;
          -webkit-appearance: none;
          position: relative;
          width: 30px;
          height: 17px;
          border-radius: 999px;
          background: rgba(148, 163, 184, 0.28);
          border: 1px solid rgba(255, 255, 255, 0.12);
          cursor: pointer;
          outline: none;
          flex-shrink: 0;
          transition: background 160ms ease, border-color 160ms ease;
        }
        #agy-theme-modal-body .agy-sw::after {
          content: '';
          position: absolute;
          top: 1px;
          left: 1px;
          width: 13px;
          height: 13px;
          border-radius: 50%;
          background: #e2e8f0;
          transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1), background 160ms ease;
        }
        #agy-theme-modal-body .agy-sw:checked {
          background: ${mainTheme.primary};
          border-color: ${mainTheme.primary};
        }
        #agy-theme-modal-body .agy-sw:checked::after {
          transform: translateX(13px);
          background: #ffffff;
        }
        #agy-theme-modal-body .agy-sw-row {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 12px;
          color: #e2e8f0;
          cursor: pointer;
          user-select: none;
        }
        #agy-theme-scroll-container .agy-studio-card {
          border: 1px solid ${mainTheme.borderColor};
          background: ${mainTheme.cardBg || 'rgba(11, 22, 50, 0.84)'};
          border-radius: 11px;
          padding: 15px 18px;
          margin-bottom: 14px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        #agy-studio-shell .agy-nav-item {
          width: 100%;
          text-align: left;
          padding: 7px 12px;
          border-radius: 7px;
          border: none;
          background: transparent;
          color: #94a3b8;
          font-size: 12.5px;
          font-weight: 500;
          cursor: pointer;
          transition: background 140ms ease, color 140ms ease;
        }
        #agy-studio-shell .agy-nav-item:hover {
          background: rgba(255, 255, 255, 0.05);
          color: #e2e8f0;
        }
        #agy-studio-shell .agy-nav-item.active {
          background: rgba(59, 130, 246, 0.18);
          color: #ffffff;
        }
        #agy-theme-scroll-container .agy-pane-h1 {
          font-size: 18px;
          font-weight: 600;
          color: #f8fafc;
          margin-bottom: 3px;
          letter-spacing: -0.2px;
        }
        #agy-theme-scroll-container .agy-pane-sub {
          font-size: 12.5px;
          color: #94a3b8;
          margin-bottom: 18px;
        }
        #agy-theme-scroll-container .agy-set-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 14px;
          padding: 9px 0;
          border-top: 1px solid rgba(255, 255, 255, 0.06);
        }
        #agy-theme-scroll-container .agy-set-row:first-child {
          border-top: none;
          padding-top: 2px;
        }
        #agy-theme-scroll-container .agy-set-row:last-child {
          padding-bottom: 2px;
        }
        #agy-theme-scroll-container .agy-sec-label {
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #64748b;
          margin: 18px 0 8px 2px;
        }
        #agy-theme-scroll-container .agy-seg {
          display: inline-flex;
          border-radius: 7px;
          overflow: hidden;
          border: 1px solid ${mainTheme.borderColor};
          background: rgba(0, 0, 0, 0.24);
          flex-shrink: 0;
        }
        #agy-theme-scroll-container .agy-seg-btn {
          padding: 4px 10px;
          font-size: 11.5px;
          cursor: pointer;
          border: none;
          border-left: 1px solid ${mainTheme.borderColor};
          background: transparent;
          color: #94a3b8;
          font-weight: 400;
          transition: background 120ms ease, color 120ms ease;
        }
        #agy-theme-scroll-container .agy-seg-btn:first-child {
          border-left: none;
        }
        #agy-theme-scroll-container .agy-seg-btn:hover {
          color: #e2e8f0;
        }
        #agy-theme-scroll-container .agy-seg-btn.active {
          background: rgba(255, 255, 255, 0.16);
          color: #ffffff;
          font-weight: 600;
        }
        #agy-theme-scroll-container .agy-btn-subtle {
          padding: 4px 11px;
          border-radius: 7px;
          background: rgba(255, 255, 255, 0.07);
          border: 1px solid rgba(255, 255, 255, 0.14);
          color: #e2e8f0;
          font-size: 11.5px;
          cursor: pointer;
          white-space: nowrap;
          transition: background 120ms ease, border-color 120ms ease;
        }
        #agy-theme-scroll-container .agy-btn-subtle:hover {
          background: rgba(255, 255, 255, 0.13);
          border-color: rgba(255, 255, 255, 0.24);
        }
        @keyframes agyPrevZoom {
          0%, 100% { transform: scale3d(1.06, 1.06, 1); }
          50% { transform: scale3d(1, 1, 1); }
        }
        @keyframes agyPrevBar {
          0% { transform: scaleX(0.12); }
          75%, 100% { transform: scaleX(1); }
        }
        @keyframes agyPrevScan {
          0% { transform: translate3d(0, 4px, 0); opacity: 0; }
          30% { opacity: 0.8; }
          100% { transform: translate3d(0, 58px, 0); opacity: 0; }
        }
        @keyframes agyPrevIris {
          0% { transform: scale(0.45); opacity: 0.9; }
          100% { transform: scale(1.85); opacity: 0; }
        }
        @keyframes agyPrevCurtainT {
          0%, 25% { transform: translateY(0%); }
          75%, 100% { transform: translateY(-100%); }
        }
        @keyframes agyPrevCurtainB {
          0%, 25% { transform: translateY(0%); }
          75%, 100% { transform: translateY(100%); }
        }
        @keyframes agyPrevRipple {
          0% { transform: scale(0.25); opacity: 0.9; }
          100% { transform: scale(2.6); opacity: 0; }
        }
        @keyframes agyPrevType {
          0% { width: 0ch; }
          70%, 100% { width: 12ch; }
        }
        @keyframes agyPrevAurora {
          0% { transform: translateX(-45%) skewX(-16deg); opacity: 0.25; }
          50% { transform: translateX(25%) skewX(-12deg); opacity: 0.85; }
          100% { transform: translateX(65%) skewX(-16deg); opacity: 0.25; }
        }
        @keyframes agyPrevSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      </style>
      <div id="agy-studio-shell" style="display: flex; width: 100%; height: 100%; overflow: hidden; color: #f4f4f5;">
        <aside style="width: 204px; flex-shrink: 0; border-right: 1px solid ${mainTheme.borderColor}; background: ${mainTheme.modalHeaderBg || 'rgba(12, 24, 56, 0.92)'}; padding: 18px 12px 14px; display: flex; flex-direction: column; justify-content: space-between; overflow-y: auto;">
          <div style="display: flex; flex-direction: column; gap: 3px;">
            <div style="padding: 2px 12px 12px; font-size: 13.5px; font-weight: 600; color: #f8fafc; letter-spacing: -0.1px;">Theme Studio</div>
            <div style="font-size: 10.5px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: #64748b; padding: 2px 12px 5px;">Studio</div>
            <button type="button" class="agy-nav-item active" data-agy-nav="appearance">Appearance</button>
            <button type="button" class="agy-nav-item" data-agy-nav="boot">Boot Screen</button>
            <button type="button" class="agy-nav-item" data-agy-nav="mascot">Pixel Companion</button>
            <button type="button" class="agy-nav-item" data-agy-nav="prism">Prism Effects</button>
            <button type="button" class="agy-nav-item" data-agy-nav="voice">Voice &amp; Greetings</button>
            <button type="button" class="agy-nav-item" data-agy-nav="chat">Chat &amp; Avatars</button>
          </div>
          <div style="display: flex; flex-direction: column; gap: 8px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.07);">
            <label style="display: flex; align-items: center; justify-content: space-between; padding: 4px 6px; cursor: pointer; user-select: none;">
              <span style="font-size: 12px; font-weight: 500; color: #e2e8f0;">Custom Theme</span>
              <input id="agy-studio-master-switch" class="agy-sw" type="checkbox" ${st.themeEnabled ? 'checked' : ''} />
            </label>
            <div style="display: flex; gap: 5px;">
              <button id="agy-export-btn" type="button" style="flex: 1; padding: 4px 6px; border-radius: 6px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); color: #cbd5e1; font-size: 11px; cursor: pointer;">Export</button>
              <button id="agy-import-toggle" type="button" style="flex: 1; padding: 4px 6px; border-radius: 6px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); color: #cbd5e1; font-size: 11px; cursor: pointer;">Import</button>
            </div>
            <button id="agy-reset-btn" type="button" style="width: 100%; padding: 4px 8px; border-radius: 6px; background: rgba(239,68,68,0.10); border: 1px solid rgba(239,68,68,0.26); color: #fca5a5; font-size: 11px; cursor: pointer;">Reset Defaults</button>
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; padding-top: 4px;">
              <span id="agy-version-label" style="font-size: 10.5px; color: #94a3b8; font-family: monospace;">v2.1.0</span>
              <button id="agy-check-update-btn" type="button" style="padding: 3px 7px; border-radius: 5px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); color: #cbd5e1; font-size: 10.5px; cursor: pointer; white-space: nowrap;">Check Updates</button>
            </div>
          </div>
        </aside>
        <div id="agy-theme-scroll-container" style="flex: 1; padding: 24px 54px 44px 30px; overflow-y: auto; height: 100%;">
        <div id="agy-studio-off-banner" style="display: ${st.themeEnabled ? 'none' : 'flex'}; justify-content: space-between; align-items: center; gap: 12px; border: 1px solid rgba(255, 255, 255, 0.14); background: rgba(255, 255, 255, 0.05); border-radius: 10px; padding: 10px 14px; margin-bottom: 14px;">
          <span style="font-size: 12px; color: #e4e4e7;">Custom Theme is <strong>OFF</strong> (default UI). Your settings are preserved.</span>
          <button id="agy-banner-turn-on" type="button" style="padding: 4px 12px; border-radius: 7px; background: ${mainTheme.primary}; color: #090d16; font-weight: 600; font-size: 11.5px; border: none; cursor: pointer; white-space: nowrap;">Turn ON</button>
        </div>
        <div id="agy-studio-update-banner" style="display: none; justify-content: space-between; align-items: center; gap: 12px; border: 1px solid ${mainTheme.borderColor}; background: ${mainTheme.glow || 'rgba(59,130,246,0.14)'}; border-radius: 10px; padding: 10px 14px; margin-bottom: 14px;">
          <span id="agy-studio-update-text" style="font-size: 12px; color: #f8fafc;"></span>
          <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
            <button id="agy-apply-update-btn" type="button" style="padding: 4px 12px; border-radius: 7px; background: ${mainTheme.primary}; color: #090d16; font-weight: 600; font-size: 11.5px; border: none; cursor: pointer; white-space: nowrap;">Update Now</button>
          </div>
        </div>

        <div id="agy-import-box" style="display: none; flex-direction: column; gap: 8px; padding: 12px 14px; margin-bottom: 14px; border-radius: 10px; background: rgba(0,0,0,0.26); border: 1px solid ${mainTheme.borderColor};">
          <div style="font-size: 12px; font-weight: 600; color: #f8fafc;">Import Config JSON</div>
          <textarea id="agy-import-text" rows="3" placeholder='Paste exported theme config JSON here (e.g. {"themeName":"Ryo Yamada","dimming":45,...})' style="width: 100%; box-sizing: border-box; background: rgba(0, 0, 0, 0.35); border: 1px solid ${mainTheme.borderColor}; border-radius: 8px; color: #f4f4f5; padding: 8px 10px; font-family: monospace; font-size: 11.5px; resize: vertical;"></textarea>
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
            <span id="agy-import-msg" style="font-size: 11.5px; color: #fca5a5;"></span>
            <button id="agy-import-apply" type="button" style="padding: 4px 12px; border-radius: 7px; background: ${mainTheme.primary}; color: #090d16; font-weight: 600; font-size: 11.5px; border: none; cursor: pointer;">Apply JSON</button>
          </div>
        </div>

        <!-- TAB 1: APPEARANCE -->
        <div class="agy-tab-pane" data-agy-pane="appearance" style="display: block;">
          <div class="agy-pane-h1">Appearance</div>
          <div class="agy-pane-sub">Configure wallpaper backdrop, pre-baked glass blur, and active theme preset.</div>
          <div class="agy-studio-card">
            <div class="agy-set-row">
              <div>
                <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Backdrop Wallpaper</div>
                <div style="font-size: 11.5px; color: #94a3b8;">Display static artwork, live video, or real-time ASCII art behind the workspace.</div>
              </div>
              <div style="display: flex; align-items: center; gap: 10px;">
                <div style="display: inline-flex; border-radius: 7px; overflow: hidden; border: 1px solid ${mainTheme.borderColor}; background: rgba(0,0,0,0.22);">
                  <button id="agy-mode-image" type="button" style="padding: 3px 9px; font-size: 11px; cursor: pointer; border: none; background: ${st.wpMode === 'image' ? 'rgba(255,255,255,0.16)' : 'transparent'}; color: ${st.wpMode === 'image' ? '#ffffff' : '#94a3b8'}; font-weight: ${st.wpMode === 'image' ? '600' : '400'};">Image</button>
                  <button id="agy-mode-video" type="button" style="padding: 3px 9px; font-size: 11px; cursor: pointer; border: none; border-left: 1px solid ${mainTheme.borderColor}; background: ${st.wpMode === 'video' ? 'rgba(255,255,255,0.16)' : 'transparent'}; color: ${st.wpMode === 'video' ? '#ffffff' : '#94a3b8'}; font-weight: ${st.wpMode === 'video' ? '600' : '400'};">Video</button>
                  <button id="agy-mode-ascii" type="button" style="padding: 3px 9px; font-size: 11px; cursor: pointer; border: none; border-left: 1px solid ${mainTheme.borderColor}; background: ${st.wpMode === 'ascii' ? 'rgba(255,255,255,0.16)' : 'transparent'}; color: ${st.wpMode === 'ascii' ? '#ffffff' : '#94a3b8'}; font-weight: ${st.wpMode === 'ascii' ? '600' : '400'};">ASCII</button>
                </div>
                <input id="agy-wp-toggle" class="agy-sw" type="checkbox" ${st.wpEnabled ? 'checked' : ''} />
              </div>
            </div>
            <div class="agy-set-row">
              <div>
                <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Dimming &amp; Frosted Blur</div>
                <div style="font-size: 11.5px; color: #94a3b8;">Adjust readability overlay and pre-baked glass blur intensity.</div>
              </div>
              <div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap;">
                <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #94a3b8;">
                  Dim <input id="agy-dim-slider" type="range" min="15" max="92" value="${st.dimming}" style="width: 84px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 4px;" />
                  <span id="agy-dim-val" style="min-width: 28px; text-align: right; color: #e2e8f0;">${st.dimming}%</span>
                </label>
                <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #94a3b8;">
                  Blur <input id="agy-blur-slider" type="range" min="0" max="16" value="${st.glassBlur}" style="width: 72px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 4px;" />
                  <span id="agy-blur-val" style="min-width: 26px; text-align: right; color: #e2e8f0;">${st.glassBlur}px</span>
                </label>
              </div>
            </div>
            <div class="agy-set-row">
              <div>
                <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Upload Custom Media</div>
                <div style="font-size: 11.5px; color: #94a3b8;">Add local PNG, WebP, JPG, or MP4/WebM wallpaper. <span id="agy-upload-status" style="color: #93c5fd;"></span></div>
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <label style="padding: 4px 11px; border-radius: 7px; background: rgba(255,255,255,0.07); border: 1px solid ${mainTheme.borderColor}; color: #f1f5f9; font-size: 11.5px; cursor: pointer; white-space: nowrap;">
                  Upload Media
                  <input id="agy-wp-upload" type="file" accept="image/*,video/mp4,video/webm,video/quicktime,video/*" style="display: none;" />
                </label>
              </div>
            </div>
            <div class="agy-set-row">
              <div>
                <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Sketch → Bloom Reveal</div>
                <div style="font-size: 11.5px; color: #94a3b8;">Smooth contour-to-bloom wallpaper reveal animation.</div>
              </div>
              <div style="display: flex; align-items: center; gap: 10px;">
                <button id="agy-replay-reveal-btn" type="button" style="padding: 3px 9px; border-radius: 6px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); color: #cbd5e1; font-size: 11px; cursor: pointer;">Replay</button>
                <input id="agy-sketch-toggle" class="agy-sw" type="checkbox" ${st.sketchReveal ? 'checked' : ''} />
              </div>
            </div>
          </div>
          <div id="agy-ascii-settings-card" style="display: ${st.wpMode === 'ascii' ? 'block' : 'none'}; margin-bottom: 18px;">
            <div class="agy-sec-label" style="margin-top: 4px;">ASCII Backdrop Engine</div>
            <div class="agy-studio-card" style="margin-bottom: 0;">
              <div class="agy-set-row">
                <div>
                  <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">ASCII Animation</div>
                  <div style="font-size: 11.5px; color: #94a3b8;">Keep real-time ASCII frames animating or freeze on the current frame.</div>
                </div>
                <input id="agy-ascii-motion-sw" class="agy-sw" type="checkbox" ${!st.asciiPaused ? 'checked' : ''} />
              </div>
              <div class="agy-set-row">
                <div>
                  <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">ASCII Source</div>
                  <div style="font-size: 11.5px; color: #94a3b8;">Convert active video/image live or pick a generative ASCII scene.</div>
                </div>
                <select id="agy-ascii-source" style="background: rgba(10,16,34,0.88); color: #f1f5f9; border: 1px solid ${mainTheme.borderColor}; border-radius: 7px; padding: 5px 10px; font-size: 11.5px; cursor: pointer; min-width: 190px;">
                  ${(ASCII_SCENES || []).map(sc => `<option value="${escapeHtml(sc.id)}" ${st.asciiSource === sc.id ? 'selected' : ''}>${escapeHtml(sc.name)}</option>`).join('')}
                </select>
              </div>
              <div class="agy-set-row">
                <div>
                  <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Glyph Style</div>
                  <div style="font-size: 11.5px; color: #94a3b8;">Character ramp used to render luminance detail.</div>
                </div>
                <div class="agy-seg">
                  ${[['ascii', 'ASCII'], ['blocks', 'Blocks'], ['braille', 'Braille'], ['katakana', 'Katakana']].map(([id, label]) => `
                    <button type="button" class="agy-seg-btn agy-ascii-glyph-btn ${st.asciiGlyph === id ? 'active' : ''}" data-val="${id}">${label}</button>
                  `).join('')}
                </div>
              </div>
              <div class="agy-set-row">
                <div>
                  <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Grid Density</div>
                  <div style="font-size: 11.5px; color: #94a3b8;">Adjust character cell size for finer detail or retro chunkiness.</div>
                </div>
                <div class="agy-seg">
                  ${[['fine', 'Fine'], ['normal', 'Normal'], ['chunky', 'Chunky']].map(([id, label]) => `
                    <button type="button" class="agy-seg-btn agy-ascii-density-btn ${st.asciiDensity === id ? 'active' : ''}" data-val="${id}">${label}</button>
                  `).join('')}
                </div>
              </div>
              <div class="agy-set-row">
                <div>
                  <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Color Mode</div>
                  <div style="font-size: 11.5px; color: #94a3b8;">Preserve original video/scene colors, match theme accent, or Matrix green.</div>
                </div>
                <div class="agy-seg">
                  ${[['original', 'Original'], ['theme', 'Theme Tint'], ['matrix', 'Matrix']].map(([id, label]) => `
                    <button type="button" class="agy-seg-btn agy-ascii-color-btn ${st.asciiColor === id ? 'active' : ''}" data-val="${id}">${label}</button>
                  `).join('')}
                </div>
              </div>
              <div class="agy-set-row">
                <div>
                  <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">ASCII Intensity</div>
                  <div style="font-size: 11.5px; color: #94a3b8;">Opacity of the ASCII canvas layer. Tip: <code style="font-size: 11px; color: #93c5fd;">/theme ascii</code> or <code style="font-size: 11px; color: #93c5fd;">Ctrl+Alt+W</code>.</div>
                </div>
                <label style="display: flex; align-items: center; gap: 8px; font-size: 11.5px; color: #94a3b8;">
                  <input id="agy-ascii-intensity" type="range" min="20" max="100" value="${st.asciiIntensity}" style="width: 110px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 4px;" />
                  <span id="agy-ascii-intensity-val" style="min-width: 34px; text-align: right; color: #e2e8f0;">${st.asciiIntensity}%</span>
                </label>
              </div>
            </div>
          </div>
          <div id="agy-presets-section"></div>
        </div>

        <!-- TAB 2: BOOT SCREEN -->
        <div class="agy-tab-pane" data-agy-pane="boot" style="display: none;">
          <div class="agy-pane-h1">Boot Screen</div>
          <div class="agy-pane-sub">Customize startup animation style, voice language, and background artwork.</div>
          <div class="agy-studio-card">
            <div class="agy-set-row">
              <div>
                <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Enable Boot Intro</div>
                <div style="font-size: 11.5px; color: #94a3b8;">Play startup sequence when Antigravity opens.</div>
              </div>
              <div style="display: flex; align-items: center; gap: 10px;">
                <button id="agy-replay-boot-btn" type="button" style="padding: 4px 11px; border-radius: 6px; background: rgba(255,255,255,0.07); border: 1px solid ${mainTheme.borderColor}; color: #e2e8f0; font-size: 11.5px; cursor: pointer;">▶ Replay Intro</button>
                <input id="agy-boot-toggle" class="agy-sw" type="checkbox" ${st.bootIntro ? 'checked' : ''} />
              </div>
            </div>
            <div style="display: flex; flex-direction: column; gap: 10px; padding: 10px 0; border-top: 1px solid rgba(255,255,255,0.06);">
              <div>
                <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Animation Preset</div>
                <div style="font-size: 11.5px; color: #94a3b8;">Select your startup animation style with live miniature preview.</div>
              </div>
              <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;">
                ${[
                  {
                    val: 'chill',
                    label: 'Chill',
                    desc: 'Slow-zoom artwork · ~3.7s',
                    stage: `
                      <div style="position:absolute;inset:-4px;background:url('${effBootBg}') center 25%/cover no-repeat;opacity:0.62;will-change:transform;animation:agyPrevZoom 5s ease-in-out infinite;"></div>
                      <div style="position:absolute;inset:0;background:radial-gradient(circle,rgba(6,14,36,0.22),rgba(4,9,24,0.82));"></div>
                      <div style="position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:4px;">
                        <div style="font-size:9px;font-weight:600;letter-spacing:0.2em;color:#f0f7ff;">ANTIGRAVITY</div>
                        <div style="font-size:7px;letter-spacing:0.1em;color:rgba(191,219,254,0.78);">no rush · take it slow</div>
                        <div style="width:52px;height:2px;border-radius:999px;background:rgba(148,163,184,0.25);overflow:hidden;margin-top:2px;"><div style="width:100%;height:100%;transform-origin:left center;background:linear-gradient(90deg,#3b82f6,#93c5fd);will-change:transform;animation:agyPrevBar 2.8s ease-in-out infinite;"></div></div>
                      </div>`
                  },
                  {
                    val: 'minimal',
                    label: 'Minimal',
                    desc: 'Fast clean fade · ~1.9s',
                    stage: `
                      <div style="position:absolute;inset:0;background:url('${effBootBg}') center 25%/cover no-repeat;opacity:0.35;"></div>
                      <div style="position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:5px;">
                        <div style="font-size:9px;font-weight:500;letter-spacing:0.22em;color:#e2e8f0;">ANTIGRAVITY</div>
                        <div style="width:44px;height:1.5px;border-radius:999px;background:rgba(148,163,184,0.25);overflow:hidden;"><div style="width:100%;height:100%;transform-origin:left center;background:#60a5fa;will-change:transform;animation:agyPrevBar 1.6s ease-in-out infinite;"></div></div>
                      </div>`
                  },
                  {
                    val: 'cyber',
                    label: 'Cyber HUD',
                    desc: 'Telemetry scanline HUD',
                    stage: `
                      <div style="position:absolute;inset:0;background:url('${effBootBg}') center 25%/cover no-repeat;opacity:0.35;"></div>
                      <div style="position:absolute;top:0;left:0;right:0;height:10px;background:linear-gradient(180deg,transparent,rgba(96,165,250,0.32),transparent);will-change:transform,opacity;animation:agyPrevScan 2.2s linear infinite;"></div>
                      <div style="position:absolute;top:5px;left:7px;font-size:6.5px;font-family:ui-monospace,monospace;color:#93c5fd;">[01/04]</div>
                      <div style="position:absolute;bottom:5px;right:7px;font-size:6.5px;font-family:ui-monospace,monospace;color:#64748b;">SYS_OK</div>
                      <div style="position:relative;z-index:2;font-size:8.5px;font-family:ui-monospace,monospace;letter-spacing:0.16em;color:#e0f2fe;border:1px solid rgba(96,165,250,0.35);padding:3px 7px;border-radius:4px;background:rgba(5,12,28,0.65);">VERIFYING</div>`
                  },
                  {
                    val: 'glass',
                    label: 'Frosted Iris',
                    desc: 'Circular aperture bloom · ~2.8s',
                    stage: `
                      <div style="position:absolute;inset:0;background:url('${effBootBg}') center 25%/cover no-repeat;filter:brightness(0.62);"></div>
                      <div style="position:absolute;width:36px;height:36px;border-radius:50%;border:1.5px solid rgba(147,197,253,0.75);animation:agyPrevIris 2s ease-out infinite;"></div>
                      <div style="position:relative;z-index:2;font-size:8.5px;font-weight:600;letter-spacing:0.18em;color:#f0f7ff;">IRIS</div>`
                  },
                  {
                    val: 'curtain',
                    label: 'Cinema Curtain',
                    desc: 'Split letterbox reveal · ~2.6s',
                    stage: `
                      <div style="position:absolute;inset:0;background:url('${effBootBg}') center 25%/cover no-repeat;filter:brightness(0.65);"></div>
                      <div style="position:absolute;top:0;left:0;right:0;height:50%;background:#040814;border-bottom:1px solid rgba(96,165,250,0.45);animation:agyPrevCurtainT 2.6s ease-in-out infinite;"></div>
                      <div style="position:absolute;bottom:0;left:0;right:0;height:50%;background:#040814;border-top:1px solid rgba(96,165,250,0.45);animation:agyPrevCurtainB 2.6s ease-in-out infinite;"></div>
                      <div style="position:relative;z-index:2;font-size:8.5px;font-weight:500;letter-spacing:0.24em;color:#f8fafc;">CINEMA</div>`
                  },
                  {
                    val: 'ripple',
                    label: 'Cobalt Ripple',
                    desc: 'Concentric sonar rings · ~2.9s',
                    stage: `
                      <div style="position:absolute;inset:0;background:url('${effBootBg}') center 25%/cover no-repeat;filter:brightness(0.5);"></div>
                      <div style="position:absolute;width:24px;height:24px;border-radius:50%;border:1.5px solid rgba(96,165,250,0.75);animation:agyPrevRipple 2.2s ease-out infinite;"></div>
                      <div style="position:absolute;width:24px;height:24px;border-radius:50%;border:1.5px solid rgba(147,197,253,0.65);animation:agyPrevRipple 2.2s ease-out 0.7s infinite;"></div>
                      <div style="position:relative;z-index:2;font-size:8.5px;font-weight:600;letter-spacing:0.16em;color:#e0f2fe;">RIPPLE</div>`
                  },
                  {
                    val: 'typewriter',
                    label: 'Terminal Type',
                    desc: 'Minimalist CLI prompt · ~2.7s',
                    stage: `
                      <div style="position:absolute;inset:0;background:url('${effBootBg}') center 25%/cover no-repeat;filter:brightness(0.28) blur(1px);"></div>
                      <div style="position:relative;z-index:2;font-family:ui-monospace,monospace;font-size:8.5px;color:#93c5fd;padding:3px 7px;border-radius:4px;background:rgba(5,12,28,0.8);border:1px solid rgba(96,165,250,0.35);display:inline-flex;align-items:center;">
                        <span style="display:inline-block;overflow:hidden;white-space:nowrap;animation:agyPrevType 2.2s steps(12,end) infinite;">&gt; agy --ready</span>
                      </div>`
                  },
                  {
                    val: 'aurora',
                    label: 'Aurora Drift',
                    desc: 'Soft glowing light wave · ~3.2s',
                    stage: `
                      <div style="position:absolute;inset:0;background:url('${effBootBg}') center 25%/cover no-repeat;filter:brightness(0.55);"></div>
                      <div style="position:absolute;inset:-10%;background:linear-gradient(115deg,transparent 25%,rgba(56,189,248,0.38) 45%,rgba(129,140,248,0.42) 60%,transparent 80%);animation:agyPrevAurora 3s ease-in-out infinite;"></div>
                      <div style="position:relative;z-index:2;font-size:8.5px;font-weight:600;letter-spacing:0.2em;color:#f0f7ff;">AURORA</div>`
                  },
                  {
                    val: 'vinyl',
                    label: 'Lo-Fi Vinyl',
                    desc: 'Spinning record deck · ~3.4s',
                    stage: `
                      <div style="position:absolute;inset:0;background:url('${effBootBg}') center 25%/cover no-repeat;filter:brightness(0.45);"></div>
                      <div style="position:relative;z-index:2;width:34px;height:34px;border-radius:50%;background:repeating-radial-gradient(circle,#090d1a 0px,#090d1a 2px,#1e293b 3px,#090d1a 4px);border:1.5px solid rgba(147,197,253,0.45);display:flex;align-items:center;justify-content:center;animation:agyPrevSpin 2.6s linear infinite;">
                        <div style="width:12px;height:12px;border-radius:50%;background:linear-gradient(135deg,#2563eb,#60a5fa);display:flex;align-items:center;justify-content:center;"><div style="width:3px;height:3px;border-radius:50%;background:#050a18;"></div></div>
                      </div>`
                  }
                ].map((item) => {
                  const isSel = st.bootStyle === item.val;
                  return `
                    <button type="button" class="agy-boot-style-btn" data-boot-style="${item.val}" style="text-align: left; padding: 8px; border-radius: 9px; cursor: pointer; display: flex; flex-direction: column; gap: 7px; border: 1px solid ${isSel ? mainTheme.primary : 'rgba(255,255,255,0.12)'}; background: ${isSel ? 'rgba(59,130,246,0.18)' : 'rgba(255,255,255,0.03)'}; color: ${isSel ? '#ffffff' : '#cbd5e1'}; transition: border-color 140ms ease, background 140ms ease;">
                      <div style="position: relative; width: 100%; height: 68px; border-radius: 6px; overflow: hidden; contain: strict; background: #050a18; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(255,255,255,0.08);">
                        ${item.stage}
                      </div>
                      <div>
                        <div style="font-size: 12px; font-weight: 600; color: ${isSel ? '#ffffff' : '#e2e8f0'};">${item.label}</div>
                        <div style="font-size: 10.5px; color: #94a3b8;">${item.desc}</div>
                      </div>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
            <div class="agy-set-row">
              <div>
                <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Boot Voice Language</div>
                <div style="font-size: 11.5px; color: #94a3b8;">Select Japanese, English, or random Mix for startup voice lines.</div>
              </div>
              <div style="display: flex; align-items: center; gap: 5px;">
                ${[['ja', 'JP'], ['en', 'EN'], ['mix', 'Mix']].map(([val, label]) => `
                  <button type="button" class="agy-boot-lang-btn" data-boot-lang="${val}" style="padding: 4px 10px; border-radius: 6px; font-size: 11.5px; cursor: pointer; border: 1px solid ${st.bootVoiceLang === val ? mainTheme.primary : 'rgba(255,255,255,0.12)'}; background: ${st.bootVoiceLang === val ? 'rgba(59,130,246,0.22)' : 'rgba(255,255,255,0.04)'}; color: ${st.bootVoiceLang === val ? '#ffffff' : '#94a3b8'};">${label}</button>
                `).join('')}
              </div>
            </div>
            <div class="agy-set-row">
              <div>
                <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Boot Background Image</div>
                <div style="font-size: 11.5px; color: #94a3b8;">Upload a custom image displayed during the startup intro.</div>
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <div id="agy-boot-bg-preview" style="width: 52px; height: 30px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.16); background: url('${effBootBg}') center center / cover no-repeat;"></div>
                <label style="padding: 4px 10px; border-radius: 6px; background: rgba(255,255,255,0.07); border: 1px solid ${mainTheme.borderColor}; color: #f1f5f9; font-size: 11.5px; cursor: pointer; white-space: nowrap;">
                  Upload BG
                  <input id="agy-boot-bg-upload" type="file" accept="image/*" style="display: none;" />
                </label>
                <button id="agy-boot-bg-reset" type="button" style="padding: 4px 8px; border-radius: 6px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.12); color: #94a3b8; font-size: 11.5px; cursor: pointer;">Reset</button>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 3: PIXEL COMPANION -->
        <div class="agy-tab-pane" data-agy-pane="mascot" style="display: none;">
          <div class="agy-pane-h1">Pixel Companion</div>
          <div class="agy-pane-sub">1,000 pixel-art companions across 81 folders (75 anime series + 6 collections). Loaded per-folder for zero lag.</div>

          <div class="agy-studio-card">
            <div class="agy-set-row">
              <div>
                <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Enable Pixel Companion</div>
                <div style="font-size: 11.5px; color: #94a3b8;">Show an interactive pixel character on top of the chat composer.</div>
              </div>
              <input id="agy-mascot-enable-sw" class="agy-sw" type="checkbox" ${(st.prismMascot && st.prismMascotType !== 'off') ? 'checked' : ''} />
            </div>
            <div id="agy-mascot-browser-wrap" style="padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.06); transition: opacity 160ms ease; opacity: ${(st.prismMascot && st.prismMascotType !== 'off') ? '1' : '0.45'};">
              <div style="display: flex; gap: 8px; align-items: center; margin-bottom: 10px; flex-wrap: wrap;">
                <button id="agy-mascot-folders-btn" type="button" class="agy-btn-subtle">📁 Folders</button>
                <select id="agy-mascot-folder-select" style="padding: 5px 10px; border-radius: 7px; background: rgba(2,6,23,0.75); border: 1px solid rgba(255,255,255,0.14); color: #f8fafc; font-size: 12px; outline: none; max-width: 240px;"></select>
                <input id="agy-mascot-search" type="text" placeholder="Search character or anime..." style="flex: 1; min-width: 170px; padding: 5px 10px; border-radius: 7px; background: rgba(2,6,23,0.62); border: 1px solid rgba(255,255,255,0.12); color: #f8fafc; font-size: 12px; outline: none;" />
                <span id="agy-mascot-count" style="font-size: 11px; color: #94a3b8; white-space: nowrap;"></span>
              </div>
              <div id="agy-mascot-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 9px;"></div>
            </div>
          </div>
        </div>

        <!-- TAB 4: PRISM EFFECTS -->
        <div class="agy-tab-pane" data-agy-pane="prism" style="display: none;">
          <div class="agy-pane-h1">Prism Effects</div>
          <div class="agy-pane-sub">Lightweight optical UI enhancements powered by the native Rust daemon.</div>
          <div class="agy-studio-card">
            <div class="agy-set-row">
              <div>
                <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Corner Radius Style</div>
                <div style="font-size: 11.5px; color: #94a3b8;">Adjust roundness of bubbles, cards, composer, and code blocks.</div>
              </div>
              <div style="display: flex; align-items: center; gap: 5px;">
                ${['sharp', 'balanced', 'round'].map((c) => `
                  <button type="button" class="agy-prism-corner-btn" data-corner="${c}" style="padding: 4px 10px; border-radius: 6px; font-size: 11.5px; text-transform: capitalize; cursor: pointer; border: 1px solid ${st.prismCornerStyle === c ? mainTheme.primary : 'rgba(255,255,255,0.12)'}; background: ${st.prismCornerStyle === c ? 'rgba(59,130,246,0.22)' : 'rgba(255,255,255,0.04)'}; color: ${st.prismCornerStyle === c ? '#ffffff' : '#94a3b8'};">${c}</button>
                `).join('')}
              </div>
            </div>
            <div class="agy-set-row">
              <div><div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Smooth Caret</div><div style="font-size: 11.5px; color: #94a3b8;">Smooth gliding accent cursor when typing in the prompt box.</div></div>
              <input id="agy-prism-caret-toggle" class="agy-sw" type="checkbox" ${st.prismSmoothCaret ? 'checked' : ''} />
            </div>
            <div class="agy-set-row">
              <div><div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Click Ripple</div><div style="font-size: 11.5px; color: #94a3b8;">Subtle optical ripple feedback on interactive clicks.</div></div>
              <input id="agy-prism-ripple-toggle" class="agy-sw" type="checkbox" ${st.prismClickRipple ? 'checked' : ''} />
            </div>
            <div class="agy-set-row">
              <div><div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Ink Stream</div><div style="font-size: 11.5px; color: #94a3b8;">Soft fade-in motion for incoming AI response paragraphs.</div></div>
              <input id="agy-prism-ink-toggle" class="agy-sw" type="checkbox" ${st.prismInkStream ? 'checked' : ''} />
            </div>
            <div class="agy-set-row">
              <div><div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Code Block Fold</div><div style="font-size: 11.5px; color: #94a3b8;">Add Fold / Expand toggle on long code blocks (18+ lines).</div></div>
              <input id="agy-prism-fold-toggle" class="agy-sw" type="checkbox" ${st.prismCodeFold ? 'checked' : ''} />
            </div>
            <div class="agy-set-row">
              <div><div style="font-size: 13px; font-weight: 500; color: #f8fafc;">512K Context Vial</div><div style="font-size: 11.5px; color: #94a3b8;">Compact live token &amp; Rust daemon RAM indicator in bottom-right.</div></div>
              <input id="agy-prism-vial-toggle" class="agy-sw" type="checkbox" ${st.prismContextVial ? 'checked' : ''} />
            </div>
            <div class="agy-set-row">
              <div><div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Thought Translator (Rust)</div><div style="font-size: 11.5px; color: #94a3b8;">One-click Indonesian translation button (🌐 ID) on Thought blocks.</div></div>
              <input id="agy-prism-tr-toggle" class="agy-sw" type="checkbox" ${st.prismThoughtTranslator ? 'checked' : ''} />
            </div>
          </div>
        </div>

        <!-- TAB 5: VOICE & GREETINGS -->
        <div class="agy-tab-pane" data-agy-pane="voice" style="display: none;">
          <div class="agy-pane-h1">Voice &amp; Greetings</div>
          <div class="agy-pane-sub">Manage random task completion voice clips and custom empty-chat greetings.</div>
          <div class="agy-studio-card">
            <div class="agy-set-row">
              <div><div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Task Completion Voice</div><div style="font-size: 11.5px; color: #94a3b8;">Play a random audio clip whenever the agent finishes a turn.</div></div>
              <input id="agy-task-voice-toggle" class="agy-sw" type="checkbox" ${st.taskVoiceEnabled ? 'checked' : ''} />
            </div>
            <div class="agy-set-row">
              <div><div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Custom Greetings</div><div style="font-size: 11.5px; color: #94a3b8;">Show rotating greeting lines on empty conversation screens.</div></div>
              <input id="agy-greeting-toggle" class="agy-sw" type="checkbox" ${st.tawaGreeting ? 'checked' : ''} />
            </div>
          </div>
          <div id="agy-custom-vg-box" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px;">
            <div id="agy-voice-card-wrap" class="agy-studio-card" style="margin-bottom: 0; gap: 10px; transition: opacity 160ms ease; opacity: ${st.taskVoiceEnabled ? '1' : '0.48'};">
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
                <span style="font-size: 13px; font-weight: 600; color: #f8fafc;">Voice Library</span>
                <div style="display: flex; align-items: center; gap: 6px;">
                  <button id="agy-task-voice-test" type="button" class="agy-btn-subtle" title="Preview random voice">🎲 Test</button>
                  <label class="agy-btn-subtle" style="cursor: pointer;">
                    Add Voice
                    <input id="agy-task-voice-upload" type="file" multiple accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac" style="display: none;" />
                  </label>
                </div>
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-size: 11.5px; color: #94a3b8;">Volume</span>
                <input id="agy-task-voice-vol" type="range" min="0" max="100" value="${st.taskVoiceVol}" style="flex: 1; cursor: pointer; accent-color: ${mainTheme.primary}; height: 4px;" />
                <span id="agy-task-voice-vol-val" style="min-width: 34px; text-align: right; font-size: 11.5px; color: #e2e8f0;">${st.taskVoiceVol}%</span>
              </div>
              <div id="agy-task-voice-list" style="display: flex; flex-direction: column; gap: 5px; max-height: 112px; overflow-y: auto;"></div>
              <div style="font-size: 11px; color: #64748b;">Audio is created only on task completion and disposed immediately (0 MB idle RAM).</div>
            </div>
            <div id="agy-greeting-card-wrap" class="agy-studio-card" style="margin-bottom: 0; gap: 10px; transition: opacity 160ms ease; opacity: ${st.tawaGreeting ? '1' : '0.48'};">
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                <span style="font-size: 13px; font-weight: 600; color: #f8fafc;">Custom Greetings</span>
                <span id="agy-greeting-msg" style="font-size: 11px; color: #93c5fd;"></span>
              </div>
              <textarea id="agy-greeting-lines" rows="4" placeholder="Enter your custom greetings (one per line)..." style="width: 100%; box-sizing: border-box; background: rgba(0,0,0,0.34); color: #f4f4f5; border: 1px solid ${mainTheme.borderColor}; border-radius: 7px; padding: 7px 9px; font-size: 12px; resize: vertical; line-height: 1.45;">${escapeHtml((st.customGreetings || []).join('\n'))}</textarea>
              <div style="display: flex; justify-content: flex-end; gap: 8px;">
                <button id="agy-greeting-reset" type="button" class="agy-btn-subtle">Clear All</button>
                <button id="agy-greeting-save" type="button" style="padding: 4px 12px; border-radius: 7px; background: ${mainTheme.primary}; color: #090d16; font-weight: 600; font-size: 11.5px; border: none; cursor: pointer;">Save Greetings</button>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 6: CHAT & AVATARS -->
        <div class="agy-tab-pane" data-agy-pane="chat" style="display: none;">
          <div class="agy-pane-h1">Chat &amp; Avatars</div>
          <div class="agy-pane-sub">Customize chat layout, user &amp; agent avatars, chat bubble frames, and input box style.</div>
          <div class="agy-sec-label" style="margin-top: 2px;">Chat Layout</div>
          <div class="agy-studio-card">
            <div class="agy-set-row">
              <div>
                <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Chat Width</div>
                <div style="font-size: 11.5px; color: #94a3b8;">Adjust maximum reading width of the conversation column.</div>
              </div>
              <div class="agy-seg">
                ${[['compact', 'Compact'], ['default', 'Default'], ['wide', 'Wide'], ['full', 'Full']].map(([id, label]) => `
                  <button type="button" class="agy-seg-btn agy-chat-width-btn ${st.chatWidth === id ? 'active' : ''}" data-val="${id}">${label}</button>
                `).join('')}
              </div>
            </div>
            <div class="agy-set-row">
              <div>
                <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Chat Text Size</div>
                <div style="font-size: 11.5px; color: #94a3b8;">Scale message body font size (12px – 18px).</div>
              </div>
              <label style="display: flex; align-items: center; gap: 8px; font-size: 11.5px; color: #94a3b8;">
                <input id="agy-chat-font-slider" type="range" min="12" max="18" value="${st.chatFontSize}" style="width: 110px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 4px;" />
                <span id="agy-chat-font-val" style="min-width: 34px; text-align: right; color: #e2e8f0;">${st.chatFontSize}px</span>
              </label>
            </div>
            <div class="agy-set-row">
              <div>
                <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Clean Start Screen</div>
                <div style="font-size: 11.5px; color: #94a3b8;">Hide suggestion chips &amp; starter clutter on empty chats to showcase your backdrop.</div>
              </div>
              <input id="agy-clean-start-toggle" class="agy-sw" type="checkbox" ${st.cleanStart ? 'checked' : ''} />
            </div>
          </div>

          <div class="agy-sec-label">Chat Avatars</div>
          <div class="agy-studio-card" style="margin-bottom: 22px;">
            <div class="agy-set-row">
              <div style="display: flex; align-items: center; gap: 10px;">
                <div id="agy-user-av-preview" style="width: 32px; height: 32px; border-radius: ${st.avatarRadius}%; border: 1.5px solid ${mainTheme.primary}; background: rgba(255,255,255,0.06) ${effUserAv ? `url('${effUserAv}') center/cover no-repeat` : ''}; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #94a3b8; flex-shrink: 0;">${effUserAv ? '' : 'U'}</div>
                <div>
                  <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">User Avatar</div>
                  <div style="font-size: 11.5px; color: #94a3b8;">Badge rendered beside your messages (auto-compressed WebP).</div>
                </div>
              </div>
              <div style="display: flex; align-items: center; gap: 10px;">
                <label class="agy-btn-subtle" style="cursor: pointer;">
                  Upload
                  <input id="agy-user-av-upload" type="file" accept="image/*" style="display: none;" />
                </label>
                <input id="agy-user-av-sw" class="agy-sw" type="checkbox" ${st.userAvatar !== 'none' ? 'checked' : ''} />
              </div>
            </div>
            <div class="agy-set-row">
              <div style="display: flex; align-items: center; gap: 10px;">
                <div id="agy-agent-av-preview" style="width: 32px; height: 32px; border-radius: ${st.avatarRadius}%; border: 1.5px solid ${mainTheme.secondary || mainTheme.primary}; background: rgba(255,255,255,0.06) ${effAgentAv ? `url('${effAgentAv}') center/cover no-repeat` : ''}; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #94a3b8; flex-shrink: 0;">${effAgentAv ? '' : 'AI'}</div>
                <div>
                  <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Agent Avatar</div>
                  <div style="font-size: 11.5px; color: #94a3b8;">Badge rendered beside AI responses (auto-compressed WebP).</div>
                </div>
              </div>
              <div style="display: flex; align-items: center; gap: 10px;">
                <label class="agy-btn-subtle" style="cursor: pointer;">
                  Upload
                  <input id="agy-agent-av-upload" type="file" accept="image/*" style="display: none;" />
                </label>
                <input id="agy-agent-av-sw" class="agy-sw" type="checkbox" ${st.agentAvatar !== 'none' ? 'checked' : ''} />
              </div>
            </div>
            <div class="agy-set-row">
              <div>
                <div style="font-size: 13px; font-weight: 500; color: #f8fafc;">Avatar Size &amp; Shape</div>
                <div style="font-size: 11.5px; color: #94a3b8;">Adjust badge diameter and corner roundness.</div>
              </div>
              <div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap;">
                <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #94a3b8;">
                  Size <input id="agy-av-size" type="range" min="22" max="52" value="${st.avatarSize}" style="width: 82px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 4px;" />
                  <span id="agy-av-size-val" style="min-width: 30px; text-align: right; color: #e2e8f0;">${st.avatarSize}px</span>
                </label>
                <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #94a3b8;">
                  Radius <input id="agy-av-rad" type="range" min="0" max="50" value="${st.avatarRadius}" style="width: 72px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 4px;" />
                  <span id="agy-av-rad-val" style="min-width: 30px; text-align: right; color: #e2e8f0;">${st.avatarRadius}%</span>
                </label>
              </div>
            </div>
          </div>

        <div style="margin-bottom: 28px;">
          <div style="font-size: 15px; font-weight: 600; color: #ffffff; margin-bottom: 4px;">User Chat Bubble</div>
          <div style="font-size: 12.5px; color: #a1a1aa; margin-bottom: 14px;">Mix and match bubble frame & ornament independently from the active wallpaper.</div>
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
            ${THEME_KEYS.map(name => {
              const th = THEMES[name];
              const isSelected = name === st.bubbleName;
              const stickerTop = th.isOrnament ? Math.round((th.stickerTop || 0) * 0.85) : Math.round((th.stickerTop || 0) * 0.74);
              const stickerW = Math.round((th.stickerW || 0) * 0.78);
              const stickerH = th.isOrnament ? Math.round((th.stickerH || 0) * 0.8) : Math.round((th.stickerH || 0) * 0.78);
              return `
                <div class="agy-bubble-card" data-name="${name}" style="position: relative; border-radius: 12px; border: ${isSelected ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)'}; background: ${isSelected ? 'rgba(42, 34, 30, 0.68)' : 'rgba(14, 12, 12, 0.78)'}; padding: 24px 18px 14px 18px; cursor: pointer; display: flex; flex-direction: column; justify-content: space-between; min-height: 112px; transition: border-color 0.15s ease, background-color 0.15s ease;">
                  <div style="display: flex; justify-content: center; align-items: center; width: 100%; margin-top: 6px; margin-bottom: 10px;">
                    <div style="position: relative; width: 192px; height: 46px; padding: 1.2px; border-radius: ${th.isScroll ? '6px' : '12px'}; background: ${th.frameBg}; box-shadow: 0 4px 14px rgba(0,0,0,0.45), 0 0 10px ${th.glow};">
                      <div style="position: relative; width: 100%; height: 100%; background: ${th.bg}; border: ${th.innerBorder || '1px solid ' + th.borderColor}; border-radius: ${th.isScroll ? '4px' : '11px'}; display: flex; align-items: center; padding: 0 16px;">
                        ${th.sticker ? `<div style="position: absolute; top: ${stickerTop}px; right: 8px; width: ${stickerW}px; height: ${stickerH}px; background-image: url('${th.sticker}'); background-size: contain; background-position: ${th.isOrnament ? 'center' : 'bottom center'}; background-repeat: no-repeat; pointer-events: none;"></div>` : ''}
                        <span style="font-size: 13.5px; font-weight: 500; color: ${th.textColor};">Hello ✨</span>
                      </div>
                    </div>
                  </div>
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-size: 13.5px; font-weight: 500; color: #e4e4e7;">${name}</span>
                    <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div style="margin-bottom: 28px;">
          <div style="font-size: 15px; font-weight: 600; color: #ffffff; margin-bottom: 4px;">Composer Style</div>
          <div style="font-size: 12.5px; color: #a1a1aa; margin-bottom: 14px;">Customize the chat input frame without affecting keyboard shortcuts or attachments.</div>
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
            ${Object.entries(INPUT_STYLES).map(([key, item]) => {
              const isSelected = key === st.inputStyle;
              const activeBubbleTh = THEMES[st.bubbleName] || mainTheme;
              const previewStickerStyle = activeBubbleTh.isOrnament
                ? 'top: -12px; right: 10px; width: 72px; height: 22px; background-position: center;'
                : 'top: -22px; right: 10px; width: 32px; height: 28px; background-position: bottom center;';
              const previewInnerBg = key === 'glass'
                ? (activeBubbleTh.inputGlassBg || 'rgba(20, 15, 13, 0.45)')
                : (activeBubbleTh.inputCardBg || 'rgba(26, 18, 15, 0.92)');
              return `
                <div class="agy-input-card" data-style="${key}" style="border-radius: 12px; border: ${isSelected ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)'}; background: ${isSelected ? 'rgba(42, 34, 30, 0.68)' : 'rgba(14, 12, 12, 0.78)'}; padding: 16px 18px; cursor: pointer; display: flex; flex-direction: column; gap: 12px; transition: border-color 0.15s ease, background-color 0.15s ease;">
                  <div class="agy-input-preview-outer" style="position: relative; margin-top: 8px; padding: 1.5px; border-radius: 10px; background: ${key === 'double_gold' ? 'linear-gradient(135deg, #f59e0b, #fbbf24)' : activeBubbleTh.frameBg};">
                    <div class="agy-input-preview-sticker" style="position: absolute; ${previewStickerStyle} background-image: url('${activeBubbleTh.sticker || ''}'); background-size: contain; background-repeat: no-repeat; display: ${key !== 'minimal' && activeBubbleTh.sticker ? 'block' : 'none'}; pointer-events: none;"></div>
                    <div class="agy-input-preview-inner" style="background: ${previewInnerBg}; border-radius: 9px; padding: 8px 12px; font-size: 12px; color: #a1a1aa; display: flex; justify-content: space-between; align-items: center;">
                      <span>Ask anything, @ to mention...</span>
                      <span class="agy-input-preview-turbo" style="color: ${activeBubbleTh.primary}; font-size: 11px;">Send →</span>
                    </div>
                  </div>
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                      <div style="font-size: 13.5px; font-weight: 500; color: #e4e4e7;">${item.label}</div>
                      <div style="font-size: 11.5px; color: #a1a1aa;">${item.desc}</div>
                    </div>
                    <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
        </div>
        </div>
      </div>
    `;

    // Wire native Settings-style left sidebar tab navigation & master switch
    const masterSwitch = container.querySelector('#agy-studio-master-switch');
    if (masterSwitch) {
      masterSwitch.addEventListener('change', (e) => {
        applyTheme({ themeEnabled: Boolean(e.target.checked) });
      });
    }
    const navItems = container.querySelectorAll('.agy-nav-item');
    const tabPanes = container.querySelectorAll('.agy-tab-pane');
    navItems.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.agyNav || 'appearance';
        navItems.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanes.forEach((p) => {
          p.style.display = p.dataset.agyPane === target ? 'block' : 'none';
        });
        const scroller = container.querySelector('#agy-theme-scroll-container');
        if (scroller) scroller.scrollTop = 0;
      });
    });

    function updateInputPreviews(bName) {
      const activeTh = THEMES[bName] || THEMES[DEFAULT_THEME_KEY];
      container.querySelectorAll('.agy-input-card').forEach(card => {
        const key = card.dataset.style;
        const outer = card.querySelector('.agy-input-preview-outer');
        if (outer) {
          outer.style.background = key === 'double_gold'
            ? 'linear-gradient(135deg, #f59e0b, #fbbf24)'
            : activeTh.frameBg;
        }
        const inner = card.querySelector('.agy-input-preview-inner');
        if (inner) {
          inner.style.background = key === 'glass'
            ? (activeTh.inputGlassBg || 'rgba(20, 15, 13, 0.45)')
            : (activeTh.inputCardBg || 'rgba(26, 18, 15, 0.92)');
        }
        const sticker = card.querySelector('.agy-input-preview-sticker');
        if (sticker) {
          if (key !== 'minimal' && activeTh.sticker) {
            sticker.style.display = 'block';
            sticker.style.backgroundImage = `url('${activeTh.sticker}')`;
            if (activeTh.isOrnament) {
              sticker.style.top = '-12px';
              sticker.style.width = '72px';
              sticker.style.height = '22px';
              sticker.style.backgroundPosition = 'center';
            } else {
              sticker.style.top = '-22px';
              sticker.style.width = '32px';
              sticker.style.height = '28px';
              sticker.style.backgroundPosition = 'bottom center';
            }
          } else {
            sticker.style.display = 'none';
          }
        }
        const turbo = card.querySelector('.agy-input-preview-turbo');
        if (turbo) {
          turbo.style.color = activeTh.primary;
        }
      });
    }

    const bannerTurnOn = container.querySelector('#agy-banner-turn-on');
    if (bannerTurnOn) {
      bannerTurnOn.addEventListener('click', () => {
        applyTheme({ themeEnabled: true });
      });
    }

    const slider = container.querySelector('#agy-dim-slider');
    const valLabel = container.querySelector('#agy-dim-val');
    slider.addEventListener('input', (e) => {
      const v = parseInt(e.target.value, 10);
      valLabel.textContent = v + '%';
      applyTheme({ dimming: v }, { debounceSave: true });
    });

    const wpToggle = container.querySelector('#agy-wp-toggle');
    wpToggle.addEventListener('change', (e) => {
      applyTheme({ wpEnabled: e.target.checked });
    });

    const modeImgBtn = container.querySelector('#agy-mode-image');
    const modeVidBtn = container.querySelector('#agy-mode-video');
    const modeAsciiBtn = container.querySelector('#agy-mode-ascii');
    const asciiSettingsCard = container.querySelector('#agy-ascii-settings-card');
    const uploadStatus = container.querySelector('#agy-upload-status');
    function syncModeButtons(activeMode) {
      if (modeImgBtn) {
        modeImgBtn.style.background = activeMode === 'image' ? 'rgba(255,255,255,0.18)' : 'transparent';
        modeImgBtn.style.color = activeMode === 'image' ? '#ffffff' : '#a1a1aa';
        modeImgBtn.style.fontWeight = activeMode === 'image' ? '600' : '400';
      }
      if (modeVidBtn) {
        modeVidBtn.style.background = activeMode === 'video' ? 'rgba(255,255,255,0.18)' : 'transparent';
        modeVidBtn.style.color = activeMode === 'video' ? '#ffffff' : '#a1a1aa';
        modeVidBtn.style.fontWeight = activeMode === 'video' ? '600' : '400';
      }
      if (modeAsciiBtn) {
        modeAsciiBtn.style.background = activeMode === 'ascii' ? 'rgba(255,255,255,0.18)' : 'transparent';
        modeAsciiBtn.style.color = activeMode === 'ascii' ? '#ffffff' : '#a1a1aa';
        modeAsciiBtn.style.fontWeight = activeMode === 'ascii' ? '600' : '400';
      }
      if (asciiSettingsCard) {
        asciiSettingsCard.style.display = activeMode === 'ascii' ? 'block' : 'none';
      }
    }
    if (modeImgBtn) {
      modeImgBtn.addEventListener('click', () => {
        applyTheme({ wpMode: 'image', wpEnabled: true });
        syncModeButtons('image');
        if (wpToggle) wpToggle.checked = true;
        if (uploadStatus) uploadStatus.textContent = '';
        renderPresetsSection();
      });
    }
    if (modeVidBtn) {
      modeVidBtn.addEventListener('click', () => {
        const curSt = getState();
        const curTh = THEMES[curSt.themeName] || {};
        const hasVid = Boolean(curSt.customVideo || curTh.wallpaperVideo);
        applyTheme({ wpMode: 'video', wpEnabled: true });
        syncModeButtons('video');
        if (wpToggle) wpToggle.checked = true;
        if (uploadStatus) {
          uploadStatus.textContent = hasVid ? '' : 'Select a live video preset or a saved video below';
        }
        renderPresetsSection();
      });
    }
    if (modeAsciiBtn) {
      modeAsciiBtn.addEventListener('click', () => {
        applyTheme({ wpMode: 'ascii', wpEnabled: true });
        syncModeButtons('ascii');
        if (wpToggle) wpToggle.checked = true;
        if (uploadStatus) uploadStatus.textContent = '';
        renderPresetsSection();
      });
    }

    // Wire ASCII backdrop controls
    const asciiSourceSel = container.querySelector('#agy-ascii-source');
    const asciiMotionSw = container.querySelector('#agy-ascii-motion-sw');
    const asciiIntSlider = container.querySelector('#agy-ascii-intensity');
    const asciiIntVal = container.querySelector('#agy-ascii-intensity-val');
    function syncSegmentedBtns(selector, activeVal) {
      container.querySelectorAll(selector).forEach((b) => {
        b.classList.toggle('active', b.dataset.val === activeVal);
      });
    }
    if (asciiSourceSel) {
      asciiSourceSel.addEventListener('change', (e) => {
        applyTheme({ asciiSource: String(e.target.value || 'media'), wpMode: 'ascii', wpEnabled: true });
      });
    }
    if (asciiMotionSw) {
      asciiMotionSw.addEventListener('change', (e) => {
        applyTheme({ asciiPaused: !e.target.checked });
      });
    }
    container.querySelectorAll('.agy-ascii-glyph-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.val || 'ascii';
        applyTheme({ asciiGlyph: val });
        syncSegmentedBtns('.agy-ascii-glyph-btn', val);
      });
    });
    container.querySelectorAll('.agy-ascii-density-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.val || 'normal';
        applyTheme({ asciiDensity: val });
        syncSegmentedBtns('.agy-ascii-density-btn', val);
      });
    });
    container.querySelectorAll('.agy-ascii-color-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.val || 'original';
        applyTheme({ asciiColor: val });
        syncSegmentedBtns('.agy-ascii-color-btn', val);
      });
    });
    if (asciiIntSlider) {
      asciiIntSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (asciiIntVal) asciiIntVal.textContent = v + '%';
        applyTheme({ asciiIntensity: v }, { debounceSave: true });
      });
    }

    // Wire Chat Layout Tweaks
    const chatFontSlider = container.querySelector('#agy-chat-font-slider');
    const chatFontVal = container.querySelector('#agy-chat-font-val');
    const cleanStartToggle = container.querySelector('#agy-clean-start-toggle');
    container.querySelectorAll('.agy-chat-width-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.val || 'default';
        applyTheme({ chatWidth: val });
        syncSegmentedBtns('.agy-chat-width-btn', val);
      });
    });
    if (chatFontSlider) {
      chatFontSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (chatFontVal) chatFontVal.textContent = v + 'px';
        applyTheme({ chatFontSize: v }, { debounceSave: true });
      });
    }
    if (cleanStartToggle) {
      cleanStartToggle.addEventListener('change', (e) => {
        applyTheme({ cleanStart: Boolean(e.target.checked) });
      });
    }

    const bootToggle = container.querySelector('#agy-boot-toggle');
    if (bootToggle) {
      bootToggle.addEventListener('change', (e) => {
        applyTheme({ bootIntro: e.target.checked });
      });
    }
    const sketchToggle = container.querySelector('#agy-sketch-toggle');
    if (sketchToggle) {
      sketchToggle.addEventListener('change', (e) => {
        applyTheme({ sketchReveal: e.target.checked });
      });
    }
    const greetingToggle = container.querySelector('#agy-greeting-toggle');
    const greetingCardWrap = container.querySelector('#agy-greeting-card-wrap');
    if (greetingToggle) {
      greetingToggle.addEventListener('change', (e) => {
        const on = Boolean(e.target.checked);
        if (greetingCardWrap) greetingCardWrap.style.opacity = on ? '1' : '0.48';
        applyTheme({ tawaGreeting: on });
      });
    }
    function closeHostModalsForPreview() {
      const bd = document.getElementById('agy-custom-theme-modal-backdrop');
      if (bd) bd.style.display = 'none';
      const settingsBox = document.querySelector('.settings-modal-container');
      if (settingsBox) {
        const sr = settingsBox.getBoundingClientRect();
        const closeBtn = Array.from(settingsBox.querySelectorAll('button')).find((b) => {
          const r = b.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && (r.top - sr.top) < 64 && (sr.right - r.right) < 64;
        });
        if (closeBtn) {
          closeBtn.click();
        } else {
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true, cancelable: true }));
        }
      }
    }
    const replayBootBtn = container.querySelector('#agy-replay-boot-btn');
    if (replayBootBtn) {
      replayBootBtn.addEventListener('click', () => {
        closeHostModalsForPreview();
        mountBootSequence(true);
      });
    }
    const replayRevealBtn = container.querySelector('#agy-replay-reveal-btn');
    if (replayRevealBtn) {
      replayRevealBtn.addEventListener('click', () => {
        closeHostModalsForPreview();
        setTimeout(() => triggerSketchBloomReveal(false), 120);
      });
    }

    function compressWallpaperImageFile(file, maxDim = 2560) {
      if (!file || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
        return Promise.resolve(file);
      }
      const lowerName = String(file.name || '').toLowerCase();
      const lowerType = String(file.type || '').toLowerCase();
      if (lowerType === 'image/gif' || lowerType === 'image/svg+xml' || /\.(gif|svg)$/i.test(lowerName)) {
        return Promise.resolve(file);
      }
      return new Promise((resolve) => {
        const objUrl = URL.createObjectURL(file);
        const img = new Image();
        const cleanup = () => { try { URL.revokeObjectURL(objUrl); } catch (e) {} };
        img.onload = () => {
          try {
            const natW = img.naturalWidth || 0;
            const natH = img.naturalHeight || 0;
            const longest = Math.max(natW, natH);
            if (!longest || (longest <= maxDim && file.size <= 1.5 * 1024 * 1024)) {
              cleanup();
              resolve(file);
              return;
            }
            const scale = longest > maxDim ? (maxDim / longest) : 1;
            const targetW = Math.max(1, Math.round(natW * scale));
            const targetH = Math.max(1, Math.round(natH * scale));
            const canvas = document.createElement('canvas');
            canvas.width = targetW;
            canvas.height = targetH;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              cleanup();
              resolve(file);
              return;
            }
            ctx.drawImage(img, 0, 0, targetW, targetH);
            cleanup();
            if (typeof canvas.toBlob === 'function') {
              canvas.toBlob((blob) => {
                canvas.width = 0;
                canvas.height = 0;
                if (blob && blob.size > 0 && (longest > maxDim || blob.size < file.size)) {
                  const base = String(file.name || 'wallpaper').replace(/\.[^.]+$/, '');
                  resolve(new File([blob], `${base}.webp`, { type: 'image/webp' }));
                } else {
                  resolve(file);
                }
              }, 'image/webp', 0.88);
            } else {
              canvas.width = 0;
              canvas.height = 0;
              resolve(file);
            }
          } catch (e) {
            cleanup();
            resolve(file);
          }
        };
        img.onerror = () => {
          cleanup();
          resolve(file);
        };
        img.src = objUrl;
      });
    }

    async function uploadMediaToServer(file, fallbackName) {
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      if (!base) return null;
      try {
        const resp = await fetch(`${base}/upload?name=${encodeURIComponent(file.name || fallbackName)}`, {
          method: 'POST',
          headers: { 'Content-Type': file.type || 'application/octet-stream' },
          body: file
        });
        if (resp.ok) {
          const info = await resp.json();
          if (info && info.url) return info;
        }
      } catch (err) {}
      return null;
    }

    function triggerRevealOnReady(kind) {
      if (!getState().sketchReveal) return;
      if (kind === 'video') {
        const vidEl = document.getElementById('agy-live-bg-video');
        if (vidEl) {
          const onReady = () => triggerSketchBloomReveal(false);
          if (vidEl.readyState >= 2) onReady();
          else vidEl.addEventListener('loadeddata', onReady, { once: true });
        }
      } else {
        const imgEl = document.getElementById('agy-live-bg-img');
        if (imgEl) {
          const onReady = () => triggerSketchBloomReveal(false);
          if (imgEl.complete) onReady();
          else imgEl.addEventListener('load', onReady, { once: true });
        }
      }
    }

    const wpUpload = container.querySelector('#agy-wp-upload');
    wpUpload.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const isVideo = (file.type && file.type.startsWith('video/')) || /\.(mp4|webm|mov|m4v)$/i.test(file.name || '');
      const kind = isVideo ? 'video' : 'image';
      if (uploadStatus) uploadStatus.textContent = isVideo ? 'Uploading video...' : 'Optimizing & uploading image...';

      const preparedFile = isVideo ? file : await compressWallpaperImageFile(file, 2560);
      const uploaded = await uploadMediaToServer(preparedFile, isVideo ? 'custom.mp4' : 'custom.webp');
      let mediaUrl = uploaded && uploaded.url ? uploaded.url : '';
      const displayName = (uploaded && uploaded.name) || preparedFile.name || (isVideo ? 'Custom Video' : 'Custom Image');

      if (!mediaUrl) {
        if (isVideo) {
          mediaUrl = URL.createObjectURL(preparedFile);
        } else {
          mediaUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => resolve('');
            reader.readAsDataURL(preparedFile);
          });
        }
      }

      wpUpload.value = '';
      if (!mediaUrl) {
        if (uploadStatus) uploadStatus.textContent = 'Could not read the selected file!';
        return;
      }

      const nextList = upsertSavedMedia(kind, {
        url: mediaUrl,
        name: displayName,
        addedAt: Date.now()
      });

      if (isVideo) {
        applyTheme({ wpMode: 'video', customVideo: mediaUrl, savedVideos: nextList, wpEnabled: true });
        syncModeButtons('video');
        if (uploadStatus) uploadStatus.textContent = uploaded && uploaded.duplicate ? 'Selected existing saved video!' : 'Saved & updated video wallpaper!';
      } else {
        applyTheme({ wpMode: 'image', customWp: mediaUrl, savedImages: nextList, wpEnabled: true });
        syncModeButtons('image');
        if (uploadStatus) uploadStatus.textContent = uploaded && uploaded.duplicate ? 'Selected existing saved image!' : 'Saved & updated image wallpaper!';
      }
      if (wpToggle) wpToggle.checked = true;
      renderPresetsSection();
      triggerRevealOnReady(kind);
    });

    const userAvUpload = container.querySelector('#agy-user-av-upload');
    const userAvPreview = container.querySelector('#agy-user-av-preview');
    const userAvSw = container.querySelector('#agy-user-av-sw');
    const agentAvUpload = container.querySelector('#agy-agent-av-upload');
    const agentAvPreview = container.querySelector('#agy-agent-av-preview');
    const agentAvSw = container.querySelector('#agy-agent-av-sw');

    function syncAvPreview(el, url, fallbackText) {
      if (!el) return;
      if (url) {
        el.style.backgroundImage = `url("${url}")`;
        el.style.backgroundSize = 'cover';
        el.style.backgroundPosition = 'center';
        el.textContent = '';
      } else {
        el.style.backgroundImage = 'none';
        el.textContent = fallbackText;
      }
    }

    if (userAvUpload) {
      userAvUpload.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        compressAvatarFile(file, (dataUrl) => {
          applyTheme({ userAvatar: dataUrl });
          syncAvPreview(userAvPreview, dataUrl, 'U');
          if (userAvSw) userAvSw.checked = true;
        });
      });
    }
    if (userAvSw) {
      userAvSw.addEventListener('change', (e) => {
        const on = Boolean(e.target.checked);
        const curTh = THEMES[getState().themeName] || mainTheme;
        if (on) {
          applyTheme({ userAvatar: '' });
          syncAvPreview(userAvPreview, resolveMediaUrl(curTh.userAvatar || ''), 'U');
        } else {
          applyTheme({ userAvatar: 'none' });
          syncAvPreview(userAvPreview, '', 'U');
        }
      });
    }
    if (agentAvUpload) {
      agentAvUpload.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        compressAvatarFile(file, (dataUrl) => {
          applyTheme({ agentAvatar: dataUrl });
          syncAvPreview(agentAvPreview, dataUrl, 'AI');
          if (agentAvSw) agentAvSw.checked = true;
        });
      });
    }
    if (agentAvSw) {
      agentAvSw.addEventListener('change', (e) => {
        const on = Boolean(e.target.checked);
        const curTh = THEMES[getState().themeName] || mainTheme;
        if (on) {
          applyTheme({ agentAvatar: '' });
          syncAvPreview(agentAvPreview, resolveMediaUrl(curTh.agentAvatar || ''), 'AI');
        } else {
          applyTheme({ agentAvatar: 'none' });
          syncAvPreview(agentAvPreview, '', 'AI');
        }
      });
    }

    const blurSlider = container.querySelector('#agy-blur-slider');
    const blurLabel = container.querySelector('#agy-blur-val');
    if (blurSlider) {
      blurSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (blurLabel) blurLabel.textContent = v + 'px';
        applyTheme({ glassBlur: v }, { debounceSave: true });
      });
    }

    const avSizeSlider = container.querySelector('#agy-av-size');
    const avSizeVal = container.querySelector('#agy-av-size-val');
    if (avSizeSlider) {
      avSizeSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (avSizeVal) avSizeVal.textContent = v + 'px';
        applyTheme({ avatarSize: v }, { debounceSave: true });
      });
    }

    const avRadSlider = container.querySelector('#agy-av-rad');
    const avRadVal = container.querySelector('#agy-av-rad-val');
    if (avRadSlider) {
      avRadSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (avRadVal) avRadVal.textContent = v + '%';
        if (userAvPreview) userAvPreview.style.borderRadius = v + '%';
        if (agentAvPreview) agentAvPreview.style.borderRadius = v + '%';
        applyTheme({ avatarRadius: v }, { debounceSave: true });
      });
    }

    const exportBtn = container.querySelector('#agy-export-btn');
    const importToggle = container.querySelector('#agy-import-toggle');
    const importBox = container.querySelector('#agy-import-box');
    const importText = container.querySelector('#agy-import-text');
    const importApply = container.querySelector('#agy-import-apply');
    const importMsg = container.querySelector('#agy-import-msg');

    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const json = JSON.stringify(getState(), null, 2);
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(json).then(() => {
            exportBtn.textContent = 'Copied ✓';
            setTimeout(() => { exportBtn.textContent = 'Export JSON'; }, 1500);
          }).catch(() => {
            if (importBox && importText) {
              importBox.style.display = 'flex';
              importText.value = json;
              importText.select();
            }
          });
        } else if (importBox && importText) {
          importBox.style.display = 'flex';
          importText.value = json;
          importText.select();
        }
      });
    }
    if (importToggle && importBox) {
      importToggle.addEventListener('click', () => {
        importBox.style.display = importBox.style.display === 'none' ? 'flex' : 'none';
        if (importMsg) importMsg.textContent = '';
      });
    }
    if (importApply && importText) {
      importApply.addEventListener('click', () => {
        try {
          const parsed = JSON.parse(importText.value.trim());
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            throw new Error('Config must be a JSON object');
          }
          const allowed = {};
          const keys = ['themeEnabled', 'themeName', 'bubbleName', 'inputStyle', 'dimming', 'wpEnabled', 'wpMode', 'customWp', 'customVideo', 'savedImages', 'savedVideos', 'taskVoices', 'taskVoiceEnabled', 'taskVoiceVol', 'customGreetings', 'userAvatar', 'agentAvatar', 'glassBlur', 'avatarSize', 'avatarRadius', 'bootIntro', 'sketchReveal', 'tawaGreeting', 'prismSmoothCaret', 'prismClickRipple', 'prismInkStream', 'prismCodeFold', 'prismMascot', 'prismMascotType', 'prismContextVial', 'prismThoughtTranslator', 'prismCornerStyle', 'bootStyle', 'bootVoiceLang', 'customBootBg', 'asciiSource', 'asciiGlyph', 'asciiDensity', 'asciiColor', 'asciiIntensity', 'asciiPaused', 'chatWidth', 'chatFontSize', 'cleanStart'];
          keys.forEach((k) => {
            if (parsed[k] !== undefined) allowed[k] = parsed[k];
          });
          applyTheme(allowed);
          renderThemePanels(container);
        } catch (err) {
          if (importMsg) importMsg.textContent = 'Invalid JSON: ' + err.message;
        }
      });
    }

    const checkUpdateBtn = container.querySelector('#agy-check-update-btn');
    const versionLabel = container.querySelector('#agy-version-label');
    const updateBanner = container.querySelector('#agy-studio-update-banner');
    const updateText = container.querySelector('#agy-studio-update-text');
    const applyUpdateBtn = container.querySelector('#agy-apply-update-btn');
    const updateBaseUrl = (typeof window !== 'undefined' && window.__AGY_MEDIA_BASE_URL__)
      ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '')
      : 'http://127.0.0.1:47821';

    const runUpdateCheck = (forceCheck) => {
      if (checkUpdateBtn && forceCheck) {
        checkUpdateBtn.disabled = true;
        checkUpdateBtn.textContent = 'Checking...';
      }
      fetch(`${updateBaseUrl}/update/check${forceCheck ? '?force=1' : ''}`)
        .then((r) => r.json())
        .then((data) => {
          if (versionLabel && data.currentVersion) {
            versionLabel.textContent = `v${data.currentVersion}`;
          }
          if (data.ok && data.updateAvailable) {
            if (updateBanner) updateBanner.style.display = 'flex';
            if (updateText) {
              updateText.textContent = `Update available: v${data.latestVersion} (current v${data.currentVersion}) — your config & media are preserved.`;
            }
            if (applyUpdateBtn) {
              applyUpdateBtn.style.display = 'inline-block';
              applyUpdateBtn.disabled = false;
              applyUpdateBtn.textContent = 'Update Now';
            }
            if (checkUpdateBtn) {
              checkUpdateBtn.textContent = `v${data.latestVersion} ready`;
              checkUpdateBtn.style.borderColor = mainTheme.primary;
              checkUpdateBtn.style.color = '#ffffff';
            }
          } else if (forceCheck) {
            if (checkUpdateBtn) {
              checkUpdateBtn.textContent = data.ok ? 'Up to date ✓' : 'Check failed';
              setTimeout(() => {
                if (checkUpdateBtn) checkUpdateBtn.textContent = 'Check Updates';
              }, 2400);
            }
          }
        })
        .catch(() => {
          if (forceCheck && checkUpdateBtn) {
            checkUpdateBtn.textContent = 'Offline';
            setTimeout(() => {
              if (checkUpdateBtn) checkUpdateBtn.textContent = 'Check Updates';
            }, 2200);
          }
        })
        .finally(() => {
          if (checkUpdateBtn) checkUpdateBtn.disabled = false;
        });
    };

    if (checkUpdateBtn) {
      checkUpdateBtn.addEventListener('click', () => runUpdateCheck(true));
    }
    if (applyUpdateBtn) {
      applyUpdateBtn.addEventListener('click', () => {
        applyUpdateBtn.disabled = true;
        applyUpdateBtn.textContent = 'Updating...';
        if (updateText) updateText.textContent = 'Pulling latest version from GitHub and rebuilding payload...';
        fetch(`${updateBaseUrl}/update/apply`, { method: 'POST' })
          .then((r) => r.json())
          .then((res) => {
            if (res.ok) {
              if (updateText) updateText.textContent = res.message || 'Updated & hot-reloaded!';
              applyUpdateBtn.style.display = 'none';
              if (versionLabel && res.currentVersion) versionLabel.textContent = `v${res.currentVersion}`;
              if (checkUpdateBtn) checkUpdateBtn.textContent = 'Up to date ✓';
            } else {
              if (updateText) updateText.textContent = `Update error: ${res.error || 'Unknown error'}`;
              applyUpdateBtn.disabled = false;
              applyUpdateBtn.textContent = 'Retry';
            }
          })
          .catch((err) => {
            if (updateText) updateText.textContent = `Update failed: ${err.message}`;
            applyUpdateBtn.disabled = false;
            applyUpdateBtn.textContent = 'Retry';
          });
      });
    }
    runUpdateCheck(false);

    const resetBtn = container.querySelector('#agy-reset-btn');
    resetBtn.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_ENABLED);
      localStorage.removeItem(STORAGE_CUSTOM_WP);
      localStorage.removeItem(STORAGE_CUSTOM_VIDEO);
      localStorage.removeItem(STORAGE_WP_MODE);
      localStorage.removeItem(STORAGE_USER_AVATAR);
      localStorage.removeItem(STORAGE_AGENT_AVATAR);
      localStorage.removeItem(STORAGE_GLASS_BLUR);
      localStorage.removeItem(STORAGE_AVATAR_SIZE);
      localStorage.removeItem(STORAGE_AVATAR_RADIUS);
      localStorage.removeItem(STORAGE_THEME);
      localStorage.removeItem(STORAGE_BUBBLE);
      localStorage.removeItem(STORAGE_INPUT);
      localStorage.removeItem(STORAGE_DIMMING);
      localStorage.removeItem(STORAGE_WP_ENABLED);
      localStorage.removeItem(STORAGE_BOOT_INTRO);
      localStorage.removeItem(STORAGE_SKETCH_REVEAL);
      localStorage.removeItem(STORAGE_TAWA_GREETING);
      localStorage.removeItem(STORAGE_TASK_VOICE_ENABLED);
      localStorage.removeItem(STORAGE_TASK_VOICE_VOL);
      localStorage.removeItem(STORAGE_CUSTOM_GREETINGS);
      localStorage.removeItem(STORAGE_PRISM_CARET);
      localStorage.removeItem(STORAGE_PRISM_RIPPLE);
      localStorage.removeItem(STORAGE_PRISM_INK);
      localStorage.removeItem(STORAGE_PRISM_CODE_FOLD);
      localStorage.removeItem(STORAGE_PRISM_MASCOT);
      localStorage.removeItem(STORAGE_PRISM_MASCOT_TYPE);
      localStorage.removeItem(STORAGE_PRISM_VIAL);
      localStorage.removeItem(STORAGE_PRISM_TRANSLATE);
      localStorage.removeItem(STORAGE_PRISM_CORNER);
      localStorage.removeItem(STORAGE_BOOT_STYLE);
      localStorage.removeItem(STORAGE_BOOT_VOICE_LANG);
      localStorage.removeItem(STORAGE_CUSTOM_BOOT_BG);
      if (STORAGE_ASCII_SOURCE) localStorage.removeItem(STORAGE_ASCII_SOURCE);
      if (STORAGE_ASCII_GLYPH) localStorage.removeItem(STORAGE_ASCII_GLYPH);
      if (STORAGE_ASCII_DENSITY) localStorage.removeItem(STORAGE_ASCII_DENSITY);
      if (STORAGE_ASCII_COLOR) localStorage.removeItem(STORAGE_ASCII_COLOR);
      if (STORAGE_ASCII_INTENSITY) localStorage.removeItem(STORAGE_ASCII_INTENSITY);
      if (STORAGE_ASCII_PAUSED) localStorage.removeItem(STORAGE_ASCII_PAUSED);
      if (STORAGE_CHAT_WIDTH) localStorage.removeItem(STORAGE_CHAT_WIDTH);
      if (STORAGE_CHAT_FONT_SIZE) localStorage.removeItem(STORAGE_CHAT_FONT_SIZE);
      if (STORAGE_CLEAN_START) localStorage.removeItem(STORAGE_CLEAN_START);
      const defTh = THEMES[DEFAULT_THEME_KEY] || {};
      const defMode = defTh.wallpaperVideo ? 'video' : 'image';
      applyTheme({
        themeEnabled: true,
        themeName: DEFAULT_THEME_KEY,
        bubbleName: DEFAULT_THEME_KEY,
        inputStyle: 'sync',
        dimming: 69,
        wpEnabled: true,
        wpMode: defMode,
        customWp: '',
        customVideo: '',
        taskVoiceEnabled: true,
        taskVoiceVol: 85,
        customGreetings: [],
        userAvatar: '',
        agentAvatar: '',
        glassBlur: 3,
        avatarSize: 32,
        avatarRadius: 50,
        bootIntro: true,
        sketchReveal: true,
        tawaGreeting: true,
        prismSmoothCaret: true,
        prismClickRipple: true,
        prismInkStream: true,
        prismCodeFold: true,
        prismMascot: true,
        prismMascotType: 'pack_bocchi-the-rock__ryo-yamada',
        prismContextVial: true,
        prismThoughtTranslator: true,
        prismCornerStyle: 'balanced',
        bootStyle: 'chill',
        bootVoiceLang: 'ja',
        customBootBg: '',
        asciiSource: 'media',
        asciiGlyph: 'ascii',
        asciiDensity: 'normal',
        asciiColor: 'original',
        asciiIntensity: 85,
        asciiPaused: false,
        chatWidth: 'default',
        chatFontSize: 14,
        cleanStart: false
      });
      syncModeButtons(defMode);
      if (asciiSourceSel) asciiSourceSel.value = 'media';
      if (asciiMotionSw) asciiMotionSw.checked = true;
      if (asciiIntSlider) asciiIntSlider.value = 85;
      if (asciiIntVal) asciiIntVal.textContent = '85%';
      syncSegmentedBtns('.agy-ascii-glyph-btn', 'ascii');
      syncSegmentedBtns('.agy-ascii-density-btn', 'normal');
      syncSegmentedBtns('.agy-ascii-color-btn', 'original');
      syncSegmentedBtns('.agy-chat-width-btn', 'default');
      if (chatFontSlider) chatFontSlider.value = 14;
      if (chatFontVal) chatFontVal.textContent = '14px';
      if (cleanStartToggle) cleanStartToggle.checked = false;
      if (userAvSw) userAvSw.checked = true;
      if (agentAvSw) agentAvSw.checked = true;
      if (mascotEnableSw) mascotEnableSw.checked = true;
      if (mascotBrowserWrap) mascotBrowserWrap.style.opacity = '1';
      if (bootToggle) bootToggle.checked = true;
      if (sketchToggle) sketchToggle.checked = true;
      if (greetingToggle) greetingToggle.checked = true;
      if (taskVoiceToggle) taskVoiceToggle.checked = true;
      if (taskVoiceVolSlider) taskVoiceVolSlider.value = 85;
      if (taskVoiceVolVal) taskVoiceVolVal.textContent = '85%';
      if (greetingLinesEl) greetingLinesEl.value = '';
      renderTaskVoiceList();
      window.__AGY_GREETING_NEED_FRESH__ = true;
      syncEmptyGreeting();
      if (uploadStatus) uploadStatus.textContent = '';
      syncAvPreview(userAvPreview, defTh.userAvatar || '', 'U');
      syncAvPreview(agentAvPreview, defTh.agentAvatar || '', 'AI');
      if (userAvPreview) userAvPreview.style.borderRadius = '50%';
      if (agentAvPreview) agentAvPreview.style.borderRadius = '50%';
      if (slider) slider.value = 69;
      if (valLabel) valLabel.textContent = '69%';
      if (blurSlider) blurSlider.value = 3;
      if (blurLabel) blurLabel.textContent = '3px';
      if (avSizeSlider) avSizeSlider.value = 32;
      if (avSizeVal) avSizeVal.textContent = '32px';
      if (avRadSlider) avRadSlider.value = 50;
      if (avRadVal) avRadVal.textContent = '50%';
      if (wpToggle) wpToggle.checked = true;

      renderPresetsSection();
      container.querySelectorAll('.agy-bubble-card').forEach(b => {
        const isSel = b.dataset.name === DEFAULT_THEME_KEY;
        b.style.border = isSel ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)';
        b.style.background = isSel ? 'rgba(42, 34, 30, 0.68)' : 'rgba(14, 12, 12, 0.78)';
        const slot = b.querySelector('.agy-card-check-slot');
        if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
      });
      container.querySelectorAll('.agy-input-card').forEach(c => {
        const isSel = c.dataset.style === 'sync';
        c.style.border = isSel ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)';
        c.style.background = isSel ? 'rgba(42, 34, 30, 0.68)' : 'rgba(14, 12, 12, 0.78)';
        const slot = c.querySelector('.agy-card-check-slot');
        if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
      });
      updateInputPreviews(DEFAULT_THEME_KEY);
    });

    const taskVoiceToggle = container.querySelector('#agy-task-voice-toggle');
    const customVgToggle = container.querySelector('#agy-custom-vg-toggle');
    const customVgBox = container.querySelector('#agy-custom-vg-box');
    const prismFxToggle = container.querySelector('#agy-prism-fx-toggle');
    const prismFxBox = container.querySelector('#agy-prism-fx-box');
    const prismCaretToggle = container.querySelector('#agy-prism-caret-toggle');
    const prismRippleToggle = container.querySelector('#agy-prism-ripple-toggle');
    const prismInkToggle = container.querySelector('#agy-prism-ink-toggle');
    const prismFoldToggle = container.querySelector('#agy-prism-fold-toggle');
    const prismMascotToggle = container.querySelector('#agy-prism-mascot-toggle');
    const mascotGrid = container.querySelector('#agy-mascot-grid');
    const mascotSearchInput = container.querySelector('#agy-mascot-search');
    const mascotCountEl = container.querySelector('#agy-mascot-count');
    const mascotFolderSelect = container.querySelector('#agy-mascot-folder-select');
    const mascotFoldersBtn = container.querySelector('#agy-mascot-folders-btn');
    const mascotEnableSw = container.querySelector('#agy-mascot-enable-sw');
    const mascotBrowserWrap = container.querySelector('#agy-mascot-browser-wrap');

    let packManifest = window.__AGY_COMPANION_MANIFEST__ || { folders: [], items: [] };
    let mascotViewMode = 'folder'; // 'folders' | 'folder'
    let activeFolderId = (() => {
      const curId = String(getState().prismMascotType || '');
      if (curId.startsWith('pack_')) {
        const sep = curId.indexOf('__');
        if (sep > 5) return curId.slice(5, sep);
      }
      return 'bocchi-the-rock';
    })();
    let mascotSearchQuery = '';
    let mascotPage = 0;
    const PAGE_SIZE = 36;

    function syncOffButton() {
      const cur = getState();
      const isOn = Boolean(cur.prismMascot && cur.prismMascotType !== 'off');
      if (mascotEnableSw) mascotEnableSw.checked = isOn;
      if (mascotBrowserWrap) mascotBrowserWrap.style.opacity = isOn ? '1' : '0.45';
    }

    function populateFolderSelect() {
      if (!mascotFolderSelect) return;
      const all = packManifest.folders || [];
      const colFolders = all.filter((f) => f.group === 'collections');
      const animeFolders = all.filter((f) => f.group !== 'collections');
      const colOpts = colFolders.map((f) =>
        `<option value="${escapeHtml(f.id)}" ${activeFolderId === f.id ? 'selected' : ''}>${escapeHtml(f.name)} (${f.count})</option>`
      ).join('');
      const animeOpts = animeFolders.map((f) =>
        `<option value="${escapeHtml(f.id)}" ${activeFolderId === f.id ? 'selected' : ''}>${escapeHtml(f.name)} (${f.count})</option>`
      ).join('');
      mascotFolderSelect.innerHTML = `<optgroup label="Collections (${colFolders.length})">${colOpts}</optgroup><optgroup label="Anime Series (${animeFolders.length})">${animeOpts}</optgroup>`;
      if (activeFolderId) mascotFolderSelect.value = activeFolderId;
    }

    function renderMascotGrid() {
      if (!mascotGrid) return;
      syncOffButton();
      const curSt = getState();
      const curTh = THEMES[curSt.themeName] || mainTheme;
      const q = mascotSearchQuery.trim().toLowerCase();

      // Mode 1: Folder Directory Grid (81 folders, zero heavy SVGs)
      if (mascotViewMode === 'folders' && !q) {
        mascotGrid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(156px, 1fr))';
        const allFolders = packManifest.folders || [];
        if (mascotCountEl) mascotCountEl.textContent = `${allFolders.length} folders`;
        mascotGrid.innerHTML = allFolders.map((f) => {
          const isCur = activeFolderId === f.id;
          const tag = f.group === 'collections' ? 'Collection' : 'Anime';
          return `
            <button type="button" class="agy-folder-card-btn" data-folder-id="${escapeHtml(f.id)}" style="text-align: left; padding: 10px 11px; border-radius: 9px; cursor: pointer; display: flex; flex-direction: column; gap: 4px; border: 1px solid ${isCur ? curTh.primary : 'rgba(255,255,255,0.10)'}; background: ${isCur ? 'rgba(59,130,246,0.18)' : 'rgba(255,255,255,0.03)'}; color: #e2e8f0; transition: border-color 140ms ease, background 140ms ease;">
              <div style="font-size: 12px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">📁 ${escapeHtml(f.name)}</div>
              <div style="font-size: 10.5px; color: #94a3b8;">${f.count} companions · ${tag}</div>
            </button>
          `;
        }).join('');
        mascotGrid.querySelectorAll('.agy-folder-card-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeFolderId = btn.dataset.folderId || 'bocchi-the-rock';
            mascotViewMode = 'folder';
            mascotPage = 0;
            if (mascotFolderSelect) mascotFolderSelect.value = activeFolderId;
            renderMascotGrid();
          });
        });
        return;
      }

      // Mode 2: Inside a single folder OR cross-folder search (paginated to 36 max per page for zero lag)
      mascotGrid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(104px, 1fr))';
      const matched = q
        ? (packManifest.items || []).filter((it) =>
            it.name.toLowerCase().includes(q) || it.folder.toLowerCase().includes(q)
          )
        : (packManifest.items || []).filter((it) => it.folder === activeFolderId);

      const totalPages = Math.max(1, Math.ceil(matched.length / PAGE_SIZE));
      if (mascotPage >= totalPages) mascotPage = totalPages - 1;
      if (mascotPage < 0) mascotPage = 0;
      const pageItems = matched.slice(mascotPage * PAGE_SIZE, (mascotPage + 1) * PAGE_SIZE);

      if (mascotCountEl) {
        mascotCountEl.textContent = totalPages > 1
          ? `Page ${mascotPage + 1}/${totalPages} (${matched.length})`
          : `${matched.length} companion${matched.length === 1 ? '' : 's'}`;
      }

      if (pageItems.length === 0) {
        mascotGrid.innerHTML = `<div style="grid-column: 1 / -1; text-align: center; padding: 24px; font-size: 12px; color: #94a3b8;">${(packManifest.folders || []).length === 0 ? 'Loading 81 companion folders...' : 'No companions found.'}</div>`;
        return;
      }

      const cardsHtml = pageItems.map((it) => {
        const isAct = curSt.prismMascot && curSt.prismMascotType === it.id;
        const baseImgUrl = resolveMediaUrl(`assets/companions/${it.file}`);
        const imgUrl = `${baseImgUrl}${baseImgUrl.includes('?') ? '&' : '?'}v=${encodeURIComponent(window.__AGY_MOD_VER__ || '2')}`;
        return `
          <button type="button" class="agy-mascot-type-btn" data-mascot-type="${escapeHtml(it.id)}" style="width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 10px 6px; border-radius: 10px; cursor: pointer; border: 1px solid ${isAct ? curTh.primary : 'rgba(255,255,255,0.10)'}; background: ${isAct ? 'rgba(59,130,246,0.22)' : 'rgba(255,255,255,0.03)'}; color: ${isAct ? '#ffffff' : '#cbd5e1'}; transition: border-color 140ms ease, background 140ms ease;">
            <img src="${imgUrl}" loading="lazy" alt="${escapeHtml(it.name)}" style="width: 42px; height: 36px; object-fit: contain; image-rendering: pixelated; pointer-events: none;" />
            <span style="font-size: 10.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%;">${escapeHtml(it.name)}</span>
          </button>
        `;
      }).join('');

      const pagerHtml = totalPages > 1 ? `
        <div style="grid-column: 1 / -1; display: flex; justify-content: center; align-items: center; gap: 10px; padding-top: 8px; margin-top: 4px; border-top: 1px solid rgba(255,255,255,0.07);">
          <button type="button" id="agy-mascot-prev-page" ${mascotPage === 0 ? 'disabled' : ''} style="padding: 4px 12px; border-radius: 6px; background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.14); color: ${mascotPage === 0 ? '#475569' : '#e2e8f0'}; font-size: 11.5px; cursor: ${mascotPage === 0 ? 'default' : 'pointer'};">← Prev</button>
          <span style="font-size: 11.5px; color: #94a3b8;">Page ${mascotPage + 1} of ${totalPages}</span>
          <button type="button" id="agy-mascot-next-page" ${mascotPage >= totalPages - 1 ? 'disabled' : ''} style="padding: 4px 12px; border-radius: 6px; background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.14); color: ${mascotPage >= totalPages - 1 ? '#475569' : '#e2e8f0'}; font-size: 11.5px; cursor: ${mascotPage >= totalPages - 1 ? 'default' : 'pointer'};">Next →</button>
        </div>
      ` : '';

      mascotGrid.innerHTML = cardsHtml + pagerHtml;

      mascotGrid.querySelectorAll('.agy-mascot-type-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const mt = btn.dataset.mascotType || 'pack_bocchi-the-rock__ryo-yamada';
          applyTheme({ prismMascotType: mt, prismMascot: mt !== 'off' });
          if (prismMascotToggle) prismMascotToggle.checked = mt !== 'off';
          renderMascotGrid();
        });
      });

      const prevBtn = mascotGrid.querySelector('#agy-mascot-prev-page');
      const nextBtn = mascotGrid.querySelector('#agy-mascot-next-page');
      if (prevBtn) prevBtn.addEventListener('click', () => { mascotPage = Math.max(0, mascotPage - 1); renderMascotGrid(); });
      if (nextBtn) nextBtn.addEventListener('click', () => { mascotPage = Math.min(totalPages - 1, mascotPage + 1); renderMascotGrid(); });
    }

    if (mascotSearchInput) {
      mascotSearchInput.addEventListener('input', (e) => {
        mascotSearchQuery = String(e.target.value || '');
        mascotPage = 0;
        renderMascotGrid();
      });
    }
    if (mascotFolderSelect) {
      mascotFolderSelect.addEventListener('change', (e) => {
        activeFolderId = String(e.target.value || 'bocchi-the-rock');
        mascotViewMode = 'folder';
        mascotSearchQuery = '';
        mascotPage = 0;
        if (mascotSearchInput) mascotSearchInput.value = '';
        renderMascotGrid();
      });
    }
    if (mascotFoldersBtn) {
      mascotFoldersBtn.addEventListener('click', () => {
        mascotViewMode = mascotViewMode === 'folders' ? 'folder' : 'folders';
        mascotSearchQuery = '';
        mascotPage = 0;
        if (mascotSearchInput) mascotSearchInput.value = '';
        renderMascotGrid();
      });
    }
    if (mascotEnableSw) {
      mascotEnableSw.addEventListener('change', (e) => {
        const on = Boolean(e.target.checked);
        if (on) {
          const cur = getState();
          const nextType = (cur.prismMascotType && cur.prismMascotType !== 'off') ? cur.prismMascotType : 'pack_bocchi-the-rock__ryo-yamada';
          applyTheme({ prismMascot: true, prismMascotType: nextType });
        } else {
          applyTheme({ prismMascot: false, prismMascotType: 'off' });
        }
        renderMascotGrid();
      });
    }

    populateFolderSelect();
    renderMascotGrid();
    if (typeof loadCompanionPackManifest === 'function') {
      loadCompanionPackManifest().then((m) => {
        packManifest = m || { folders: [], items: [] };
        if (!(packManifest.folders || []).some((f) => f.id === activeFolderId)) {
          activeFolderId = (packManifest.folders && packManifest.folders[0] && packManifest.folders[0].id) || 'bocchi-the-rock';
        }
        populateFolderSelect();
        renderMascotGrid();
      });
    }
    const prismVialToggle = container.querySelector('#agy-prism-vial-toggle');
    const prismTrToggle = container.querySelector('#agy-prism-tr-toggle');
    if (prismVialToggle) {
      prismVialToggle.addEventListener('change', (e) => applyTheme({ prismContextVial: Boolean(e.target.checked) }));
    }
    if (prismTrToggle) {
      prismTrToggle.addEventListener('change', (e) => applyTheme({ prismThoughtTranslator: Boolean(e.target.checked) }));
    }
    if (prismMascotToggle) {
      prismMascotToggle.addEventListener('change', (e) => applyTheme({ prismMascot: Boolean(e.target.checked) }));
    }
    const prismCornerBtns = container.querySelectorAll('.agy-prism-corner-btn');
    const bootStyleBtns = container.querySelectorAll('.agy-boot-style-btn');
    const bootLangBtns = container.querySelectorAll('.agy-boot-lang-btn');
    bootLangBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const bl = btn.dataset.bootLang || 'ja';
        applyTheme({ bootVoiceLang: bl });
        const curTh = THEMES[getState().themeName] || mainTheme;
        bootLangBtns.forEach((b) => {
          const active = b.dataset.bootLang === bl;
          b.style.border = `1px solid ${active ? curTh.primary : 'rgba(255,255,255,0.14)'}`;
          b.style.background = active ? 'rgba(59,130,246,0.22)' : 'rgba(255,255,255,0.05)';
          b.style.color = active ? '#ffffff' : '#a1a1aa';
        });
      });
    });
    bootStyleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const bs = btn.dataset.bootStyle || 'chill';
        try { localStorage.setItem(STORAGE_BOOT_STYLE, bs); } catch (e) {}
        applyTheme({ bootStyle: bs });
        const curTh = THEMES[getState().themeName] || mainTheme;
        bootStyleBtns.forEach((b) => {
          const active = b.dataset.bootStyle === bs;
          b.style.border = `1px solid ${active ? curTh.primary : 'rgba(255,255,255,0.14)'}`;
          b.style.background = active ? 'rgba(59,130,246,0.22)' : 'rgba(255,255,255,0.05)';
          b.style.color = active ? '#ffffff' : '#a1a1aa';
        });
      });
    });
    const bootCfgToggle = container.querySelector('#agy-boot-cfg-toggle');
    const bootCfgBox = container.querySelector('#agy-boot-cfg-box');
    const mascotCfgToggle = container.querySelector('#agy-mascot-cfg-toggle');
    const mascotCfgBox = container.querySelector('#agy-mascot-cfg-box');
    if (bootCfgToggle && bootCfgBox) {
      bootCfgToggle.addEventListener('click', () => {
        const open = bootCfgBox.style.display === 'flex';
        bootCfgBox.style.display = open ? 'none' : 'flex';
        bootCfgToggle.textContent = open ? 'Boot ▾' : 'Boot ▴';
      });
    }
    if (mascotCfgToggle && mascotCfgBox) {
      mascotCfgToggle.addEventListener('click', () => {
        const open = mascotCfgBox.style.display === 'flex';
        mascotCfgBox.style.display = open ? 'none' : 'flex';
        mascotCfgToggle.textContent = open ? 'Mascot ▾' : 'Mascot ▴';
      });
    }
    if (prismFxToggle && prismFxBox) {
      prismFxToggle.addEventListener('click', () => {
        const open = prismFxBox.style.display === 'flex';
        prismFxBox.style.display = open ? 'none' : 'flex';
        prismFxToggle.textContent = open ? 'Prism ▾' : 'Prism ▴';
      });
    }
    const bootBgUpload = container.querySelector('#agy-boot-bg-upload');
    const bootBgReset = container.querySelector('#agy-boot-bg-reset');
    const bootBgPreview = container.querySelector('#agy-boot-bg-preview');
    if (bootBgUpload) {
      bootBgUpload.addEventListener('change', async (e) => {
        const file = e.target && e.target.files && e.target.files[0];
        if (!file) return;
        if (uploadStatus) uploadStatus.textContent = 'Uploading Boot BG...';
        let mediaUrl = '';
        const uploaded = await uploadMediaToServer(file, file.name || 'boot_bg.webp');
        if (uploaded && uploaded.url) {
          mediaUrl = uploaded.url;
        } else {
          mediaUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => resolve('');
            reader.readAsDataURL(file);
          });
        }
        bootBgUpload.value = '';
        if (mediaUrl) {
          applyTheme({ customBootBg: mediaUrl });
          if (bootBgPreview) {
            bootBgPreview.style.backgroundImage = `url('${sanitizeCssUrl(resolveMediaUrl(mediaUrl))}')`;
          }
          if (uploadStatus) uploadStatus.textContent = 'Boot BG updated!';
        }
      });
    }
    if (bootBgReset) {
      bootBgReset.addEventListener('click', () => {
        applyTheme({ customBootBg: '' });
        if (bootBgPreview) {
          bootBgPreview.style.backgroundImage = `url('${sanitizeCssUrl(resolveMediaUrl('assets/ryo-yamada-poster.jpg'))}')`;
        }
        if (uploadStatus) uploadStatus.textContent = 'Boot BG reset to default.';
      });
    }
    if (prismCaretToggle) {
      prismCaretToggle.addEventListener('change', (e) => applyTheme({ prismSmoothCaret: Boolean(e.target.checked) }));
    }
    if (prismRippleToggle) {
      prismRippleToggle.addEventListener('change', (e) => applyTheme({ prismClickRipple: Boolean(e.target.checked) }));
    }
    if (prismInkToggle) {
      prismInkToggle.addEventListener('change', (e) => applyTheme({ prismInkStream: Boolean(e.target.checked) }));
    }
    if (prismFoldToggle) {
      prismFoldToggle.addEventListener('change', (e) => applyTheme({ prismCodeFold: Boolean(e.target.checked) }));
    }
    prismCornerBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const corner = btn.dataset.corner || 'balanced';
        applyTheme({ prismCornerStyle: corner });
        const curTh = THEMES[getState().themeName] || mainTheme;
        prismCornerBtns.forEach((b) => {
          const active = b.dataset.corner === corner;
          b.style.border = `1px solid ${active ? curTh.primary : 'rgba(255,255,255,0.14)'}`;
          b.style.background = active ? 'rgba(59,130,246,0.22)' : 'rgba(255,255,255,0.05)';
          b.style.color = active ? '#ffffff' : '#a1a1aa';
        });
      });
    });
    const taskVoiceUpload = container.querySelector('#agy-task-voice-upload');
    const taskVoiceTestBtn = container.querySelector('#agy-task-voice-test');
    const taskVoiceVolSlider = container.querySelector('#agy-task-voice-vol');
    const taskVoiceVolVal = container.querySelector('#agy-task-voice-vol-val');
    const taskVoiceListEl = container.querySelector('#agy-task-voice-list');
    const greetingLinesEl = container.querySelector('#agy-greeting-lines');
    const greetingSaveBtn = container.querySelector('#agy-greeting-save');
    const greetingResetBtn = container.querySelector('#agy-greeting-reset');
    const greetingMsgEl = container.querySelector('#agy-greeting-msg');

    function renderTaskVoiceList() {
      if (!taskVoiceListEl) return;
      const voices = getMediaLibrary('audio');
      if (voices.length === 0) {
        taskVoiceListEl.innerHTML = `<div style="font-size: 11.5px; color: #94a3b8; padding: 6px 2px;">Using built-in <strong>Ryo Yamada Studio Voices</strong> (follows Boot Voice Language: JP / EN / Mix). Click "Add Voice" to override with custom clips.</div>`;
        return;
      }
      taskVoiceListEl.innerHTML = voices.map((v, idx) => `
        <div style="display: flex; align-items: center; gap: 6px; padding: 4px 8px; border-radius: 7px; border: 1px solid rgba(255,255,255,0.10); background: rgba(255,255,255,0.03);">
          <span style="font-size: 10.5px; color: #93c5fd; min-width: 16px;">#${idx + 1}</span>
          <span style="flex: 1; font-size: 11.5px; color: #e4e4e7; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHtml(v.name)}">${escapeHtml(v.name)}</span>
          <button type="button" class="agy-tv-play-btn" data-url="${escapeHtml(v.url)}" title="Preview" style="padding: 2px 6px; border-radius: 5px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14); color: #e4e4e7; font-size: 10.5px; cursor: pointer;">▶</button>
          <button type="button" class="agy-tv-del-btn" data-url="${escapeHtml(v.url)}" title="Delete voice" style="padding: 2px 6px; border-radius: 5px; background: rgba(239,68,68,0.12); border: 1px solid rgba(239,68,68,0.28); color: #fca5a5; font-size: 10.5px; cursor: pointer;">✕</button>
        </div>
      `).join('');

      taskVoiceListEl.querySelectorAll('.agy-tv-play-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const url = btn.dataset.url || '';
          if (url) playOneShotTaskAudio(url, getState().taskVoiceVol);
        });
      });
      taskVoiceListEl.querySelectorAll('.agy-tv-del-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const url = btn.dataset.url || '';
          if (url) deleteSavedMediaItem('audio', url);
        });
      });
    }

    const voiceCardWrap = container.querySelector('#agy-voice-card-wrap');
    if (taskVoiceToggle) {
      taskVoiceToggle.addEventListener('change', (e) => {
        const on = Boolean(e.target.checked);
        if (voiceCardWrap) voiceCardWrap.style.opacity = on ? '1' : '0.48';
        applyTheme({ taskVoiceEnabled: on });
      });
    }
    if (taskVoiceVolSlider) {
      taskVoiceVolSlider.addEventListener('input', (e) => {
        const v = Math.max(0, Math.min(100, parseInt(e.target.value, 10) || 0));
        if (taskVoiceVolVal) taskVoiceVolVal.textContent = v + '%';
        try { localStorage.setItem(STORAGE_TASK_VOICE_VOL, String(v)); } catch (err) {}
        if (window.__AGY_TASK_AUDIO__) {
          try { window.__AGY_TASK_AUDIO__.volume = v / 100; } catch (err) {}
        }
        if (window.__AGY_BOOT_AUDIO__) {
          try { window.__AGY_BOOT_AUDIO__.volume = v / 100; } catch (err) {}
        }
        applyTheme({ taskVoiceVol: v }, { debounceSave: true });
      });
    }
    if (taskVoiceTestBtn) {
      taskVoiceTestBtn.addEventListener('click', () => {
        playRandomTaskVoice(true);
      });
    }
    if (taskVoiceUpload) {
      taskVoiceUpload.addEventListener('change', async (e) => {
        const files = Array.from((e.target && e.target.files) || []);
        if (files.length === 0) return;
        if (uploadStatus) uploadStatus.textContent = `Uploading ${files.length} voice(s)...`;
        let nextVoices = getMediaLibrary('audio');
        for (const file of files) {
          const uploaded = await uploadMediaToServer(file, 'task_voice.mp3');
          let mediaUrl = uploaded && uploaded.url ? uploaded.url : '';
          const displayName = (uploaded && uploaded.name) || file.name || 'Task Voice';
          if (!mediaUrl) {
            mediaUrl = await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = () => resolve(String(reader.result || ''));
              reader.onerror = () => resolve('');
              reader.readAsDataURL(file);
            });
          }
          if (mediaUrl) {
            nextVoices = upsertSavedMedia('audio', { url: mediaUrl, name: displayName, addedAt: Date.now() });
          }
        }
        taskVoiceUpload.value = '';
        applyTheme({ taskVoices: nextVoices, taskVoiceEnabled: true });
        if (taskVoiceToggle) taskVoiceToggle.checked = true;
        if (uploadStatus) uploadStatus.textContent = `Added ${files.length} voice(s) (${nextVoices.length} total)!`;
        renderTaskVoiceList();
      });
    }

    if (customVgToggle && customVgBox) {
      customVgToggle.addEventListener('click', () => {
        const isHidden = customVgBox.style.display === 'none';
        customVgBox.style.display = isHidden ? 'grid' : 'none';
        customVgToggle.textContent = isHidden ? 'Voice & Greetings ▴' : 'Voice & Greetings ▾';
      });
    }
    if (greetingSaveBtn && greetingLinesEl) {
      greetingSaveBtn.addEventListener('click', () => {
        const lines = normalizeGreetingLines(greetingLinesEl.value.split(/\r?\n/));
        applyTheme({ customGreetings: lines, tawaGreeting: true });
        if (greetingToggle) greetingToggle.checked = true;
        window.__AGY_GREETING_NEED_FRESH__ = true;
        syncEmptyGreeting();
        if (greetingMsgEl) {
          greetingMsgEl.textContent = lines.length > 0 ? `Saved (${lines.length} line${lines.length > 1 ? 's' : ''})` : 'Cleared custom greetings';
          setTimeout(() => { if (greetingMsgEl) greetingMsgEl.textContent = ''; }, 2000);
        }
      });
    }
    if (greetingResetBtn && greetingLinesEl) {
      greetingResetBtn.addEventListener('click', () => {
        greetingLinesEl.value = '';
        applyTheme({ customGreetings: [] });
        window.__AGY_GREETING_NEED_FRESH__ = true;
        syncEmptyGreeting();
        if (greetingMsgEl) {
          greetingMsgEl.textContent = 'Cleared greeting list';
          setTimeout(() => { if (greetingMsgEl) greetingMsgEl.textContent = ''; }, 2000);
        }
      });
    }

    async function deleteSavedMediaItem(kind, targetUrl) {
      const isVideo = kind === 'video';
      const isAudio = kind === 'audio';
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      if (base && canonicalMediaKey(targetUrl).startsWith('user_media/')) {
        try {
          const resp = await fetch(`${base}/delete_media`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: targetUrl })
          });
          if (resp.ok) {
            const info = await resp.json();
            if (info && info.media) {
              window.__AGY_USER_MEDIA__ = info.media;
            }
          }
        } catch (err) {}
      }

      const nextList = removeSavedMediaFromStore(kind, targetUrl);
      const curSt = getState();
      const patch = isVideo ? { savedVideos: nextList } : (isAudio ? { taskVoices: nextList } : { savedImages: nextList });
      if (isVideo && isSameMediaUrl(curSt.customVideo, targetUrl)) {
        patch.customVideo = '';
      } else if (!isVideo && !isAudio && isSameMediaUrl(curSt.customWp, targetUrl)) {
        patch.customWp = '';
      }
      applyTheme(patch);
      if (uploadStatus) {
        uploadStatus.textContent = isVideo ? 'Removed video from library!' : (isAudio ? 'Removed voice from list!' : 'Removed image from library!');
      }
      if (isAudio) {
        renderTaskVoiceList();
      } else {
        renderPresetsSection();
      }
    }

    function renderPresetsSection() {
      const host = container.querySelector('#agy-presets-section');
      if (!host) return;
      const curSt = getState();
      const isAsciiTab = curSt.wpMode === 'ascii';
      const isVideoTab = curSt.wpMode === 'video';
      const builtInKeys = isAsciiTab
        ? THEME_KEYS.slice()
        : THEME_KEYS.filter((name) => {
            const th = THEMES[name] || {};
            const isLive = Boolean(th.wallpaperVideo || th.mediaType === 'video');
            return isVideoTab ? isLive : !isLive;
          });
      const savedItems = isAsciiTab
        ? [
            ...getMediaLibrary('video').map((it) => ({ ...it, _kind: 'video' })),
            ...getMediaLibrary('image').map((it) => ({ ...it, _kind: 'image' }))
          ]
        : getMediaLibrary(isVideoTab ? 'video' : 'image').map((it) => ({ ...it, _kind: isVideoTab ? 'video' : 'image' }));
      const totalCount = builtInKeys.length + savedItems.length;

      const headerBadge = document.getElementById('agy-custom-theme-badge');
      if (headerBadge) {
        headerBadge.textContent = isAsciiTab
          ? `${totalCount} ASCII Sources`
          : `${totalCount} ${isVideoTab ? 'Video' : 'Image'}${totalCount !== 1 ? 's' : ''}`;
      }

      const builtInHtml = builtInKeys.map((name) => {
        const th = THEMES[name];
        const activeCustom = isVideoTab ? curSt.customVideo : curSt.customWp;
        const isSelected = name === curSt.themeName && !activeCustom;
        const wpThumb = resolveMediaUrl(th.wallpaper);
        const thumbBg = wpThumb
          ? `linear-gradient(180deg, rgba(0,0,0,0.15), rgba(14,12,12,0.85)), url('${sanitizeCssUrl(wpThumb)}')`
          : (th.pureBg || th.bg);
        const thumbOrnamentStyle = th.isOrnament
          ? 'right: 10px; bottom: 8px; width: 76px; height: 24px; background-position: center;'
          : 'right: 12px; bottom: 4px; width: 42px; height: 38px; background-position: bottom center;';
        return `
          <div class="agy-preset-card" data-name="${escapeHtml(name)}" style="border-radius: 12px; border: ${isSelected ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)'}; background: rgba(14, 12, 12, 0.82); overflow: hidden; cursor: pointer; display: flex; flex-direction: column; transition: border-color 0.15s ease;">
            <div style="height: 68px; width: 100%; background-image: ${thumbBg}; background-size: cover; background-position: ${th.bgPosition || 'center'}; position: relative; display: flex; align-items: flex-end; padding: 8px 14px;">
              ${th.sticker ? `<div style="position: absolute; ${thumbOrnamentStyle} background-image: url('${th.sticker}'); background-size: contain; background-repeat: no-repeat; pointer-events: none;"></div>` : ''}
              <span style="font-size: 13.5px; font-weight: 600; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,0.7);">${escapeHtml(name)}</span>
            </div>
            <div style="padding: 10px 14px; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 12px; color: #a1a1aa;">${escapeHtml(th.concept || '')}</span>
              <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
            </div>
          </div>
        `;
      }).join('');

      const savedHtml = savedItems.map((item) => {
        const resolvedUrl = resolveMediaUrl(item.url);
        const itemIsVideo = item._kind === 'video';
        const isSelected = itemIsVideo
          ? isSameMediaUrl(curSt.customVideo, item.url)
          : isSameMediaUrl(curSt.customWp, item.url);
        const displayName = item.name || deriveMediaName(item.url, itemIsVideo ? 'Saved Video' : 'Saved Image');
        const deleteBtnHtml = `
          <button type="button" class="agy-saved-delete-btn" data-url="${escapeHtml(item.url)}" data-kind="${itemIsVideo ? 'video' : 'image'}" title="Remove from library" style="position: absolute; top: 8px; right: 8px; z-index: 4; width: 24px; height: 24px; border-radius: 9999px; border: 1px solid rgba(255, 255, 255, 0.22); background: rgba(10, 12, 18, 0.72); color: #fca5a5; display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; transition: background-color 0.15s ease, border-color 0.15s ease;">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>
          </button>
        `;
        const previewInner = itemIsVideo
          ? `
            <video class="agy-saved-vid-thumb" src="${escapeHtml(resolvedUrl)}#t=0.5" muted loop playsinline preload="metadata" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none;"></video>
            <div style="position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0.12), rgba(14,12,12,0.86)); pointer-events: none;"></div>
            <span style="position: absolute; top: 8px; left: 10px; z-index: 3; font-size: 10px; font-weight: 600; letter-spacing: 0.4px; padding: 2px 6px; border-radius: 9999px; background: rgba(15, 23, 42, 0.75); border: 1px solid rgba(56, 189, 248, 0.35); color: #bae6fd;">VIDEO</span>
          `
          : `
            <div style="position: absolute; inset: 0; background-image: linear-gradient(180deg, rgba(0,0,0,0.12), rgba(14,12,12,0.86)), url('${sanitizeCssUrl(resolvedUrl)}'); background-size: cover; background-position: center; pointer-events: none;"></div>
            <span style="position: absolute; top: 8px; left: 10px; z-index: 3; font-size: 10px; font-weight: 600; letter-spacing: 0.4px; padding: 2px 6px; border-radius: 9999px; background: rgba(15, 23, 42, 0.75); border: 1px solid rgba(251, 191, 36, 0.35); color: #fde68a;">IMAGE</span>
          `;

        return `
          <div class="agy-saved-media-card" data-url="${escapeHtml(item.url)}" data-kind="${itemIsVideo ? 'video' : 'image'}" style="border-radius: 12px; border: ${isSelected ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)'}; background: rgba(14, 12, 12, 0.82); overflow: hidden; cursor: pointer; display: flex; flex-direction: column; transition: border-color 0.15s ease;">
            <div style="height: 68px; width: 100%; position: relative; display: flex; align-items: flex-end; padding: 8px 14px; background: rgba(18, 20, 28, 0.9);">
              ${previewInner}
              ${deleteBtnHtml}
              <span style="position: relative; z-index: 3; font-size: 13px; font-weight: 600; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,0.85); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 100%;">${escapeHtml(displayName)}</span>
            </div>
            <div style="padding: 10px 14px; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 12px; color: #a1a1aa;">${itemIsVideo ? 'Saved Video' : 'Saved Image'}</span>
              <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
            </div>
          </div>
        `;
      }).join('');

      host.innerHTML = `
        <div style="font-size: 15px; font-weight: 600; color: #ffffff; margin-bottom: 4px;">Theme Presets — ${isAsciiTab ? 'ASCII Media Sources' : (isVideoTab ? 'Live Video' : 'Static Image')} (${totalCount})</div>
        <div style="font-size: 12.5px; color: #a1a1aa; margin-bottom: 14px;">${isAsciiTab ? 'Select any preset or uploaded media to convert into live colored ASCII art (keeps ASCII mode active).' : (isVideoTab ? 'Built-in live wallpapers & all video backgrounds you have uploaded.' : 'Built-in static presets & all image wallpapers you have uploaded.')}</div>
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
          ${builtInHtml}
          ${savedHtml}
        </div>
      `;

      host.querySelectorAll('.agy-preset-card').forEach((card) => {
        card.addEventListener('click', () => {
          const name = card.dataset.name;
          if (isAsciiTab) {
            applyTheme({ themeEnabled: true, themeName: name, bubbleName: name, customVideo: '', customWp: '', wpMode: 'ascii', wpEnabled: true });
          } else if (isVideoTab) {
            applyTheme({ themeEnabled: true, themeName: name, bubbleName: name, customVideo: '', wpMode: 'video', wpEnabled: true });
          } else {
            applyTheme({ themeEnabled: true, themeName: name, bubbleName: name, customWp: '', wpMode: 'image', wpEnabled: true });
          }
          if (wpToggle) wpToggle.checked = true;
          if (uploadStatus) uploadStatus.textContent = '';

          container.querySelectorAll('.agy-bubble-card').forEach((b) => {
            const isSel = b.dataset.name === name;
            b.style.border = isSel ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)';
            b.style.background = isSel ? 'rgba(42, 34, 30, 0.68)' : 'rgba(14, 12, 12, 0.78)';
            const slot = b.querySelector('.agy-card-check-slot');
            if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
          });

          updateInputPreviews(name);
          renderPresetsSection();
        });
      });

      host.querySelectorAll('.agy-saved-media-card').forEach((card) => {
        const vidThumb = card.querySelector('.agy-saved-vid-thumb');
        if (vidThumb) {
          card.addEventListener('mouseenter', () => {
            vidThumb.play().catch(() => {});
          });
          card.addEventListener('mouseleave', () => {
            vidThumb.pause();
          });
        }
        card.addEventListener('click', () => {
          const url = card.dataset.url || '';
          const kind = card.dataset.kind || 'image';
          if (!url) return;
          if (isAsciiTab) {
            if (kind === 'video') {
              applyTheme({ themeEnabled: true, wpMode: 'ascii', asciiSource: 'media', customVideo: url, customWp: '', wpEnabled: true });
            } else {
              applyTheme({ themeEnabled: true, wpMode: 'ascii', asciiSource: 'media', customWp: url, customVideo: '', wpEnabled: true });
            }
            if (asciiSourceSel) asciiSourceSel.value = 'media';
            syncModeButtons('ascii');
            if (uploadStatus) uploadStatus.textContent = '';
          } else if (kind === 'video') {
            applyTheme({ themeEnabled: true, wpMode: 'video', customVideo: url, wpEnabled: true });
            syncModeButtons('video');
            if (uploadStatus) uploadStatus.textContent = '';
          } else {
            applyTheme({ themeEnabled: true, wpMode: 'image', customWp: url, wpEnabled: true });
            syncModeButtons('image');
            if (uploadStatus) uploadStatus.textContent = '';
          }
          if (wpToggle) wpToggle.checked = true;
          renderPresetsSection();
          if (!isAsciiTab) triggerRevealOnReady(kind);
        });
      });

      host.querySelectorAll('.agy-saved-delete-btn').forEach((btn) => {
        btn.addEventListener('mouseenter', () => {
          btn.style.background = 'rgba(220, 38, 38, 0.85)';
          btn.style.borderColor = 'rgba(248, 113, 113, 0.9)';
          btn.style.color = '#ffffff';
        });
        btn.addEventListener('mouseleave', () => {
          btn.style.background = 'rgba(10, 12, 18, 0.72)';
          btn.style.borderColor = 'rgba(255, 255, 255, 0.22)';
          btn.style.color = '#fca5a5';
        });
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          e.preventDefault();
          const url = btn.dataset.url || '';
          const kind = btn.dataset.kind || (isVideoTab ? 'video' : 'image');
          if (!url) return;
          deleteSavedMediaItem(kind, url);
        });
      });
    }

    renderPresetsSection();
    renderTaskVoiceList();

    (async () => {
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      if (!base) return;
      try {
        const resp = await fetch(`${base}/user_media_list`);
        if (!resp.ok) return;
        const info = await resp.json();
        if (info && info.ok) {
          window.__AGY_USER_MEDIA__ = {
            images: Array.isArray(info.images) ? info.images : [],
            videos: Array.isArray(info.videos) ? info.videos : [],
            audios: Array.isArray(info.audios) ? info.audios : []
          };
          if (document.body.contains(container)) {
            renderPresetsSection();
            renderTaskVoiceList();
          }
        }
      } catch (err) {}
    })();

    container.querySelectorAll('.agy-bubble-card').forEach(card => {
      card.addEventListener('click', () => {
        const name = card.dataset.name;
        applyTheme({ bubbleName: name });

        container.querySelectorAll('.agy-bubble-card').forEach(b => {
          const isSel = b.dataset.name === name;
          b.style.border = isSel ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)';
          b.style.background = isSel ? 'rgba(42, 34, 30, 0.68)' : 'rgba(14, 12, 12, 0.78)';
          const slot = b.querySelector('.agy-card-check-slot');
          if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
        });

        updateInputPreviews(name);
      });
    });

    container.querySelectorAll('.agy-input-card').forEach(card => {
      card.addEventListener('click', () => {
        const styleKey = card.dataset.style;
        applyTheme({ inputStyle: styleKey });

        container.querySelectorAll('.agy-input-card').forEach(c => {
          const isSel = c.dataset.style === styleKey;
          c.style.border = isSel ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)';
          c.style.background = isSel ? 'rgba(42, 34, 30, 0.68)' : 'rgba(14, 12, 12, 0.78)';
          const slot = c.querySelector('.agy-card-check-slot');
          if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
        });
      });
    });
  }

  return openCustomThemeModal();
};
