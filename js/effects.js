/* ============================================================
   EFFECTS.JS — Advanced Art & Interactive Effects
   ============================================================
   1. Scroll Progress Bar (gold gradient)
   2. Text Scramble (hero name – Greek chars)
   3. Magnetic Buttons
   4. 3D Tilt Cards
   5. Gold Sparkle Trail (mouse follow)
   6. Greek Glitch on Headings (hover)
   7. Ripple Click Effect
   8. Back-to-Top Button
   ============================================================ */

/* ══ 1. Scroll Progress Bar ══ */
function initScrollProgress() {
  const bar = document.createElement('div');
  bar.id = 'scrollProgress';
  bar.style.cssText = `
    position: fixed;
    top: 0; left: 0; right: 0;
    height: 2px;
    background: linear-gradient(90deg, #c9a84c 0%, #e8c97a 40%, #00d4ff 100%);
    transform-origin: left;
    transform: scaleX(0);
    z-index: 10001;
    box-shadow: 0 0 10px rgba(201,168,76,0.7), 0 0 20px rgba(0,212,255,0.3);
    transition: none;
  `;
  document.body.appendChild(bar);

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const total    = document.documentElement.scrollHeight - window.innerHeight;
    const pct      = total > 0 ? scrolled / total : 0;
    bar.style.transform = `scaleX(${pct})`;
  }, { passive: true });
}

/* ══ 2. Text Scramble (Greek + Symbols) ══ */
class TextScramble {
  constructor(el) {
    this.el    = el;
    this.chars = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ@#$Ω∞∆';
    this.update = this.update.bind(this);
  }

  setText(newText) {
    const old    = this.el.textContent.trim();
    const len    = Math.max(old.length, newText.length);
    this.queue   = [];
    this.resolve = null;
    const promise = new Promise(r => (this.resolve = r));

    for (let i = 0; i < len; i++) {
      this.queue.push({
        from  : old[i]    || '',
        to    : newText[i] || '',
        start : Math.floor(Math.random() * 16),
        end   : Math.floor(Math.random() * 20) + 16,
        char  : '',
      });
    }
    cancelAnimationFrame(this._raf);
    this.frame = 0;
    this.update();
    return promise;
  }

  update() {
    let out = '', done = 0;
    for (let { from, to, start, end, char } of this.queue) {
      if (this.frame >= end) {
        done++;
        out += to;
      } else if (this.frame >= start) {
        if (!char || Math.random() < 0.28) {
          char = this.chars[Math.floor(Math.random() * this.chars.length)];
        }
        out += `<span class="scramble-char">${char}</span>`;
      } else {
        out += from;
      }
    }
    this.el.innerHTML = out;
    if (done === this.queue.length) {
      this.resolve && this.resolve();
    } else {
      this._raf = requestAnimationFrame(this.update);
      this.frame++;
    }
  }
}

function initTextScramble() {
  const el = document.querySelector('[data-scramble]');
  if (!el) return;

  const original = el.textContent.trim();
  if (!original || original === 'YOUR NAME' || original === 'ชื่อของคุณ') return;

  const fx = new TextScramble(el);
  setTimeout(() => {
    fx.setText('').then(() => setTimeout(() => fx.setText(original), 200));
  }, 900);
}

/* ══ 3. Magnetic Buttons ══ */
function initMagneticButtons() {
  document.querySelectorAll('.btn').forEach(btn => {
    let isLeaving = false;

    btn.addEventListener('mousemove', e => {
      isLeaving = false;
      const r    = btn.getBoundingClientRect();
      const dx   = (e.clientX - (r.left + r.width / 2)) * 0.28;
      const dy   = (e.clientY - (r.top  + r.height / 2)) * 0.28;
      btn.style.transform    = `translate(${dx}px, ${dy}px)`;
      btn.style.transition   = 'transform 0.1s';
    });

    btn.addEventListener('mouseleave', () => {
      isLeaving = true;
      btn.style.transform  = 'translate(0, 0)';
      btn.style.transition = 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)';
    });
  });
}

