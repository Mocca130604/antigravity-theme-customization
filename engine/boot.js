window.__AGY_LAZY_BOOT__ = function(ctx, forceReplay = false) {
  const {
    BOOT_ASSETS,
    getState,
    resolveMediaUrl,
    sanitizeCssUrl,
    clearBootTimers,
    stopBootAudio,
    teardownBootOverlay,
    scheduleRevealWhenReady,
  } = ctx;
  function mountBootSequence(forceReplay = false) {
    const st = getState();
    if (!forceReplay && (!st.bootIntro || window.__AGY_BOOT_PLAYED__)) {
      return;
    }
    teardownBootOverlay();

    const starfieldUrl = sanitizeCssUrl(resolveMediaUrl(st.customBootBg || 'assets/ryo-yamada-poster.jpg'));
    const iconColorUrl = resolveMediaUrl(BOOT_ASSETS.agyColorIcon || 'assets/agy-icon-color.png');
    const voiceSets = {
      ja: {
        1: resolveMediaUrl('assets/voice/ryo_v3_studio/ryo_v3_boot_1.mp3'),
        2: resolveMediaUrl('assets/voice/ryo_v3_studio/ryo_v3_boot_2.mp3'),
        3: resolveMediaUrl('assets/voice/ryo_v3_studio/ryo_v3_boot_3.mp3'),
        4: resolveMediaUrl('assets/voice/ryo_v3_studio/ryo_v3_boot_4.mp3')
      },
      en: {
        1: resolveMediaUrl('assets/voice/ryo_v3_studio_en/en_v3_boot_1.mp3'),
        2: resolveMediaUrl('assets/voice/ryo_v3_studio_en/en_v3_boot_2.mp3'),
        3: resolveMediaUrl('assets/voice/ryo_v3_studio_en/en_v3_boot_3.mp3'),
        4: resolveMediaUrl('assets/voice/ryo_v3_studio_en/en_v3_boot_4.mp3')
      }
    };
    const rawLang = st.bootVoiceLang || 'ja';
    const activeLang = rawLang === 'mix' ? (Math.random() < 0.5 ? 'ja' : 'en') : (rawLang === 'en' ? 'en' : 'ja');
    const voiceUrls = voiceSets[activeLang];

    const rawSavedStyle = (() => {
      try { return localStorage.getItem('agy_boot_style_v1'); } catch (e) { return null; }
    })();
    const validBootPresets = ['chill', 'minimal', 'cyber', 'glass', 'curtain', 'ripple', 'typewriter', 'aurora', 'vinyl'];
    const candidatePreset = rawSavedStyle || st.bootStyle || 'chill';
    const bootPreset = validBootPresets.includes(candidatePreset) ? candidatePreset : 'chill';
    const customPresets = ['chill', 'minimal', 'glass', 'curtain', 'ripple', 'typewriter', 'aurora', 'vinyl'];
    if (customPresets.includes(bootPreset)) {
      const presetDurations = {
        chill: 3700,
        minimal: 1900,
        glass: 2800,
        curtain: 2600,
        ripple: 2900,
        typewriter: 2700,
        aurora: 3200,
        vinyl: 3400
      };
      const totalMs = presetDurations[bootPreset] || 3000;
      const isMinimal = bootPreset === 'minimal';
      const chillStyle = document.createElement('style');
      chillStyle.id = 'agy-boot-styles';
      chillStyle.textContent = `
        @keyframes agyChillZoom {
          0% { transform: scale3d(1.05, 1.05, 1); opacity: 0; }
          22% { opacity: ${isMinimal ? '0.38' : '0.62'}; }
          100% { transform: scale3d(1, 1, 1); opacity: ${isMinimal ? '0.38' : '0.62'}; }
        }
        @keyframes agyChillRise {
          0% { opacity: 0; transform: translate3d(0, 10px, 0); }
          100% { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        @keyframes agyChillBar {
          0% { transform: scaleX(0); }
          100% { transform: scaleX(1); }
        }
        @keyframes agyIrisOpen {
          0% { transform: scale3d(1.12, 1.12, 1); opacity: 0; }
          45% { opacity: 0.62; }
          100% { transform: scale3d(1, 1, 1); opacity: 0.62; }
        }
        @keyframes agyIrisRing {
          0% { transform: scale3d(0.55, 0.55, 1); opacity: 0.85; }
          100% { transform: scale3d(2.05, 2.05, 1); opacity: 0; }
        }
        @keyframes agyCurtainTop {
          0%, 30% { transform: translate3d(0, 0%, 0); }
          100% { transform: translate3d(0, -100%, 0); }
        }
        @keyframes agyCurtainBot {
          0%, 30% { transform: translate3d(0, 0%, 0); }
          100% { transform: translate3d(0, 100%, 0); }
        }
        @keyframes agyRippleOut {
          0% { transform: scale3d(0.25, 0.25, 1); opacity: 0.8; }
          100% { transform: scale3d(3.2, 3.2, 1); opacity: 0; }
        }
        @keyframes agyTypeReveal {
          0% { transform: translate3d(0, 0, 0); }
          75%, 100% { transform: translate3d(100%, 0, 0); }
        }
        @keyframes agyCursorBlink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
        @keyframes agyAuroraWave {
          0% { transform: translate3d(-24%, 0, 0) skewX(-14deg); opacity: 0.22; }
          50% { transform: translate3d(14%, 0, 0) skewX(-10deg); opacity: 0.65; }
          100% { transform: translate3d(36%, 0, 0) skewX(-14deg); opacity: 0.3; }
        }
        @keyframes agyVinylSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        #agy-boot-overlay {
          position: fixed;
          inset: 0;
          z-index: 2147483000;
          contain: strict;
          background: #050a18;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif;
          color: #f0f7ff;
          user-select: none;
          will-change: opacity;
          transition: opacity 560ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        #agy-boot-overlay.done { opacity: 0; pointer-events: none; }
        #agy-boot-overlay.done.instant { display: none; transition: none; }
        #agy-boot-overlay .agy-chill-bg {
          position: absolute;
          inset: -8px;
          background: url("${starfieldUrl}") center 25% / cover no-repeat;
          will-change: transform, opacity;
          animation: agyChillZoom ${totalMs + 250}ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
          pointer-events: none;
        }
        #agy-boot-overlay .agy-iris-bg {
          position: absolute;
          inset: -8px;
          background: url("${starfieldUrl}") center 25% / cover no-repeat;
          will-change: transform, opacity;
          animation: agyIrisOpen ${totalMs}ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
          pointer-events: none;
        }
        #agy-boot-overlay .agy-chill-scrim {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 50% 45%, rgba(6, 14, 36, ${isMinimal ? '0.52' : '0.32'}) 0%, rgba(4, 9, 24, 0.88) 100%);
          pointer-events: none;
        }
        #agy-boot-overlay .agy-chill-card {
          position: relative;
          z-index: 4;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          text-align: center;
          will-change: transform, opacity;
          animation: agyChillRise 520ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        #agy-boot-overlay .agy-chill-icon {
          width: 44px;
          height: 44px;
          opacity: 0.94;
        }
        #agy-boot-overlay .agy-chill-title {
          font-size: 20px;
          font-weight: 500;
          letter-spacing: 0.24em;
          color: #f0f7ff;
          margin-left: 0.24em;
        }
        #agy-boot-overlay .agy-chill-sub {
          font-size: 12px;
          letter-spacing: 0.14em;
          color: rgba(191, 219, 254, 0.76);
        }
        #agy-boot-overlay .agy-chill-track {
          width: 168px;
          height: 2px;
          border-radius: 999px;
          background: rgba(148, 163, 184, 0.22);
          overflow: hidden;
          margin-top: 6px;
        }
        #agy-boot-overlay .agy-chill-fill {
          height: 100%;
          width: 100%;
          border-radius: 999px;
          background: linear-gradient(90deg, #3b82f6, #93c5fd);
          transform-origin: left center;
          will-change: transform;
          animation: agyChillBar ${totalMs - 200}ms cubic-bezier(0.25, 0.1, 0.25, 1) forwards;
        }
        #agy-boot-overlay .agy-iris-ring {
          position: absolute;
          width: 128px;
          height: 128px;
          border-radius: 50%;
          border: 1.5px solid rgba(147, 197, 253, 0.65);
          z-index: 2;
          pointer-events: none;
          will-change: transform, opacity;
          animation: agyIrisRing 2200ms cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        #agy-boot-overlay .agy-curtain-pane {
          position: absolute;
          left: 0;
          right: 0;
          height: 50%;
          background: #040814;
          z-index: 3;
          pointer-events: none;
          will-change: transform;
        }
        #agy-boot-overlay .agy-curtain-top {
          top: 0;
          border-bottom: 1px solid rgba(96, 165, 250, 0.3);
          animation: agyCurtainTop ${totalMs - 300}ms cubic-bezier(0.65, 0, 0.35, 1) forwards;
        }
        #agy-boot-overlay .agy-curtain-bot {
          bottom: 0;
          border-top: 1px solid rgba(96, 165, 250, 0.3);
          animation: agyCurtainBot ${totalMs - 300}ms cubic-bezier(0.65, 0, 0.35, 1) forwards;
        }
        #agy-boot-overlay .agy-ripple-ring {
          position: absolute;
          width: 110px;
          height: 110px;
          border-radius: 50%;
          border: 1.5px solid rgba(96, 165, 250, 0.55);
          z-index: 2;
          pointer-events: none;
          will-change: transform, opacity;
          animation: agyRippleOut 2400ms cubic-bezier(0.16, 1, 0.3, 1) infinite;
        }
        #agy-boot-overlay .agy-type-line {
          position: relative;
          font-family: ui-monospace, 'JetBrains Mono', 'Cascadia Mono', Consolas, monospace;
          font-size: 16px;
          letter-spacing: 0.08em;
          color: #e0f2fe;
          display: inline-flex;
          align-items: center;
          padding: 10px 18px;
          border-radius: 8px;
          background: rgba(5, 12, 28, 0.82);
          border: 1px solid rgba(96, 165, 250, 0.3);
          overflow: hidden;
        }
        #agy-boot-overlay .agy-type-text {
          position: relative;
          display: inline-block;
          white-space: nowrap;
        }
        #agy-boot-overlay .agy-type-mask {
          position: absolute;
          inset: 0;
          background: rgba(5, 12, 28, 0.96);
          will-change: transform;
          animation: agyTypeReveal ${Math.max(1200, totalMs - 650)}ms steps(21, end) forwards;
        }
        #agy-boot-overlay .agy-type-cursor {
          display: inline-block;
          width: 8px;
          height: 17px;
          margin-left: 4px;
          background: #60a5fa;
          will-change: opacity;
          animation: agyCursorBlink 680ms steps(1, end) infinite;
        }
        #agy-boot-overlay .agy-aurora-band {
          position: absolute;
          inset: -20%;
          z-index: 2;
          pointer-events: none;
          will-change: transform, opacity;
          background: linear-gradient(115deg, transparent 22%, rgba(56, 189, 248, 0.24) 40%, rgba(99, 102, 241, 0.28) 54%, rgba(59, 130, 246, 0.18) 66%, transparent 82%);
          animation: agyAuroraWave ${totalMs + 200}ms ease-in-out forwards;
        }
        #agy-boot-overlay .agy-vinyl-disc {
          width: 84px;
          height: 84px;
          border-radius: 50%;
          background: repeating-radial-gradient(circle at center, #090d1a 0px, #090d1a 4px, #16203a 5px, #090d1a 7px);
          border: 2px solid rgba(147, 197, 253, 0.35);
          display: flex;
          align-items: center;
          justify-content: center;
          will-change: transform;
          animation: agyVinylSpin 3.6s linear infinite;
        }
        #agy-boot-overlay .agy-vinyl-label {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: linear-gradient(135deg, #2563eb, #60a5fa);
          border: 2px solid #0f172a;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        #agy-boot-overlay .agy-vinyl-hole {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #050a18;
        }
        #agy-boot-overlay .agy-chill-skip {
          position: absolute;
          top: 20px;
          right: 26px;
          z-index: 6;
          background: rgba(8, 16, 38, 0.45);
          border: 1px solid rgba(148, 163, 184, 0.22);
          color: rgba(226, 232, 240, 0.72);
          font-size: 11px;
          letter-spacing: 0.1em;
          padding: 4px 10px;
          border-radius: 999px;
          cursor: pointer;
          transition: color 140ms ease, border-color 140ms ease;
        }
        #agy-boot-overlay .agy-chill-skip:hover {
          color: #ffffff;
          border-color: rgba(96, 165, 250, 0.55);
        }
      `;
      document.head.appendChild(chillStyle);

      let stageMarkup = '';
      if (bootPreset === 'glass') {
        stageMarkup = `
          <div class="agy-iris-bg"></div>
          <div class="agy-chill-scrim"></div>
          <div class="agy-iris-ring"></div>
          <div class="agy-iris-ring" style="animation-delay: 750ms;"></div>
          <div class="agy-chill-card">
            <img class="agy-chill-icon" src="${iconColorUrl}" alt="" />
            <div class="agy-chill-title">ANTIGRAVITY</div>
            <div class="agy-chill-sub">aperture focus &middot; ready</div>
          </div>
        `;
      } else if (bootPreset === 'curtain') {
        stageMarkup = `
          <div class="agy-chill-bg"></div>
          <div class="agy-chill-scrim"></div>
          <div class="agy-curtain-pane agy-curtain-top"></div>
          <div class="agy-curtain-pane agy-curtain-bot"></div>
          <div class="agy-chill-card">
            <div class="agy-chill-title" style="letter-spacing: 0.34em;">ANTIGRAVITY</div>
            <div class="agy-chill-sub">workspace cinema</div>
          </div>
        `;
      } else if (bootPreset === 'ripple') {
        stageMarkup = `
          <div class="agy-chill-bg"></div>
          <div class="agy-chill-scrim"></div>
          <div class="agy-ripple-ring"></div>
          <div class="agy-ripple-ring" style="animation-delay: 600ms;"></div>
          <div class="agy-ripple-ring" style="animation-delay: 1200ms;"></div>
          <div class="agy-chill-card">
            <img class="agy-chill-icon" src="${iconColorUrl}" alt="" />
            <div class="agy-chill-title">ANTIGRAVITY</div>
            <div class="agy-chill-track"><div class="agy-chill-fill"></div></div>
          </div>
        `;
      } else if (bootPreset === 'typewriter') {
        stageMarkup = `
          <div class="agy-chill-bg" style="opacity: 0.36;"></div>
          <div class="agy-chill-scrim"></div>
          <div class="agy-chill-card">
            <div class="agy-type-line"><span class="agy-type-text">&gt; antigravity --ready<span class="agy-type-mask"></span></span><span class="agy-type-cursor"></span></div>
            <div class="agy-chill-sub" style="font-family: ui-monospace, monospace; font-size: 11px;">loading workspace session...</div>
          </div>
        `;
      } else if (bootPreset === 'aurora') {
        stageMarkup = `
          <div class="agy-chill-bg"></div>
          <div class="agy-aurora-band"></div>
          <div class="agy-chill-scrim"></div>
          <div class="agy-chill-card">
            <img class="agy-chill-icon" src="${iconColorUrl}" alt="" />
            <div class="agy-chill-title">ANTIGRAVITY</div>
            <div class="agy-chill-sub">aurora drift &middot; calm session</div>
            <div class="agy-chill-track"><div class="agy-chill-fill"></div></div>
          </div>
        `;
      } else if (bootPreset === 'vinyl') {
        stageMarkup = `
          <div class="agy-chill-bg"></div>
          <div class="agy-chill-scrim"></div>
          <div class="agy-chill-card">
            <div class="agy-vinyl-disc"><div class="agy-vinyl-label"><div class="agy-vinyl-hole"></div></div></div>
            <div class="agy-chill-title">ANTIGRAVITY</div>
            <div class="agy-chill-sub">lo-fi session &middot; side A</div>
            <div class="agy-chill-track"><div class="agy-chill-fill"></div></div>
          </div>
        `;
      } else {
        stageMarkup = `
          <div class="agy-chill-bg"></div>
          <div class="agy-chill-scrim"></div>
          <div class="agy-chill-card">
            ${isMinimal ? '' : `<img class="agy-chill-icon" src="${iconColorUrl}" alt="" />`}
            <div class="agy-chill-title">ANTIGRAVITY</div>
            ${isMinimal ? '' : `<div class="agy-chill-sub">no rush &middot; take it slow</div>`}
            <div class="agy-chill-track"><div class="agy-chill-fill"></div></div>
          </div>
        `;
      }

      const overlay = document.createElement('div');
      overlay.id = 'agy-boot-overlay';
      overlay.innerHTML = `
        ${stageMarkup}
        <button id="agy-boot-skip" class="agy-chill-skip" type="button">SKIP</button>
      `;
      document.body.appendChild(overlay);
      window.__AGY_BOOT_TIMERS__ = [];
      window.__AGY_BOOT_FINISHED__ = false;

      // Play one random Ryo v3 boot voice clip cleanly, respecting Master Voice Volume
      try {
        stopBootAudio();
        const rawVol = (() => {
          try {
            const ls = localStorage.getItem('agy_task_voice_vol_v3');
            if (ls !== null && ls !== '') return Number(ls);
          } catch (e) {}
          return Number(st.taskVoiceVol);
        })();
        const bootVol = Math.max(0, Math.min(1, (Number.isFinite(rawVol) ? rawVol : 85) / 100));
        if (bootVol > 0) {
          const pick = Math.floor(Math.random() * 4) + 1;
          const audio = new Audio(voiceUrls[pick]);
          audio.volume = bootVol;
          window.__AGY_BOOT_AUDIO__ = audio;
          audio.play().catch(() => {});
        }
      } catch (e) {}

      const finishChill = (instant = false) => {
        clearBootTimers();
        window.__AGY_BOOT_FINISHED__ = true;
        if (instant) {
          stopBootAudio();
          teardownBootOverlay();
          scheduleRevealWhenReady(false);
          return;
        }
        overlay.classList.add('done');
        scheduleRevealWhenReady(false);
        window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
          if (overlay.isConnected) overlay.remove();
          const stEl = document.getElementById('agy-boot-styles');
          if (stEl) stEl.remove();
        }, 600));
      };

      const skipBtn = overlay.querySelector('#agy-boot-skip');
      if (skipBtn) skipBtn.addEventListener('click', () => finishChill(true));
      window.__AGY_BOOT_KEYDOWN__ = (e) => {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          finishChill(true);
        }
      };
      window.addEventListener('keydown', window.__AGY_BOOT_KEYDOWN__, true);
      window.__AGY_BOOT_TIMERS__.push(setTimeout(() => finishChill(false), totalMs));
      window.__AGY_BOOT_PLAYED__ = true;
      return;
    }

    const bootStyle = document.createElement('style');
    bootStyle.id = 'agy-boot-styles';
    bootStyle.textContent = `
      #agy-boot-overlay {
        position: fixed;
        inset: 0;
        z-index: 2147483000;
        background: #000000;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 22px 30px;
        font-family: ui-monospace, 'JetBrains Mono', 'Cascadia Mono', Consolas, monospace;
        color: #f4f4f5;
        overflow: hidden;
        transition: background-color 0.6s ease, opacity 0.65s ease;
        user-select: none;
      }
      #agy-boot-overlay.hud-mode { background: #050507; }
      #agy-boot-overlay.done { opacity: 0; pointer-events: none; }
      #agy-boot-overlay.done.instant { display: none; transition: none; }

      #agy-boot-overlay .agy-boot-starfield {
        position: absolute;
        inset: -8px;
        z-index: 0;
        background: url("${starfieldUrl}") center center / cover no-repeat;
        opacity: 0;
        will-change: opacity;
        transition: opacity 0.65s ease;
        pointer-events: none;
      }
      #agy-boot-overlay.hud-mode .agy-boot-starfield { opacity: 0.55; }
      #agy-boot-overlay .agy-boot-vignette {
        position: absolute;
        inset: 0;
        z-index: 0;
        background: radial-gradient(circle at 50% 48%, rgba(4,4,6,0.25) 20%, rgba(4,4,6,0.74) 100%);
        opacity: 0;
        transition: opacity 0.85s ease;
        pointer-events: none;
      }
      #agy-boot-overlay.hud-mode .agy-boot-vignette { opacity: 1; }
      #agy-boot-overlay .agy-splash-sheen {
        position: absolute;
        inset: -30%;
        z-index: 3;
        pointer-events: none;
        transform: translateX(-85%);
        background: linear-gradient(112deg, transparent 38%, rgba(255,255,255,0.06) 48%, rgba(255,255,255,0.14) 50%, rgba(255,255,255,0.05) 52%, transparent 62%);
      }
      #agy-boot-overlay .agy-splash-sheen.run { animation: agyDiagSheen 1.25s cubic-bezier(0.25,0.1,0.25,1) forwards; }
      @keyframes agyDiagSheen { from { transform: translateX(-85%); } to { transform: translateX(85%); } }

      #agy-boot-overlay .agy-hud-scanline {
        position: absolute; top: 0; left: 0; right: 0; height: 46px; z-index: 4; pointer-events: none; opacity: 0;
        background: linear-gradient(180deg, transparent, rgba(255,255,255,0.08), transparent);
        will-change: transform, opacity;
      }
      #agy-boot-overlay .agy-hud-scanline.sweep { animation: agyHudScan 0.85s ease-out forwards; }
      @keyframes agyHudScan {
        0% { transform: translate3d(0, 8vh, 0); opacity: 0; }
        25% { opacity: 1; }
        100% { transform: translate3d(0, 92vh, 0); opacity: 0; }
      }

      #agy-flash-curtain {
        position: fixed;
        inset: 0;
        z-index: 2147483001;
        pointer-events: none;
        opacity: 0;
        background: radial-gradient(circle at 82% 85%, rgba(255,255,255,0.96) 0%, rgba(212,212,216,0.78) 48%, rgba(161,161,170,0.55) 100%);
      }
      #agy-flash-curtain.burst { animation: agyFlashBurst 1.15s cubic-bezier(0.22,1,0.36,1) forwards; }
      @keyframes agyFlashBurst { 0% { opacity: 0; } 28% { opacity: 0.92; } 100% { opacity: 0; } }

      #agy-boot-overlay .agy-boot-header,
      #agy-boot-overlay .agy-boot-footer {
        position: relative; z-index: 5; display: flex; justify-content: space-between;
        font-size: 10.5px; letter-spacing: 0.14em; color: #71717a; opacity: 0; transition: opacity 0.45s ease;
      }
      #agy-boot-overlay .agy-boot-header { align-items: flex-start; }
      #agy-boot-overlay .agy-boot-footer { align-items: center; padding-bottom: 18px; }
      #agy-boot-overlay.hud-mode .agy-boot-header,
      #agy-boot-overlay.hud-mode .agy-boot-footer { opacity: 1; }

      #agy-boot-overlay .agy-boot-brand { display: flex; flex-direction: column; gap: 3px; }
      #agy-boot-overlay .agy-boot-brand strong {
        font-size: 14px; color: #ffffff; letter-spacing: 0.16em;
        font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; font-weight: 700;
      }
      #agy-boot-overlay .agy-boot-brand .sub-line { font-size: 9px; color: #71717a; letter-spacing: 0.22em; }
      #agy-boot-overlay .agy-boot-rev { margin-top: 10px; font-size: 9.5px; color: #52525b; display: flex; align-items: center; gap: 8px; }
      #agy-boot-overlay .agy-boot-rev .blue-rev { color: #60a5fa; }

      #agy-boot-overlay .agy-boot-skip {
        cursor: pointer; background: transparent; border: none; color: #71717a;
        padding: 4px 8px; font-family: inherit; font-size: 10.5px; letter-spacing: 0.16em; transition: color 0.15s ease;
      }
      #agy-boot-overlay .agy-boot-skip:hover { color: #ffffff; }

      #agy-boot-overlay .agy-boot-stage-wrap {
        position: relative; z-index: 5; flex: 1; display: flex; align-items: center; justify-content: center;
      }
      #agy-boot-overlay .agy-boot-stage {
        display: none; flex-direction: column; align-items: center; text-align: center; max-width: 560px; width: 100%;
      }
      #agy-boot-overlay .agy-boot-stage.active { display: flex; }

      #agy-boot-overlay .agy-stagger-char {
        display: inline-block; opacity: 0; transform: translateY(2px); filter: blur(1.5px);
        animation: agyCharFadeIn 0.24s cubic-bezier(0.22,1,0.36,1) forwards;
      }
      #agy-boot-overlay .agy-stagger-space { display: inline-block; width: 0.32em; }
      @keyframes agyCharFadeIn { to { opacity: 1; transform: translateY(0); filter: blur(0); } }
      #agy-boot-overlay .wipe-out { opacity: 0; transition: opacity 0.28s ease; }
      #agy-boot-overlay .stage-fade-out { opacity: 0 !important; transform: scale(1.06); transition: opacity 0.58s ease, transform 0.58s cubic-bezier(0.22,1,0.36,1); }
      #agy-boot-overlay .agy-welcome-reveal { opacity: 0; transform: translateY(6px); animation: agyWelcomeIn 0.48s cubic-bezier(0.22,1,0.36,1) forwards; }
      @keyframes agyWelcomeIn { to { opacity: 1; transform: translateY(0); } }

      #agy-boot-overlay .agy-splash-logo {
        width: 68px; height: 68px; object-fit: contain; margin-bottom: 16px; opacity: 0;
        filter: drop-shadow(0 0 22px rgba(255,255,255,0.18)); animation: agySplashFade 2.5s ease forwards;
      }
      #agy-boot-overlay .agy-splash-wordmark {
        font-family: 'Segoe UI', system-ui, sans-serif; font-size: 15px; font-weight: 700; letter-spacing: 0.42em;
        color: #ffffff; margin-bottom: 5px; opacity: 0; animation: agySplashFade 2.5s ease 0.15s forwards;
      }
      #agy-boot-overlay .agy-splash-caption {
        font-size: 9px; letter-spacing: 0.36em; color: #71717a; opacity: 0; animation: agySplashFade 2.5s ease 0.25s forwards;
      }
      @keyframes agySplashFade {
        0% { opacity: 0; transform: scale(0.95); }
        20% { opacity: 1; transform: scale(1); }
        76% { opacity: 1; }
        100% { opacity: 0; }
      }

      #agy-boot-overlay .agy-hud-title {
        font-family: 'Segoe UI', system-ui, sans-serif; font-size: 26px; font-weight: 400; letter-spacing: 0.22em; color: #f4f4f5;
      }
      #agy-boot-overlay .agy-hud-subtitle { font-size: 10.5px; letter-spacing: 0.38em; color: #8c8c94; margin-bottom: 30px; }
      #agy-boot-overlay .agy-hud-btn {
        position: relative; overflow: hidden; cursor: pointer; background: rgba(255,255,255,0.03);
        border: 1px solid rgba(255,255,255,0.34); color: #e4e4e7; padding: 9px 26px;
        font-family: inherit; font-size: 11px; letter-spacing: 0.2em; transition: border-color 0.2s ease, color 0.2s ease;
      }
      #agy-boot-overlay .agy-hud-btn::before {
        content: ''; position: absolute; inset: 0; background: #ffffff; transform: scaleX(0); transform-origin: left center;
        transition: transform 0.28s cubic-bezier(0.22,1,0.36,1); z-index: 0;
      }
      #agy-boot-overlay .agy-hud-btn span { position: relative; z-index: 1; }
      #agy-boot-overlay .agy-hud-btn:hover::before,
      #agy-boot-overlay .agy-hud-btn.triggered::before { transform: scaleX(1); }
      #agy-boot-overlay .agy-hud-btn:hover,
      #agy-boot-overlay .agy-hud-btn.triggered { color: #000000; border-color: #ffffff; }
      #agy-boot-overlay .agy-hud-hint { margin-top: 12px; font-size: 9.5px; color: #52525b; letter-spacing: 0.14em; }

      #agy-boot-overlay .agy-id-table { width: 290px; padding: 12px 0; margin-bottom: 22px; display: flex; flex-direction: column; gap: 7px; font-size: 10.5px; }
      #agy-boot-overlay .agy-id-row { display: flex; justify-content: space-between; align-items: center; }
      #agy-boot-overlay .agy-id-row span:first-child { color: #52525b; letter-spacing: 0.14em; }
      #agy-boot-overlay .agy-id-row span:last-child { color: #f4f4f5; font-weight: 600; letter-spacing: 0.16em; }

      #agy-boot-overlay .agy-icon-morph-box { position: relative; width: 112px; height: 112px; margin: 8px 0 14px; display: flex; align-items: center; justify-content: center; }
      #agy-boot-overlay .agy-icon-outline-svg { position: absolute; inset: 0; width: 100%; height: 100%; transition: opacity 0.45s ease; }
      #agy-boot-overlay .agy-icon-outline-svg.fade-stroke { opacity: 0; }
      #agy-boot-overlay .agy-icon-outline-path { fill: none; stroke: url(#agyBootStrokeGrad); stroke-width: 3.2; stroke-linecap: round; stroke-linejoin: round; filter: drop-shadow(0 0 6px rgba(255,255,255,0.28)); }
      #agy-boot-overlay .agy-icon-outline-path.trace { animation: agyTraceOutline 1.05s cubic-bezier(0.35,0.05,0.25,1) forwards; }
      @keyframes agyTraceOutline { to { stroke-dashoffset: 0; } }
      #agy-boot-overlay .agy-icon-color-fill {
        position: absolute; inset: 0; width: 100%; height: 100%; display: block; object-fit: fill;
        clip-path: inset(85% 0 0 0); opacity: 0;
        transition: clip-path 1.05s cubic-bezier(0.35,0.05,0.25,1), opacity 0.12s ease, filter 0.45s ease;
      }
      #agy-boot-overlay .agy-icon-color-fill.filled { clip-path: inset(13% 0 0 0); opacity: 1; filter: drop-shadow(0 0 14px rgba(59,130,246,0.28)); }

      #agy-boot-overlay .agy-dot-grid-small { font-size: 10px; letter-spacing: 0.48em; color: #52525b; line-height: 1.8; }
      #agy-boot-overlay .agy-hex-column {
        position: absolute; right: 36px; top: 50%; transform: translateY(-50%); font-size: 9.5px; line-height: 1.85;
        color: rgba(255,255,255,0.24); letter-spacing: 0.16em; text-align: right; pointer-events: none; opacity: 0; transition: opacity 0.3s ease;
      }
      #agy-boot-overlay .agy-hex-column.visible { opacity: 1; }

      #agy-boot-overlay .agy-verify-ring-stage { position: relative; width: 390px; height: 390px; display: flex; align-items: center; justify-content: center; }
      #agy-boot-overlay .agy-arc-svg { position: absolute; inset: 0; width: 100%; height: 100%; animation: agySpinCW 4.2s linear infinite; }
      #agy-boot-overlay .agy-arc-svg-inner { position: absolute; inset: 28px; width: calc(100% - 56px); height: calc(100% - 56px); animation: agySpinCCW 5.5s linear infinite; }
      #agy-boot-overlay .agy-orbit-dots { position: absolute; inset: 42px; border-radius: 50%; animation: agySpinCW 3.4s linear infinite; }
      #agy-boot-overlay .agy-orbit-dot { position: absolute; width: 4px; height: 4px; border-radius: 50%; background: #60a5fa; }
      #agy-boot-overlay .agy-orbit-dot.w { background: #ffffff; width: 3px; height: 3px; }
      @keyframes agySpinCW { to { transform: rotate(360deg); } }
      @keyframes agySpinCCW { to { transform: rotate(-360deg); } }

      #agy-boot-overlay .agy-welcome-eyebrow { font-size: 16px; font-weight: 700; letter-spacing: 0.26em; color: #f4f4f5; margin-bottom: 10px; }
      #agy-boot-overlay .agy-welcome-solid-box {
        background: #ffffff; color: #050505; padding: 4px 18px; font-family: 'Segoe UI', system-ui, sans-serif;
        font-size: 17px; font-weight: 800; letter-spacing: 0.16em; margin-bottom: 22px; box-shadow: 0 0 28px rgba(255,255,255,0.22);
      }
      #agy-boot-overlay .agy-welcome-flare-wrap { position: relative; width: 260px; height: 58px; display: flex; align-items: center; justify-content: center; margin-bottom: 10px; }
      #agy-boot-overlay .agy-welcome-flare-wrap img { width: 46px; height: 46px; object-fit: contain; position: relative; z-index: 2; }

      #agy-boot-overlay .agy-bottom-progress-track {
        position: absolute; left: 50%; transform: translateX(-50%); width: 33.33vw; max-width: 440px;
        bottom: 4px; height: 2px; background: rgba(255,255,255,0.12);
      }
      #agy-boot-overlay .agy-bottom-progress-bar { width: 0%; height: 100%; background: #ffffff; transition: width 0.55s cubic-bezier(0.22,1,0.36,1); }
      #agy-boot-overlay .agy-eq-bars { display: inline-flex; align-items: flex-end; gap: 2px; height: 11px; margin-right: 10px; }
      #agy-boot-overlay .agy-eq-bars span { width: 2px; background: #60a5fa; animation: agyEqPulse 0.9s ease-in-out infinite alternate; }
      #agy-boot-overlay .agy-eq-bars span:nth-child(2) { animation-delay: 0.2s; }
      #agy-boot-overlay .agy-eq-bars span:nth-child(3) { animation-delay: 0.4s; }
      @keyframes agyEqPulse { from { height: 3px; opacity: 0.45; } to { height: 11px; opacity: 1; } }
    `;
    document.head.appendChild(bootStyle);

    const flashCurtain = document.createElement('div');
    flashCurtain.id = 'agy-flash-curtain';
    document.body.appendChild(flashCurtain);

    const overlay = document.createElement('section');
    overlay.id = 'agy-boot-overlay';
    overlay.setAttribute('aria-label', 'Boot Sequence');
    overlay.innerHTML = `
      <div class="agy-boot-starfield"></div>
      <div class="agy-boot-vignette"></div>
      <div class="agy-splash-sheen" id="agy-splash-sheen"></div>
      <div class="agy-hud-scanline" id="agy-hud-scanline"></div>

      <header class="agy-boot-header">
        <div class="agy-boot-brand">
          <strong>ANTIGRAVITY</strong>
          <span class="sub-line">SYNTHESIZE INTELLIGENCE</span>
          <div class="agy-boot-rev">
            <span>REV 0.1.9</span>
            <span>•</span>
            <span class="blue-rev" id="agy-hud-clock">WEB PROFILE 00:00:00</span>
          </div>
        </div>
        <button class="agy-boot-skip" id="agy-boot-skip" type="button">SKIP ▸</button>
      </header>

      <div class="agy-boot-stage-wrap">
        <div class="agy-boot-stage active" id="agy-stage-0">
          <img class="agy-splash-logo" id="agy-splash-logo" src="${iconColorUrl}" alt="Antigravity" />
          <div class="agy-splash-wordmark">ANTIGRAVITY</div>
          <div class="agy-splash-caption">SYNTHESIZE INTELLIGENCE</div>
        </div>

        <div class="agy-boot-stage" id="agy-stage-1">
          <div style="margin-bottom:6px"><span class="agy-hud-title" data-stagger="26">ACCESS PERMISSION</span></div>
          <div class="agy-hud-subtitle" data-stagger="14">AUTHORIZATION REQUIRED</div>
          <button class="agy-hud-btn" id="agy-btn-grant" type="button">
            <span>GRANT ACCESS</span>
          </button>
          <div class="agy-hud-hint">Press Enter / Space or click the button to continue</div>
        </div>

        <div class="agy-boot-stage" id="agy-stage-2">
          <div style="margin-bottom:6px"><span class="agy-hud-title" data-stagger="26">IDENTITY VERIFICATION</span></div>
          <div class="agy-hud-subtitle" data-stagger="14">OPERATOR CLEARANCE</div>
          <div class="agy-id-table">
            <div class="agy-id-row"><span>OPERATOR</span><span>SENSEI</span></div>
            <div class="agy-id-row"><span>OPERATOR UID</span><span>0042</span></div>
            <div class="agy-id-row"><span>CLEARANCE LEVEL</span><span>∞</span></div>
          </div>
          <button class="agy-hud-btn" id="agy-btn-confirm" type="button">
            <span>CONFIRM IDENTITY</span>
          </button>
          <div class="agy-hud-hint">Press Enter / Space or click the button to confirm</div>
        </div>

        <div class="agy-boot-stage" id="agy-stage-morph">
          <div style="margin-bottom:6px"><span class="agy-hud-title" id="agy-morph-title" data-stagger="16">PROCESSING REQUEST</span></div>
          <div class="agy-hud-subtitle" id="agy-morph-sub" data-stagger="10" style="margin-bottom:10px">ACCESS REQUEST RECEIVED</div>
          <div class="agy-icon-morph-box">
            <svg class="agy-icon-outline-svg" id="agy-icon-outline-svg" viewBox="0 0 256 256">
              <defs>
                <linearGradient id="agyBootStrokeGrad" x1="10%" y1="90%" x2="88%" y2="12%">
                  <stop offset="0%" stop-color="#3b82f6" />
                  <stop offset="38%" stop-color="#22c55e" />
                  <stop offset="68%" stop-color="#f59e0b" />
                  <stop offset="86%" stop-color="#ef4444" />
                  <stop offset="100%" stop-color="#3b82f6" />
                </linearGradient>
              </defs>
              <path
                id="agy-boot-outline-path"
                class="agy-icon-outline-path"
                d="M 116.50,42.00 Q 111.00,44.00 105.00,49.50 Q 99.00,55.00 94.00,64.00 Q 89.00,73.00 74.50,119.50 Q 60.00,166.00 53.50,178.00 Q 47.00,190.00 40.00,198.00 Q 33.00,206.00 32.50,209.00 Q 32.00,212.00 34.00,213.50 Q 36.00,215.00 39.00,215.00 Q 42.00,215.00 49.00,211.00 Q 56.00,207.00 64.50,198.00 Q 73.00,189.00 82.50,173.00 Q 92.00,157.00 98.00,149.50 Q 104.00,142.00 110.00,138.50 Q 116.00,135.00 125.50,134.50 Q 135.00,134.00 141.50,137.00 Q 148.00,140.00 152.50,144.50 Q 157.00,149.00 169.00,168.50 Q 181.00,188.00 187.50,195.50 Q 194.00,203.00 200.50,208.00 Q 207.00,213.00 210.00,214.00 Q 213.00,215.00 216.50,214.50 Q 220.00,214.00 221.00,213.00 Q 222.00,212.00 221.50,208.50 Q 221.00,205.00 212.00,194.00 Q 203.00,183.00 197.00,170.00 Q 191.00,157.00 182.50,127.00 Q 174.00,97.00 166.50,78.50 Q 159.00,60.00 153.50,53.50 Q 148.00,47.00 144.00,44.50 Q 140.00,42.00 131.00,41.00 Q 122.00,40.00 116.50,42.00 Z"
              />
            </svg>
            <img id="agy-boot-color-fill" class="agy-icon-color-fill" src="${iconColorUrl}" alt="Antigravity" />
          </div>
          <div class="agy-dot-grid-small">ANTIGRAVITY<br />· · · · · · · · · ·</div>
        </div>

        <div class="agy-boot-stage" id="agy-stage-5">
          <div class="agy-verify-ring-stage">
            <svg class="agy-arc-svg" viewBox="0 0 320 320">
              <circle cx="160" cy="160" r="146" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-dasharray="430 140 160 220" stroke-linecap="round" />
              <circle cx="160" cy="14" r="4.5" fill="#ffffff" />
            </svg>
            <svg class="agy-arc-svg-inner" viewBox="0 0 264 264">
              <circle cx="132" cy="132" r="122" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1" stroke-dasharray="6 10" />
            </svg>
            <div class="agy-orbit-dots">
              <div class="agy-orbit-dot" style="top:12%;left:32%"></div>
              <div class="agy-orbit-dot w" style="top:28%;right:14%"></div>
              <div class="agy-orbit-dot" style="bottom:18%;left:22%"></div>
              <div class="agy-orbit-dot w" style="bottom:24%;right:28%"></div>
            </div>
            <div>
              <div class="agy-hud-title" data-stagger="24" style="font-size:17px;letter-spacing:0.1em;margin-bottom:6px">COMPLETE · AUTHENTICATED</div>
              <div class="agy-hud-subtitle" data-stagger="14" style="margin-bottom:0;font-size:9px;letter-spacing:0.24em">READ COMPLETE · VERIFIED</div>
            </div>
          </div>
        </div>

        <div class="agy-boot-stage" id="agy-stage-6">
          <div class="agy-welcome-eyebrow" data-stagger="28">WELCOME TO</div>
          <div class="agy-welcome-solid-box agy-welcome-reveal" style="animation-delay:240ms">ANTIGRAVITY</div>
          <div class="agy-welcome-flare-wrap agy-welcome-reveal" style="animation-delay:360ms">
            <img src="${iconColorUrl}" alt="Antigravity" />
          </div>
          <div class="agy-dot-grid-small agy-welcome-reveal" style="margin-bottom:8px;animation-delay:460ms">A N T I G R A V I T Y</div>
          <div class="agy-hud-hint agy-welcome-reveal" style="color:#a1a1aa;letter-spacing:0.2em;animation-delay:540ms">WELCOME, SENSEI • SESSION READY</div>
        </div>
      </div>

      <div class="agy-hex-column" id="agy-hex-column"></div>

      <footer class="agy-boot-footer">
        <div style="display:flex;align-items:center">
          <div class="agy-eq-bars"><span></span><span></span><span></span></div>
          <span id="agy-boot-step-label">[ 01 / 06 ] AUTHORIZATION</span>
        </div>
        <span id="agy-boot-status-bottom">AWAITING OPERATOR CONSENT</span>
        <span>ID CONFIRMED : 0042</span>
        <div class="agy-bottom-progress-track">
          <div class="agy-bottom-progress-bar" id="agy-bottom-progress"></div>
        </div>
      </footer>
    `;
    document.body.appendChild(overlay);

    const splashSheen = document.getElementById('agy-splash-sheen');
    const hudScanline = document.getElementById('agy-hud-scanline');
    const stepLabel = document.getElementById('agy-boot-step-label');
    const statusBottom = document.getElementById('agy-boot-status-bottom');
    const bottomProgress = document.getElementById('agy-bottom-progress');
    const hexColumn = document.getElementById('agy-hex-column');
    const hudClock = document.getElementById('agy-hud-clock');
    const morphTitle = document.getElementById('agy-morph-title');
    const morphSub = document.getElementById('agy-morph-sub');
    const iconOutlineSvg = document.getElementById('agy-icon-outline-svg');
    const outlinePath = document.getElementById('agy-boot-outline-path');
    const colorFillImg = document.getElementById('agy-boot-color-fill');
    let outlineTotalLen = 673;
    try {
      outlineTotalLen = Math.ceil((outlinePath && outlinePath.getTotalLength()) || 673);
    } catch (e) {
      outlineTotalLen = 673;
    }
    outlinePath.style.strokeDasharray = `${outlineTotalLen}`;
    outlinePath.style.strokeDashoffset = `${outlineTotalLen}`;

    let currentStage = 0;
    let bootActx = null;
    const bootStartMs = performance.now();

    function playClickSfx(freq = 640, dur = 0.06, vol = 0.045) {
      try {
        bootActx = bootActx || new (window.AudioContext || window.webkitAudioContext)();
        if (bootActx.state === 'suspended') bootActx.resume();
        const osc = bootActx.createOscillator();
        const g = bootActx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, bootActx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.45, bootActx.currentTime + dur);
        g.gain.setValueAtTime(vol, bootActx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, bootActx.currentTime + dur);
        osc.connect(g);
        g.connect(bootActx.destination);
        osc.start();
        osc.stop(bootActx.currentTime + dur);
      } catch (e) {}
    }

    function playTawaVoice(slotNum) {
      stopBootAudio();
      const src = voiceUrls[slotNum];
      if (!src) return;
      try {
        const rawVol = (() => {
          try {
            const ls = localStorage.getItem('agy_task_voice_vol_v3');
            if (ls !== null && ls !== '') return Number(ls);
          } catch (e) {}
          return Number(st.taskVoiceVol);
        })();
        const bootVol = Math.max(0, Math.min(1, (Number.isFinite(rawVol) ? rawVol : 85) / 100));
        if (bootVol <= 0) return;
        const audio = new Audio(src);
        audio.volume = bootVol;
        window.__AGY_BOOT_AUDIO__ = audio;
        audio.play().catch(() => {});
      } catch (e) {}
    }

    function triggerScanline() {
      hudScanline.classList.remove('sweep');
      void hudScanline.offsetWidth;
      hudScanline.classList.add('sweep');
    }

    function startHexStream(active) {
      if (window.__AGY_BOOT_HEX__) {
        clearInterval(window.__AGY_BOOT_HEX__);
        window.__AGY_BOOT_HEX__ = null;
      }
      hexColumn.classList.toggle('visible', active);
      if (!active) return;
      const gen = () => {
        const lines = [];
        for (let i = 0; i < 6; i++) {
          const val = Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, '0');
          lines.push(`0x${val} :: READ`);
        }
        hexColumn.innerHTML = lines.join('<br>');
      };
      gen();
      window.__AGY_BOOT_HEX__ = setInterval(gen, 110);
    }

    function applyCharStagger(el, stepMs = 24, baseDelayMs = 0) {
      if (!el) return;
      const raw = el.dataset.rawText || el.textContent.trim();
      el.dataset.rawText = raw;
      el.innerHTML = '';
      Array.from(raw).forEach((ch, idx) => {
        if (ch === ' ') {
          const sp = document.createElement('span');
          sp.className = 'agy-stagger-space';
          el.appendChild(sp);
        } else {
          const span = document.createElement('span');
          span.className = 'agy-stagger-char';
          span.textContent = ch;
          span.style.animationDelay = `${baseDelayMs + idx * stepMs}ms`;
          el.appendChild(span);
        }
      });
    }

    function showStage(idx, withCharAnim = true) {
      currentStage = idx;
      const ids = ['agy-stage-0', 'agy-stage-1', 'agy-stage-2', 'agy-stage-morph', 'agy-stage-morph', 'agy-stage-5', 'agy-stage-6'];
      const targetId = ids[idx];
      ['agy-stage-0', 'agy-stage-1', 'agy-stage-2', 'agy-stage-morph', 'agy-stage-5', 'agy-stage-6'].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.remove('wipe-out', 'stage-fade-out');
        el.classList.toggle('active', id === targetId);
      });
      if (withCharAnim && idx > 0) {
        const activeEl = document.getElementById(targetId);
        if (activeEl) {
          activeEl.querySelectorAll('[data-stagger]').forEach((el, tIdx) => {
            applyCharStagger(el, parseInt(el.getAttribute('data-stagger') || '24', 10), tIdx * 90);
          });
        }
      }
      const meta = [
        ['[ 00 / 04 ] INITIALIZING', 'LOADING KERNEL...', 12],
        ['[ 01 / 04 ] AUTHORIZATION', 'AWAITING OPERATOR CONSENT', 24],
        ['[ 02 / 04 ] IDENTITY CHECK', 'UID 0042 / LEVEL ∞ READY', 42],
        ['[ 01 / 04 ] ACCESS VECTOR', 'SYNCHRONIZING NEURAL CORE', 35],
        ['[ 02 / 04 ] PERMISSION STREAM', 'STREAMING CLEARANCE KEYS', 60],
        ['[ 03 / 04 ] VERIFY', 'PERMISSION AUTHORIZED', 85],
        ['[ 04 / 04 ] WELCOME', 'SENSEI SESSION ACTIVE', 100]
      ];
      stepLabel.textContent = meta[idx][0];
      statusBottom.textContent = meta[idx][1];
      bottomProgress.style.width = `${meta[idx][2]}%`;
    }

    function finishBoot(instant = false) {
      clearBootTimers();
      startHexStream(false);
      window.__AGY_BOOT_FINISHED__ = true;
      if (instant) {
        stopBootAudio();
        overlay.classList.add('done', 'instant');
        scheduleRevealWhenReady(false);
        return;
      }
      flashCurtain.classList.remove('burst');
      void flashCurtain.offsetWidth;
      flashCurtain.classList.add('burst');
      window.__AGY_BOOT_TIMERS__.push(
        setTimeout(() => {
          overlay.classList.add('done');
          scheduleRevealWhenReady(false);
          window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
            overlay.style.display = 'none';
          }, 700));
        }, 340)
      );
    }

    function runAutoSequenceAfterConfirm() {
      morphTitle.dataset.rawText = 'PROCESSING REQUEST';
      morphTitle.textContent = 'PROCESSING REQUEST';
      morphSub.dataset.rawText = 'ACCESS REQUEST RECEIVED';
      morphSub.textContent = 'ACCESS REQUEST RECEIVED';
      iconOutlineSvg.classList.remove('fade-stroke');
      colorFillImg.classList.remove('filled');
      outlinePath.classList.remove('trace');
      outlinePath.style.strokeDashoffset = String(outlineTotalLen);
      showStage(3, true);
      void outlinePath.offsetWidth;
      outlinePath.classList.add('trace');
      playClickSfx(520, 0.06, 0.045);

      let fillPhaseStarted = false;
      const startColorFillStage = () => {
        if (fillPhaseStarted || !overlay.isConnected || overlay.classList.contains('done')) return;
        fillPhaseStarted = true;

        // Fill immediately on stroke completion while swapping the caption concurrently
        morphTitle.dataset.rawText = 'VERIFYING CLEARANCE';
        morphTitle.textContent = 'VERIFYING CLEARANCE';
        morphSub.dataset.rawText = 'PERMISSION READ STARTED';
        morphSub.textContent = 'PERMISSION READ STARTED';
        showStage(4, true);
        startHexStream(true);
        void colorFillImg.offsetWidth;
        colorFillImg.classList.add('filled');
        playClickSfx(620, 0.05, 0.04);

        window.__AGY_BOOT_TIMERS__.push(setTimeout(() => iconOutlineSvg.classList.add('fade-stroke'), 520));

        window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
          startHexStream(false);
          showStage(5, true);
          triggerScanline();
          playClickSfx(780, 0.08, 0.05);
          playTawaVoice(3);
        }, 1250));

        window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
          const st5 = document.getElementById('agy-stage-5');
          if (st5) st5.classList.add('stage-fade-out');
        }, 2950));

        window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
          showStage(6, true);
          playClickSfx(880, 0.1, 0.045);
          playTawaVoice(4);
        }, 3620));

        window.__AGY_BOOT_TIMERS__.push(setTimeout(() => finishBoot(false), 5850));
      };

      outlinePath.addEventListener('animationend', startColorFillStage, { once: true });
      window.__AGY_BOOT_TIMERS__.push(setTimeout(startColorFillStage, 1080));
    }

    window.__AGY_BOOT_CLOCK__ = setInterval(() => {
      const sec = Math.floor((performance.now() - bootStartMs) / 1000);
      const mm = String(Math.floor(sec / 60)).padStart(2, '0');
      const ss = String(sec % 60).padStart(2, '0');
      hudClock.textContent = `WEB PROFILE 00:${mm}:${ss}`;
    }, 250);

    showStage(0, false);
    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      splashSheen.classList.remove('run');
      void splashSheen.offsetWidth;
      splashSheen.classList.add('run');
    }, 1050));

    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      overlay.classList.add('hud-mode');
      triggerScanline();
      runAutoSequenceAfterConfirm();
    }, 2600));

    document.getElementById('agy-btn-grant').addEventListener('click', (e) => {
      if (currentStage !== 1) return;
      e.currentTarget.classList.add('triggered');
      playClickSfx(680, 0.06, 0.05);
      playTawaVoice(1);
      const st1 = document.getElementById('agy-stage-1');
      window.__AGY_BOOT_TIMERS__.push(setTimeout(() => st1 && st1.classList.add('wipe-out'), 240));
      window.__AGY_BOOT_TIMERS__.push(setTimeout(() => showStage(2, true), 580));
    });

    document.getElementById('agy-btn-confirm').addEventListener('click', (e) => {
      if (currentStage !== 2) return;
      e.currentTarget.classList.add('triggered');
      playClickSfx(820, 0.06, 0.05);
      playTawaVoice(2);
      const st2 = document.getElementById('agy-stage-2');
      window.__AGY_BOOT_TIMERS__.push(setTimeout(() => st2 && st2.classList.add('wipe-out'), 240));
      window.__AGY_BOOT_TIMERS__.push(setTimeout(() => runAutoSequenceAfterConfirm(), 580));
    });

    document.getElementById('agy-boot-skip').addEventListener('click', () => finishBoot(true));

    window.__AGY_BOOT_KEYDOWN__ = (e) => {
      if (overlay.classList.contains('done')) return;
      if (e.key === 'Enter' || e.key === ' ') {
        if (currentStage === 1) {
          e.preventDefault();
          e.stopPropagation();
          const btn = document.getElementById('agy-btn-grant');
          if (btn) btn.click();
        } else if (currentStage === 2) {
          e.preventDefault();
          e.stopPropagation();
          const btn = document.getElementById('agy-btn-confirm');
          if (btn) btn.click();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        finishBoot(true);
      }
    };
    window.addEventListener('keydown', window.__AGY_BOOT_KEYDOWN__, true);
    window.__AGY_BOOT_PLAYED__ = true;
  }
  return mountBootSequence(forceReplay);
};
