/* ============================================================
   AUDIO-AMBIENT.JS
   - Cinematic Intro Overlay (first visit per session)
   - Web Audio API ambient generator (Greek-inspired pad/drone)
   - Floating music player widget
   - No audio file needed! (เสียงสร้างจาก Web Audio API)
   - EDIT: แทนที่ด้วย MP3 ของคุณโดยเปลี่ยน useFile = true ด้านล่าง
   ============================================================ */

(function () {
  'use strict';

  /* ═══════════════════════════════════════════
     CONFIG — แก้ตรงนี้ถ้าอยากใช้ไฟล์เพลง
  ═══════════════════════════════════════════ */
  const CONFIG = {
    useFile   : false,                    // true = ใช้ไฟล์ MP3, false = Web Audio API
    audioFile : 'assets/audio/ambient.mp3', // path ของไฟล์เพลง (ถ้า useFile = true)
    volume    : 0.22,                     // ระดับเสียงเริ่มต้น (0–1)
    fadeInSec : 3.5,                      // fade-in เมื่อเริ่มเล่น (วินาที)
    trackName : 'Greek Ambient',          // ชื่อเพลงบน player
    showIntroOnce: true,                  // true = แสดง Intro เฉพาะครั้งแรก
  };

  /* ═══════════════════════════════════════════
     STATE
  ═══════════════════════════════════════════ */
  let audioCtx     = null;
  let masterGain   = null;
  let nodes        = [];          // oscillators / source nodes
  let isPlaying    = false;
  let currentVol   = CONFIG.volume;
  let audioEl      = null;        // <audio> element (if useFile)
  let playerWidget = null;

  /* ═══════════════════════════════════════════
     WEB AUDIO API — Ambient Generator
     เสียง: 3 ชั้น
       1. Bass drone (55 Hz)  — deep rumble
       2. Mid pad (220, 330 Hz) — ethereal chord
       3. Shimmer (880 Hz + noise) — high sparkle
  ═══════════════════════════════════════════ */
  function buildAmbientGraph(ctx, dest) {
    const gainNodes = [];

    /* Helper: create OscNode with LFO modulation */
    function addOsc({ freq, type = 'sine', gain = 0.08, lfoRate = 0.05, lfoDepth = 1.5 }) {
      const osc   = ctx.createOscillator();
      const g     = ctx.createGain();
      const lfo   = ctx.createOscillator();
      const lfoG  = ctx.createGain();

      osc.type            = type;
      osc.frequency.value = freq;
      g.gain.value        = gain;

      lfo.type            = 'sine';
      lfo.frequency.value = lfoRate;
      lfoG.gain.value     = lfoDepth;

      lfo.connect(lfoG);
      lfoG.connect(osc.frequency);
      osc.connect(g);
      g.connect(dest);

      lfo.start();
      osc.start();
      gainNodes.push(osc, lfo);
      return g;
    }

    /* ── 1. Deep bass drone ── */
    addOsc({ freq: 54.8,  type: 'sine',     gain: 0.12, lfoRate: 0.04, lfoDepth: 0.8 });
    addOsc({ freq: 109.5, type: 'sine',     gain: 0.07, lfoRate: 0.07, lfoDepth: 1.2 });

    /* ── 2. Mid ethereal pad (A minor chord vibes) ── */
    addOsc({ freq: 220,   type: 'sine',     gain: 0.055, lfoRate: 0.06, lfoDepth: 1.8 });
    addOsc({ freq: 261.6, type: 'sine',     gain: 0.045, lfoRate: 0.09, lfoDepth: 1.5 });
    addOsc({ freq: 329.6, type: 'sine',     gain: 0.04,  lfoRate: 0.05, lfoDepth: 2.0 });

    /* ── 3. High shimmer (very quiet triangle harmonics) ── */
    addOsc({ freq: 880,   type: 'triangle', gain: 0.018, lfoRate: 0.13, lfoDepth: 3.0 });
    addOsc({ freq: 1320,  type: 'triangle', gain: 0.010, lfoRate: 0.17, lfoDepth: 2.5 });

    /* ── 4. Noise (pink-ish filtered) ── */
    const bufferSize = ctx.sampleRate * 2;
    const buffer     = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data       = buffer.getChannelData(0);
    let b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop   = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type            = 'lowpass';
    noiseFilter.frequency.value = 400;
    noiseFilter.Q.value         = 0.5;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.015;

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(dest);
    noiseSource.start();
    gainNodes.push(noiseSource);

    return gainNodes;
  }

  /* ═══════════════════════════════════════════
     START / STOP AUDIO
  ═══════════════════════════════════════════ */
  function startAudio() {
    if (isPlaying) return;
    isPlaying = true;

    if (CONFIG.useFile) {
      /* ── Use MP3 file ── */
      if (!audioEl) {
        audioEl       = new Audio(CONFIG.audioFile);
        audioEl.loop  = true;
        audioEl.volume = 0;
      }
      audioEl.play().catch(() => {});
      fadeVolumeTo(audioEl, CONFIG.volume, CONFIG.fadeInSec * 1000);
    } else {
      /* ── Web Audio API ── */
      if (!audioCtx) {
        audioCtx   = new (window.AudioContext || window.webkitAudioContext)();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0;
        masterGain.connect(audioCtx.destination);
        nodes = buildAmbientGraph(audioCtx, masterGain);
      } else if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      /* Fade in */
      masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
      masterGain.gain.linearRampToValueAtTime(
        CONFIG.volume,
        audioCtx.currentTime + CONFIG.fadeInSec
      );
    }

    updatePlayerUI(true);
  }

  function stopAudio(fadeSec = 1.5) {
    if (!isPlaying) return;
    isPlaying = false;

    if (CONFIG.useFile && audioEl) {
      fadeVolumeTo(audioEl, 0, fadeSec * 1000, () => audioEl.pause());
    } else if (audioCtx) {
      masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + fadeSec);
      setTimeout(() => audioCtx && audioCtx.suspend(), fadeSec * 1000);
    }

    updatePlayerUI(false);
  }

  function toggleAudio() {
    isPlaying ? stopAudio() : startAudio();
  }

  function setVolume(v) {
    currentVol = v;
    if (CONFIG.useFile && audioEl) {
      audioEl.volume = v;
    } else if (masterGain) {
      masterGain.gain.setTargetAtTime(v, audioCtx.currentTime, 0.2);
    }
  }

  /* Helper: fade <audio> element volume */
  function fadeVolumeTo(el, target, ms, cb) {
    const steps    = 40;
    const interval = ms / steps;
    const delta    = (target - el.volume) / steps;
    let   i        = 0;
    const t        = setInterval(() => {
      el.volume = Math.max(0, Math.min(1, el.volume + delta));
      i++;
      if (i >= steps) {
        clearInterval(t);
        el.volume = target;
        cb && cb();
      }
    }, interval);
  }

  /* ═══════════════════════════════════════════
     FLOATING MUSIC PLAYER WIDGET
  ═══════════════════════════════════════════ */
  function buildPlayerWidget() {
    const el = document.createElement('div');
    el.id    = 'musicPlayer';
    el.innerHTML = `
      <button id="mpToggle" class="mp-play" aria-label="Toggle music" title="Toggle music">
        <span class="mp-icon">▶</span>
      </button>
      <div class="mp-info" id="mpInfo">
        <div class="mp-track">${CONFIG.trackName}</div>
        <input type="range" class="mp-vol" id="mpVol"
               min="0" max="100" value="${Math.round(CONFIG.volume * 100)}"
               aria-label="Volume">
        <div class="mp-bar" id="mpBar">
          <div class="mp-bar-fill" id="mpBarFill"
               style="width:${CONFIG.volume * 100}%"></div>
        </div>
      </div>
    `;

    /* Styles */
    const style = document.createElement('style');
    style.textContent = `
      #musicPlayer {
        position: fixed;
        bottom: 88px; left: 28px;
        display: flex;
        align-items: center;
        gap: 12px;
        background: rgba(12,11,15,0.85);
        backdrop-filter: blur(16px);
        border: 1px solid rgba(201,168,76,0.2);
        border-radius: 40px;
        padding: 8px 16px 8px 8px;
        z-index: 990;
        transition: border-color 0.3s, box-shadow 0.3s;
        box-shadow: 0 4px 30px rgba(0,0,0,0.4);
        cursor: default;
      }
      #musicPlayer:hover {
        border-color: rgba(201,168,76,0.45);
        box-shadow: 0 6px 40px rgba(201,168,76,0.15);
      }

      .mp-play {
        width: 38px; height: 38px;
        border: none; border-radius: 50%;
        background: linear-gradient(135deg, #c9a84c, #7a5510);
        color: #0c0b0f;
        font-size: 0.85rem; font-weight: 700;
        cursor: none;
        transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.25s;
        display: flex; align-items: center; justify-content: center;
        flex-shrink: 0;
        box-shadow: 0 2px 12px rgba(201,168,76,0.35);
      }
      .mp-play:hover {
        transform: scale(1.12);
        box-shadow: 0 4px 20px rgba(201,168,76,0.6);
      }

      .mp-info {
        display: flex;
        flex-direction: column;
        gap: 5px;
        min-width: 120px;
      }

      .mp-track {
        font-family: 'Space Grotesk', 'Consolas', monospace;
        font-size: 0.72rem;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: #c9a84c;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* Custom volume range */
      .mp-vol {
        display: none; /* hidden — use bar instead */
      }

      .mp-bar {
        height: 3px;
        background: rgba(255,255,255,0.1);
        border-radius: 99px;
        cursor: none;
        position: relative;
        overflow: visible;
      }
      .mp-bar-fill {
        height: 100%;
        background: linear-gradient(to right, #c9a84c, #00d4ff);
        border-radius: 99px;
        transition: width 0.15s;
        pointer-events: none;
      }

      /* Equalizer bars animation when playing */
      .mp-eq {
        display: flex;
        gap: 2px;
        align-items: flex-end;
        height: 14px;
        margin-left: 4px;
        flex-shrink: 0;
      }
      .mp-eq-bar {
        width: 3px;
        background: #c9a84c;
        border-radius: 1px;
        transform-origin: bottom;
        animation: eq-dance 0.8s ease-in-out infinite;
      }
      .mp-eq-bar:nth-child(2) { animation-delay: 0.15s; }
      .mp-eq-bar:nth-child(3) { animation-delay: 0.3s; }
      @keyframes eq-dance {
        0%, 100% { transform: scaleY(0.3); }
        50%       { transform: scaleY(1.0); }
      }
      .mp-eq.paused .mp-eq-bar {
        animation-play-state: paused;
        transform: scaleY(0.3);
      }

      /* Ripple on play button when playing */
      @keyframes mp-ripple {
        0%   { box-shadow: 0 0 0 0 rgba(201,168,76,0.4); }
        100% { box-shadow: 0 0 0 14px rgba(201,168,76,0); }
      }
      .mp-play.playing {
        animation: mp-ripple 1.8s ease-out infinite;
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(el);

    /* EQ bars */
    const eq = document.createElement('div');
    eq.className = 'mp-eq paused';
    eq.id = 'mpEq';
    eq.innerHTML = `<div class="mp-eq-bar" style="height:10px"></div>
                    <div class="mp-eq-bar" style="height:14px"></div>
                    <div class="mp-eq-bar" style="height:8px"></div>`;
    el.appendChild(eq);

    /* Volume bar drag */
    const bar  = el.querySelector('#mpBar');
    let dragging = false;

    function setVolFromEvent(e) {
      const r  = bar.getBoundingClientRect();
      const t  = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      setVolDisplay(t);
      setVolume(t);
    }

    bar.addEventListener('mousedown', e => { dragging = true; setVolFromEvent(e); });
    document.addEventListener('mousemove', e => { if (dragging) setVolFromEvent(e); });
    document.addEventListener('mouseup', () => { dragging = false; });

    /* Play/pause */
    el.querySelector('#mpToggle').addEventListener('click', toggleAudio);

    playerWidget = el;
    return el;
  }

  function setVolDisplay(v) {
    const fill = document.getElementById('mpBarFill');
    if (fill) fill.style.width = (v * 100) + '%';
  }

  function updatePlayerUI(playing) {
    const btn  = document.getElementById('mpToggle');
    const icon = btn?.querySelector('.mp-icon');
    const eq   = document.getElementById('mpEq');

    if (btn)  btn.classList.toggle('playing', playing);
    if (icon) icon.textContent = playing ? '⏸' : '▶';
    if (eq)   eq.classList.toggle('paused', !playing);
  }

  /* ═══════════════════════════════════════════
     AUTO START & INIT
  ═══════════════════════════════════════════ */
  function autoStartAudio() {
    if (isPlaying) return;
    startAudio();

    /* Remove listeners after first start */
    document.removeEventListener('click', autoStartAudio);
    document.removeEventListener('scroll', autoStartAudio);
    document.removeEventListener('keydown', autoStartAudio);
  }

  document.addEventListener('DOMContentLoaded', () => {
    buildPlayerWidget();

    /* Listen for first interaction to auto-start audio smoothly */
    document.addEventListener('click', autoStartAudio, { once: true });
    document.addEventListener('scroll', autoStartAudio, { once: true, passive: true });
    document.addEventListener('keydown', autoStartAudio, { once: true });

    /* Show a subtle hint initially */
    if (!sessionStorage.getItem('portfolio_audio_hint_done')) {
      sessionStorage.setItem('portfolio_audio_hint_done', '1');
      const hint = document.createElement('div');
      hint.style.cssText = `
        position:fixed; bottom:88px; left:80px;
        font-family:'Space Grotesk',monospace;
        font-size:0.65rem; letter-spacing:0.12em;
        color:rgba(201,168,76,0.45); text-transform:uppercase;
        pointer-events:none; z-index:900;
        animation: fade-hint 4s ease 1.5s both;
      `;
      hint.textContent = '♪ Ambient audio starts on scroll';
      const ks = document.createElement('style');
      ks.textContent = `@keyframes fade-hint{0%,80%{opacity:1}100%{opacity:0}}`;
      document.head.appendChild(ks);
      document.body.appendChild(hint);
    }
  });

})();
