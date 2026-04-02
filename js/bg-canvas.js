/* ============================================================
   BG-CANVAS.JS — Animated Particle Constellation Background
   - Self-contained: injects its own <canvas> into body
   - Greek symbols as large "star" nodes
   - Constellation lines between nearby particles
   - Mouse parallax repulsion
   - Pulsing golden glow on nodes
   ============================================================ */

(function () {
  'use strict';

  /* ── Setup canvas ── */
  const canvas = document.createElement('canvas');
  canvas.id = 'bgCanvas';
  canvas.style.cssText = `
    position: fixed;
    top: 0; left: 0;
    width: 100%; height: 100%;
    z-index: -1;
    pointer-events: none;
  `;
  document.body.insertBefore(canvas, document.body.firstChild);

  const ctx = canvas.getContext('2d');

  /* ── State ── */
  let W, H;
  let particles  = [];
  let symbols    = [];
  let mouse      = { x: -9999, y: -9999 };
  let animId     = null;

  const GREEK     = ['Ω', 'Δ', 'Σ', 'Φ', 'Λ', 'Ξ', 'Π', 'Θ'];
  const GOLD      = '201,168,76';
  const CYAN      = '0,212,255';
  const PURPLE    = '120,80,210';
  const WHITE     = '255,255,255';

  /* ── Resize ── */
  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    initParticles();
    initSymbols();
  }

  /* ── Particles ── */
  function initParticles() {
    const count = Math.min(90, Math.floor(W * H / 13000));
    particles = [];
    for (let i = 0; i < count; i++) {
      const palette = Math.random();
      let color;
      if      (palette < 0.55) color = GOLD;
      else if (palette < 0.80) color = WHITE;
      else if (palette < 0.92) color = CYAN;
      else                      color = PURPLE;

      particles.push({
        x     : Math.random() * W,
        y     : Math.random() * H,
        vx    : (Math.random() - 0.5) * 0.35,
        vy    : (Math.random() - 0.5) * 0.35,
        size  : Math.random() * 1.8 + 0.4,
        color,
        alpha : Math.random() * 0.45 + 0.08,
        pulse : Math.random() * Math.PI * 2,
      });
    }
  }

  /* ── Greek symbol nodes ── */
  function initSymbols() {
    const count = Math.min(6, Math.floor(W / 220));
    symbols = [];
    for (let i = 0; i < count; i++) {
      symbols.push({
        x     : Math.random() * W,
        y     : Math.random() * H,
        vx    : (Math.random() - 0.5) * 0.12,
        vy    : (Math.random() - 0.5) * 0.12,
        glyph : GREEK[Math.floor(Math.random() * GREEK.length)],
        size  : Math.random() * 16 + 12,
        alpha : Math.random() * 0.07 + 0.03,
        pulse : Math.random() * Math.PI * 2,
      });
    }
  }

  /* ── Draw constellation lines ── */
  function drawConnections() {
    const MAX = 160;
    for (let i = 0; i < particles.length; i++) {
      const pi = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const pj  = particles[j];
        const dx  = pi.x - pj.x;
        const dy  = pi.y - pj.y;
        const d2  = dx * dx + dy * dy;
        if (d2 > MAX * MAX) continue;

        const alpha = (1 - Math.sqrt(d2) / MAX) * 0.12;
        ctx.strokeStyle = `rgba(${GOLD},${alpha})`;
        ctx.lineWidth   = 0.6;
        ctx.beginPath();
        ctx.moveTo(pi.x, pi.y);
        ctx.lineTo(pj.x, pj.y);
        ctx.stroke();
      }
    }
  }

  /* ── Animate ── */
  function animate() {
    /* Reset shadow so it doesn't leak into the background fill */
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';

    /* Create dreamy light trails instead of hard clear */
    ctx.fillStyle = 'rgba(12, 11, 15, 0.4)'; // match background color but partially transparent
    ctx.fillRect(0, 0, W, H);

    /* ── Draw Greek symbols ── */
    symbols.forEach(s => {
      s.vx *= 0.995;
      s.vy *= 0.995;
      s.x  += s.vx * 0.4; /* Slower */
      s.y  += s.vy * 0.4;
      s.pulse += 0.005; /* Slower pulse */
      if (s.x < -50)  s.x = W + 50;
      if (s.x > W + 50) s.x = -50;
      if (s.y < -50)  s.y = H + 50;
      if (s.y > H + 50) s.y = -50;

      const a = (s.alpha + Math.sin(s.pulse) * 0.015) * 0.7; /* Softer opacity */
      ctx.save();
      ctx.font      = `${s.size}px 'Cormorant Garamond', serif`;
      ctx.fillStyle = `rgba(${GOLD},${a})`;
      ctx.shadowColor = `rgba(${GOLD}, ${a * 2})`;
      ctx.shadowBlur = 10;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.glyph, s.x, s.y);
      ctx.restore();
    });

    /* ── Draw particles ── */
    particles.forEach(p => {
      /* Mouse repulsion (softer) */
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 150) {
        const force = (150 - dist) / 150;
        p.vx += (dx / dist) * force * 0.08; /* Much softer repulsion */
        p.vy += (dy / dist) * force * 0.08;
      }

      /* Speed limit + damping */
      p.vx = Math.max(-0.4, Math.min(0.4, p.vx)) * 0.995; /* Slower limit */
      p.vy = Math.max(-0.4, Math.min(0.4, p.vy)) * 0.995;

      p.x += p.vx * 0.6; /* Global slow down */
      p.y += p.vy * 0.6;
      p.pulse += 0.012;

      /* Wrap */
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;

      const a = Math.max(0, p.alpha + Math.sin(p.pulse) * 0.06) * 0.8;

      /* Dreamy Glow for gold/white particles */
      if ((p.color === GOLD || p.color === WHITE) && p.size > 1.0) {
        ctx.shadowColor = `rgba(${p.color},0.6)`;
        ctx.shadowBlur  = 15;
      } else {
        ctx.shadowBlur  = 0;
      }

      ctx.fillStyle = `rgba(${p.color},${a})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });

    /* Reset shadow before drawing connections to avoid glowing web */
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';
    drawConnections();
    animId = requestAnimationFrame(animate);
  }

  /* ── Events ── */
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }, { passive: true });

  /* ── Init ── */
  resize();
  animate();

})();