/* ══ 4. 3D Tilt Cards ══ */
function initTiltCards() {
  const cards = document.querySelectorAll(
    '.project-card, .stat-card, .resume-contact-card, .contact-info-card, .music-featured-card'
  );

  cards.forEach(card => {
    card.style.willChange = 'transform';

    card.addEventListener('mousemove', e => {
      const r  = card.getBoundingClientRect();
      const x  = e.clientX - r.left;
      const y  = e.clientY - r.top;
      const rx = ((y / r.height) - 0.5) * -12;
      const ry = ((x / r.width)  - 0.5) *  12;
      card.style.transform  = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px) scale(1.01)`;
      card.style.transition = 'transform 0.15s ease';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform  = 'perspective(900px) rotateX(0) rotateY(0) translateY(0) scale(1)';
      card.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
    });
  });
}

/* ══ 5. Gold Sparkle Trail ══ */
(function initSparkleTrail() {
  const COLORS = ['#c9a84c', '#e8c97a', '#ffd700', '#00d4ff', '#ffffff'];
  let lastT = 0;
  let lx = 0, ly = 0;

  document.addEventListener('mousemove', e => {
    const now = Date.now();
    if (now - lastT < 45) return;
    lastT = now;

    const dx = Math.abs(e.clientX - lx);
    const dy = Math.abs(e.clientY - ly);
    if (dx < 4 && dy < 4) return;
    lx = e.clientX; ly = e.clientY;

    spawnSparkle(e.clientX, e.clientY);
  });

  function spawnSparkle(cx, cy) {
    const el    = document.createElement('div');
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const size  = Math.random() * 5 + 3;
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 55 + 30;
    const vx    = Math.cos(angle) * speed;
    const vy    = Math.sin(angle) * speed;
    const dur   = Math.random() * 500 + 450;

    el.style.cssText = `
      position:fixed; border-radius:50%; pointer-events:none; z-index:9997;
      width:${size}px; height:${size}px;
      background:${color};
      box-shadow:0 0 ${size * 2}px ${color};
      left:${cx}px; top:${cy}px;
      transform:translate(-50%,-50%);
    `;
    document.body.appendChild(el);

    const t0 = performance.now();
    const tick = ts => {
      const p = Math.min((ts - t0) / dur, 1);
      const ease = 1 - p * p;
      el.style.left    = `${cx + vx * p}px`;
      el.style.top     = `${cy + vy * p - 50 * p * p}px`; // arc
      el.style.opacity = ease;
      el.style.transform = `translate(-50%,-50%) scale(${ease * 0.9 + 0.1})`;
      p < 1 ? requestAnimationFrame(tick) : el.remove();
    };
    requestAnimationFrame(tick);
  }
})();

/* ══ 6. Greek Glitch on Headings (hover) ══ */
function initGlitchHeadings() {
  const GREEK = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ';

  document.querySelectorAll('.heading-lg, .about-section-title, .resume-section-title, .track-section-title').forEach(el => {
    let glitchTimer = null;
    const original = el.textContent;

    el.addEventListener('mouseenter', () => {
      clearInterval(glitchTimer);
      let count = 0;
      glitchTimer = setInterval(() => {
        el.textContent = original.split('').map(c => {
          if (c === ' ' || c === '\n') return c;
          return Math.random() > 0.82
            ? GREEK[Math.floor(Math.random() * GREEK.length)]
            : c;
        }).join('');
        count++;
        if (count > 7) { clearInterval(glitchTimer); el.textContent = original; }
      }, 55);
    });

    el.addEventListener('mouseleave', () => {
      clearInterval(glitchTimer);
      el.textContent = original;
    });
  });
}

/* ══ 7. Ripple Click on Buttons ══ */
function initRipple() {
  const css = document.createElement('style');
  css.textContent = `
    .btn { overflow: hidden; }
    .ripple-wave {
      position: absolute;
      border-radius: 50%;
      background: rgba(255,255,255,0.25);
      transform: scale(0);
      animation: ripple-go 0.65s ease-out forwards;
      pointer-events: none;
    }
    @keyframes ripple-go {
      to { transform: scale(4); opacity: 0; }
    }
  `;
  document.head.appendChild(css);

  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', e => {
      const r    = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const rip  = document.createElement('span');
      rip.className = 'ripple-wave';
      rip.style.cssText = `
        width:${size}px; height:${size}px;
        left:${e.clientX - r.left - size / 2}px;
        top: ${e.clientY - r.top  - size / 2}px;
      `;
      btn.appendChild(rip);
      setTimeout(() => rip.remove(), 750);
    });
  });
}

/* ══ 8. Back-to-Top Button ══ */
function initBackToTop() {
  const btn = document.createElement('button');
  btn.id = 'backToTop';
  btn.setAttribute('aria-label', 'Back to top');
  btn.innerHTML = '↑';
  btn.style.cssText = `
    position:fixed; bottom:28px; right:28px;
    width:46px; height:46px;
    border:none; border-radius:50%;
    background:linear-gradient(135deg,#c9a84c,#8a5e20);
    color:#0c0b0f;
    font-size:1.1rem; font-weight:800;
    cursor:none; z-index:998;
    opacity:0; transform:translateY(20px);
    transition:opacity 0.4s, transform 0.4s;
    box-shadow:0 4px 20px rgba(201,168,76,0.4);
    display:flex; align-items:center; justify-content:center;
    line-height:1;
  `;
  document.body.appendChild(btn);

  const show = () => {
    const visible = window.scrollY > 400;
    btn.style.opacity   = visible ? '1' : '0';
    btn.style.transform = visible ? 'translateY(0)' : 'translateY(20px)';
  };

  window.addEventListener('scroll', show, { passive: true });

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  btn.addEventListener('mouseenter', () => {
    btn.style.transform  = 'translateY(-4px) scale(1.12)';
    btn.style.boxShadow  = '0 8px 30px rgba(201,168,76,0.65)';
    btn.style.transition = 'transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.25s, opacity 0.4s';
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform  = window.scrollY > 400 ? 'translateY(0)' : 'translateY(20px)';
    btn.style.boxShadow  = '0 4px 20px rgba(201,168,76,0.4)';
    btn.style.transition = 'opacity 0.4s, transform 0.5s cubic-bezier(0.34,1.56,0.64,1)';
  });
}

/* ══ 9. Clip-path Section Reveal (extra dramatic) ══ */
function initClipReveal() {
  const style = document.createElement('style');
  style.textContent = `
    .clip-reveal {
      clip-path: inset(0 100% 0 0);
      transition: clip-path 1s cubic-bezier(0.77,0,0.18,1) !important;
    }
    .clip-reveal.visible {
      clip-path: inset(0 0% 0 0) !important;
    }
  `;
  document.head.appendChild(style);

  document.querySelectorAll('.divider').forEach(el => {
    el.classList.add('clip-reveal');
  });

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.clip-reveal').forEach(el => obs.observe(el));
}

/* ══ AUTO-INIT ══ */
document.addEventListener('DOMContentLoaded', () => {
  initScrollProgress();
  initTextScramble();
  initMagneticButtons();
  initTiltCards();
  initGlitchHeadings();
  initRipple();
  initBackToTop();
  initClipReveal();
});
