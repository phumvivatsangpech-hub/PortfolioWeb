/* ============================================================
   MAIN.JS — Core interactions
   - Custom cursor
   - Scroll reveal (Intersection Observer)
   - Navbar scroll effect
   - Parallax
   - Skill bars
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ══ 1. Custom Cursor ══ */
  const cursorDot  = document.querySelector('.cursor-dot');
  const cursorRing = document.querySelector('.cursor-ring');

  if (cursorDot && cursorRing) {
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    document.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      cursorDot.style.left = mouseX + 'px';
      cursorDot.style.top  = mouseY + 'px';
    });

    // Smooth ring follow
    function animateRing() {
      ringX += (mouseX - ringX) * 0.12;
      ringY += (mouseY - ringY) * 0.12;
      cursorRing.style.left = ringX + 'px';
      cursorRing.style.top  = ringY + 'px';
      requestAnimationFrame(animateRing);
    }
    animateRing();

    // Hover effects on interactive elements
    const interactables = document.querySelectorAll('a, button, .btn, .project-card, .split-wrap, .social-btn, .audio-play-btn, .nav-link');
    interactables.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursorDot.style.width = '16px';
        cursorDot.style.height = '16px';
        cursorRing.style.width = '56px';
        cursorRing.style.height = '56px';
        cursorRing.style.borderColor = 'rgba(201,168,76,0.8)';
      });
      el.addEventListener('mouseleave', () => {
        cursorDot.style.width = '10px';
        cursorDot.style.height = '10px';
        cursorRing.style.width = '36px';
        cursorRing.style.height = '36px';
        cursorRing.style.borderColor = 'rgba(201,168,76,0.5)';
      });
    });

    // Cyan for split cards
    document.querySelectorAll('.split-wrap').forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursorDot.style.background = 'var(--accent-cyan)';
        cursorRing.style.borderColor = 'rgba(0,212,255,0.7)';
      });
      el.addEventListener('mouseleave', () => {
        cursorDot.style.background = 'var(--accent-gold)';
        cursorRing.style.borderColor = 'rgba(201,168,76,0.5)';
      });
    });
  }

  /* ══ 2. Navbar Scroll Effect ══ */
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 60) {
        navbar.classList.add('navbar-scrolled');
      } else {
        navbar.classList.remove('navbar-scrolled');
      }
    }, { passive: true });
  }

  /* ══ 3. Mobile Nav Toggle ══ */
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu   = document.querySelector('.nav-menu');
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      const spans = navToggle.querySelectorAll('span');
      if (navMenu.classList.contains('open')) {
        spans[0].style.transform = 'translateY(7px) rotate(45deg)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
      } else {
        spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      }
    });
    // Close on link click
    navMenu.querySelectorAll('.nav-link, .dropdown-item').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      });
    });
  }

  /* ══ 4. Scroll Reveal — Intersection Observer ══ */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* ══ 5. Skill Bars ══ */
  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fills = entry.target.querySelectorAll('.skill-bar-fill');
        fills.forEach(fill => {
          const pct = fill.getAttribute('data-pct') || '0';
          fill.style.setProperty('--skill-pct', pct + '%');
          // Slight delay for stagger
          setTimeout(() => {
            fill.style.width = pct + '%';
          }, 100);
        });
        skillObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.skills-group').forEach(el => skillObserver.observe(el));

  /* ══ 6. Parallax Scroll ══ */
  const parallaxElements = document.querySelectorAll('[data-parallax]');

  if (parallaxElements.length > 0) {
    let lastScrollY = window.scrollY;
    let ticking = false;

    function updateParallax() {
      parallaxElements.forEach(el => {
        const speed    = parseFloat(el.getAttribute('data-parallax')) || 0.3;
        const rect     = el.closest('section')?.getBoundingClientRect();
        const viewH    = window.innerHeight;

        if (rect && rect.top < viewH && rect.bottom > 0) {
          const progress = (viewH - rect.top) / (viewH + rect.height);
          const offset   = (progress - 0.5) * viewH * speed;
          el.style.transform = `translateY(${offset}px)`;
        }
      });
      ticking = false;
    }

    window.addEventListener('scroll', () => {
      lastScrollY = window.scrollY;
      if (!ticking) {
        requestAnimationFrame(updateParallax);
        ticking = true;
      }
    }, { passive: true });
  }

  /* ══ 7. Active Nav Link ══ */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link[data-page], .dropdown-item[data-page]').forEach(link => {
    if (link.getAttribute('data-page') === currentPage) {
      link.classList.add('active');
    }
  });

  /* ══ 8. Smooth scroll for anchor links ══ */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

});
