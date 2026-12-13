/* ============================================================
   ULTRA ANIMATIONS.JS  v3.0
   Extreme 3D Cinematic Animation Engine
   Portfolio | Shyam Kishor Sah
   ============================================================ */
'use strict';

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   GLOBAL STATE & FLAGS
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
const UA = {
  reduced:  window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  mobile:   () => window.matchMedia('(max-width: 768px)').matches,
  tablet:   () => window.matchMedia('(max-width: 1024px)').matches,
  touch:    () => window.matchMedia('(pointer: coarse)').matches,
  /* animations.js handles hero entrance + section-header GSAP from() */
  legacyPresent: true,
  /* Deduplication guards */
  tiltsInit:    false,
  spotlightInit: false,
  magneticInit:  false,
  gsapInit:      false,
};

/* Safe onReady wrapper */
function onReady(fn) {
  if (document.readyState !== 'loading') fn();
  else document.addEventListener('DOMContentLoaded', fn);
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   1. STRUCTURAL INJECTIONS
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function injectAmbientLights() {
  if (document.querySelector('.ambient-lights')) return;
  const el = document.createElement('div');
  el.className = 'ambient-lights';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `
    <div class="ambient-light ambient-light--1"></div>
    <div class="ambient-light ambient-light--2"></div>
    <div class="ambient-light ambient-light--3"></div>
    <div class="ambient-light ambient-light--4"></div>
    <div class="ambient-light ambient-light--5"></div>
    <div class="ambient-light ambient-light--6"></div>
    <div class="ambient-light ambient-light--7"></div>`;
  document.body.insertAdjacentElement('afterbegin', el);
}

function injectBgGrid() {
  if (document.querySelector('.bg-grid')) return;
  const el = document.createElement('div');
  el.className = 'bg-grid';
  el.setAttribute('aria-hidden', 'true');
  document.body.insertAdjacentElement('afterbegin', el);
}

function injectHeroBeams() {
  const hero = document.querySelector('.hero');
  if (!hero || hero.querySelector('.hero-beams')) return;
  const el = document.createElement('div');
  el.className = 'hero-beams';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `
    <div class="hero-beam hero-beam--1"></div>
    <div class="hero-beam hero-beam--2"></div>
    <div class="hero-beam hero-beam--3"></div>
    <div class="hero-beam hero-beam--4"></div>
    <div class="hero-beam hero-beam--5"></div>`;
  hero.style.position = 'relative';
  hero.style.overflow = 'hidden';
  hero.insertAdjacentElement('afterbegin', el);
}

function injectFloatingParticles() {
  if (UA.reduced) return;
  const colors = [
    'rgba(96,165,250,0.6)','rgba(167,139,250,0.6)','rgba(34,211,238,0.6)',
    'rgba(244,114,182,0.5)','rgba(45,212,191,0.5)','rgba(129,140,248,0.5)'
  ];
  document.querySelectorAll('section').forEach(sec => {
    if (sec.querySelector('.float-particles')) return;
    const c = document.createElement('div');
    c.className = 'float-particles';
    c.setAttribute('aria-hidden', 'true');
    const count = UA.mobile() ? 5 : 10;
    for (let i = 0; i < count; i++) {
      const p  = document.createElement('div');
      p.className = 'float-particle';
      const col  = colors[Math.floor(Math.random() * colors.length)];
      const size = 2 + Math.random() * 5;
      p.style.cssText = `
        --x:${Math.random()*88+6}%; --y:${Math.random()*78+11}%;
        --size:${size}px; --color:${col};
        --dur:${4+Math.random()*7}s; --delay:${-(Math.random()*7)}s;
        --op:${0.3+Math.random()*0.5};
        --blur:${Math.random()>0.5?'0px':'1.5px'};`;
      c.appendChild(p);
    }
    sec.style.position = sec.style.position || 'relative';
    sec.insertAdjacentElement('afterbegin', c);
  });
}

function injectAuroraRibbons() {
  document.querySelectorAll('section').forEach((sec, i) => {
    if (i === 0 || sec.querySelector('.aurora-ribbon')) return;
    const r = document.createElement('div');
    r.className = 'aurora-ribbon';
    r.setAttribute('aria-hidden', 'true');
    sec.insertAdjacentElement('beforebegin', r);
  });
}

function injectSectionGeometry() {
  if (UA.reduced || UA.mobile()) return;
  const sections = document.querySelectorAll('.section');
  sections.forEach((sec, i) => {
    if (sec.querySelector('.ua-geo-hex')) return;
    if (i % 3 !== 0) return; /* Every 3rd section gets geometry */
    const h1 = document.createElement('div');
    h1.className = 'ua-geo-hex ua-geo-hex--1';
    h1.setAttribute('aria-hidden', 'true');
    const h2 = document.createElement('div');
    h2.className = 'ua-geo-hex ua-geo-hex--2';
    h2.setAttribute('aria-hidden', 'true');
    sec.style.position = sec.style.position || 'relative';
    /* DO NOT set overflow:hidden here â€” it kills 3D card tilt */
    sec.appendChild(h1);
    sec.appendChild(h2);
  });
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   2. SCROLL PROGRESS BAR (single system â€” main.js removed)
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function upgradeScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar || bar._uaInit) return;
  bar._uaInit = true;
  const update = () => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (total > 0 ? (window.scrollY / total) * 100 : 0) + '%';
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   3. CORE IO REVEAL ENGINE â€” bidirectional 3D
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
const animMap = new Map();

function registerElement(el, animClass, delay = 0) {
  if (!el || el.hasAttribute('data-ua-done')) return;
  el.setAttribute('data-ua-done', '1');
  animMap.set(el, { animClass, delay });
}

function shouldSkip(el) {
  if (!el) return true;
  const skipCSS = '#page-loader,.navbar,.cursor,#scroll-progress,.ambient-lights,.bg-grid,.bg-blobs,.bg-noise,canvas,#cursor,#cursor-follower,.ldr-m,.loader__panel,.hpc,.hpc__slides,.hpc__slide,script,style,meta,link,.ua-geo-hex,.ua-geo-circle,.float-particles,.aurora-ribbon,.hero-beams';
  if (el.closest && el.closest(skipCSS)) return true;
  if (el.hasAttribute && el.hasAttribute('data-ua-done')) return true;
  if (el.classList && el.classList.contains('no-anim')) return true;
  return false;
}

function buildObserver() {
  if (UA.reduced) {
    animMap.forEach((_, el) => {
      el.classList.add('ua-visible');
      el.setAttribute('data-ua-permanent', '1');
    });
    return;
  }

  /* Apply 3D hidden states */
  animMap.forEach(({ animClass }, el) => {
    el.classList.add('ua-hidden', animClass);
  });

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const el  = entry.target;
      const cfg = animMap.get(el);
      if (!cfg) return;
      if (entry.isIntersecting) {
        clearTimeout(el._uaTimer);
        el._uaTimer = setTimeout(() => {
          el.classList.add('ua-visible');
          el.classList.remove('ua-hidden');
        }, cfg.delay);
      } else if (!el.hasAttribute('data-ua-permanent')) {
        clearTimeout(el._uaTimer);
        el.classList.remove('ua-visible');
        el.classList.add('ua-hidden');
      }
    });
  }, { threshold: 0.07, rootMargin: '0px 0px -50px 0px' });

  animMap.forEach((cfg, el) => {
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight - 10) {
      el.setAttribute('data-ua-permanent', '1');
      setTimeout(() => {
        el.classList.add('ua-visible');
        el.classList.remove('ua-hidden');
      }, cfg.delay + 50);
    } else {
      obs.observe(el);
    }
  });

  /* Safety fallback */
  setTimeout(() => {
    animMap.forEach((_, el) => {
      el.setAttribute('data-ua-permanent', '1');
      el.classList.add('ua-visible');
      el.classList.remove('ua-hidden');
    });
  }, 6000);
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   4. ELEMENT REGISTRATION
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function registerAll() {

  /* â”€â”€ CARDS â€” 3D directional entrances â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.card:not([data-ua-done])').forEach((card, i) => {
    if (shouldSkip(card)) return;
    const siblings = card.parentElement
      ? Array.from(card.parentElement.children).filter(c => c.classList.contains('card'))
      : [];
    const idx = siblings.indexOf(card);
    const col = idx % 3;
    let anim = 'ua-card-3d';
    if (!UA.mobile()) {
      if (col === 0) anim = 'ua-tilt-left';
      else if (col === 1) anim = 'ua-card-3d';
      else anim = 'ua-tilt-right';
    }
    registerElement(card, anim, Math.min(idx * 95, 600));
  });

  /* â”€â”€ TECH CHIPS â€” pop stagger â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.techstack__chips').forEach(container => {
    container.querySelectorAll('.techstack__chip:not([data-ua-done])').forEach((chip, i) => {
      if (!shouldSkip(chip)) registerElement(chip, 'ua-pop', i * 45);
    });
  });

  /* â”€â”€ TIMELINE ITEMS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.timeline__item:not([data-ua-done])').forEach((item, i) => {
    if (shouldSkip(item)) return;
    registerElement(item, i % 2 === 0 ? 'ua-tilt-left' : 'ua-tilt-right', i * 110);
  });
  document.querySelectorAll('.timeline__line:not([data-ua-done])').forEach(l => {
    if (!shouldSkip(l)) registerElement(l, 'ua-line-grow', 0);
  });
  document.querySelectorAll('.timeline__dot:not([data-ua-done])').forEach((d, i) => {
    if (!shouldSkip(d)) registerElement(d, 'ua-pop', i * 90);
  });

  /* â”€â”€ EXP PREVIEW â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.exp-preview__item:not([data-ua-done])').forEach((item, i) => {
    if (!shouldSkip(item)) registerElement(item, 'ua-from-left', i * 120);
  });
  document.querySelectorAll('.exp-preview__line:not([data-ua-done])').forEach(l => {
    if (!shouldSkip(l)) registerElement(l, 'ua-line-grow', 0);
  });

  /* â”€â”€ ABOUT BIO â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.about__bio > p:not([data-ua-done])').forEach((p, i) => {
    if (!shouldSkip(p)) registerElement(p, 'ua-from-left', i * 80);
  });
  document.querySelectorAll('.about__info-item:not([data-ua-done])').forEach((item, i) => {
    if (!shouldSkip(item)) registerElement(item, 'ua-from-left', i * 65);
  });
  document.querySelectorAll('.about__journey-item:not([data-ua-done])').forEach((item, i) => {
    if (!shouldSkip(item)) registerElement(item, 'ua-from-right', i * 90);
  });

  /* â”€â”€ STAT CARDS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.card--stat:not([data-ua-done]),.cert-stat-pill:not([data-ua-done])').forEach((el, i) => {
    if (!shouldSkip(el)) registerElement(el, 'ua-pop', i * 80);
  });

  /* â”€â”€ PROJECT CARDS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.proj-card:not([data-ua-done]),.card--project:not([data-ua-done])').forEach((card, i) => {
    if (!shouldSkip(card)) registerElement(card, 'ua-card-3d', i * 120);
  });

  /* â”€â”€ RESEARCH CARDS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.research__card:not([data-ua-done])').forEach((card, i) => {
    if (!shouldSkip(card)) {
      const a = ['ua-tilt-left','ua-card-3d','ua-tilt-right'];
      registerElement(card, a[i % 3], i * 80);
    }
  });

  /* â”€â”€ ACHIEVE CARDS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.achieve-card:not([data-ua-done])').forEach((card, i) => {
    if (!shouldSkip(card)) registerElement(card, 'ua-card-3d', i * 90);
  });

  /* â”€â”€ SERVICE CARDS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.service-card:not([data-ua-done])').forEach((card, i) => {
    if (!shouldSkip(card)) {
      const a = ['ua-tilt-left','ua-card-3d','ua-tilt-right'];
      registerElement(card, a[i % 3], i * 80);
    }
  });

  /* â”€â”€ CODING PROFILE CARDS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.coding-profile-card:not([data-ua-done])').forEach((card, i) => {
    if (!shouldSkip(card)) registerElement(card, 'ua-card-3d', i * 90);
  });

  /* â”€â”€ GITHUB CARDS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.github__repo-card:not([data-ua-done])').forEach((card, i) => {
    if (!shouldSkip(card)) registerElement(card, 'ua-from-right', i * 80);
  });
  document.querySelectorAll('.github__contrib-card:not([data-ua-done])').forEach(c => {
    if (!shouldSkip(c)) registerElement(c, 'ua-tilt-left', 0);
  });

  /* â”€â”€ CERT PREVIEW â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.cert-preview-card:not([data-ua-done])').forEach((card, i) => {
    if (!shouldSkip(card)) {
      const a = ['ua-tilt-left','ua-card-3d','ua-tilt-right','ua-flip','ua-pop','ua-tilt-left'];
      registerElement(card, a[i % a.length], i * 80);
    }
  });

  /* â”€â”€ FAQ ITEMS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.faq__item:not([data-ua-done])').forEach((item, i) => {
    if (!shouldSkip(item)) registerElement(item, 'ua-from-left', i * 70);
  });

  /* â”€â”€ CTA â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.cta-card:not([data-ua-done])').forEach(el => {
    if (!shouldSkip(el)) registerElement(el, 'ua-zoom-in', 0);
  });

  /* â”€â”€ FOOTER â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.footer__col:not([data-ua-done])').forEach((col, i) => {
    if (!shouldSkip(col)) registerElement(col, 'ua-from-bottom', i * 100);
  });

  /* â”€â”€ CONTACT â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.contact__detail-card:not([data-ua-done])').forEach((card, i) => {
    if (!shouldSkip(card)) registerElement(card, 'ua-from-left', i * 100);
  });
  document.querySelectorAll('.form__group:not([data-ua-done]),.form-group:not([data-ua-done])').forEach((g, i) => {
    if (!shouldSkip(g)) registerElement(g, 'ua-from-right', i * 80);
  });

  /* â”€â”€ GALLERY â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.gallery-masonry .gallery-item:not([data-ua-done])').forEach((item, i) => {
    if (!shouldSkip(item)) {
      const a = ['ua-tilt-left','ua-card-3d','ua-tilt-right','ua-flip','ua-pop','ua-blur'];
      registerElement(item, a[i % a.length], Math.min(i * 65, 500));
    }
  });

  /* â”€â”€ NOTES â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.n-card:not([data-ua-done])').forEach((card, i) => {
    if (!shouldSkip(card)) registerElement(card, 'ua-card-3d', Math.min(i * 80, 500));
  });

  /* â”€â”€ CERT SLIDES â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.cert-slide:not([data-ua-done])').forEach((slide, i) => {
    if (!shouldSkip(slide)) registerElement(slide, 'ua-card-3d', i * 80);
  });

  /* â”€â”€ HEADINGS (standalone) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('h2:not([data-ua-done]),h3:not([data-ua-done])').forEach(h => {
    if (!shouldSkip(h)) registerElement(h, 'ua-from-bottom', 0);
  });

  /* â”€â”€ SECTION SUBTITLES â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.section__subtitle:not([data-ua-done])').forEach(p => {
    if (!shouldSkip(p)) registerElement(p, 'ua-from-bottom', 60);
  });

  /* â”€â”€ EYEBROWS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.eyebrow:not([data-ua-done])').forEach(el => {
    if (!shouldSkip(el)) registerElement(el, 'ua-from-top', 0);
  });

  /* â”€â”€ DIVIDERS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.divider:not([data-ua-done])').forEach(el => {
    if (!shouldSkip(el)) registerElement(el, 'ua-scale-x', 100);
  });

  /* â”€â”€ HERO BADGES â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.hero__badge:not([data-ua-done])').forEach((badge, i) => {
    if (!shouldSkip(badge)) registerElement(badge, 'ua-rotate-in', 900 + i * 130);
  });

  /* â”€â”€ HERO STAT DIVIDERS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.hero__stat-divider:not([data-ua-done])').forEach(el => {
    if (!shouldSkip(el)) registerElement(el, 'ua-fade', 440);
  });

  /* â”€â”€ QUICK FACTS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.quick-facts li:not([data-ua-done])').forEach((li, i) => {
    if (!shouldSkip(li)) registerElement(li, 'ua-from-left', i * 55);
  });
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   5. GSAP 3D SCROLL ANIMATIONS â€” the main show
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function initGSAP() {
  const gsap = window.gsap;
  const ST   = window.ScrollTrigger;
  if (!gsap || !ST || UA.reduced || UA.gsapInit) return;
  UA.gsapInit = true;

  gsap.registerPlugin(ST);

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     A. SECTION TITLE UNDERLINE SWEEP
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.section__title').forEach(title => {
    if (title.querySelector('.ua-title-underline')) return;
    const underline = document.createElement('span');
    underline.className = 'ua-title-underline';
    title.appendChild(underline);
    ST.create({
      trigger: title, start: 'top 88%',
      onEnter:     () => underline.classList.add('ua-active'),
      onLeaveBack: () => underline.classList.remove('ua-active'),
    });
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     B. SECTION HEADERS â€” cinematic sequential reveal
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.section__header:not([data-gsap-hdr])').forEach(hdr => {
    hdr.setAttribute('data-gsap-hdr', '1');
    const eyebrow = hdr.querySelector('.eyebrow');
    const title   = hdr.querySelector('h2, .section__title');
    const sub     = hdr.querySelector('.section__subtitle');
    const divider = hdr.querySelector('.divider');

    const tl = gsap.timeline({
      scrollTrigger: { trigger: hdr, start: 'top 87%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
    });
    if (eyebrow) tl.fromTo(eyebrow,
      { opacity:0, y:-30, filter:'blur(5px)', rotateX:20 },
      { opacity:1, y:0, filter:'blur(0)', rotateX:0, duration:0.60, ease:'back.out(1.4)' }, 0);
    if (title)   tl.fromTo(title,
      { opacity:0, y:50, filter:'blur(6px)', rotateX:15, transformOrigin:'top center' },
      { opacity:1, y:0, filter:'blur(0)', rotateX:0, duration:0.80, ease:'power3.out' }, 0.10);
    if (sub)     tl.fromTo(sub,
      { opacity:0, y:35, filter:'blur(4px)' },
      { opacity:1, y:0, filter:'blur(0)', duration:0.65, ease:'power2.out' }, 0.25);
    if (divider) tl.fromTo(divider,
      { scaleX:0, opacity:0, transformOrigin:'left' },
      { scaleX:1, opacity:1, duration:0.80, ease:'power3.out' }, 0.40);
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     C. COUNTER ROLL-UP with bounce
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('[data-counter]:not([data-gsap-counter])').forEach(el => {
    el.setAttribute('data-gsap-counter', '1');
    const target   = parseFloat(el.dataset.counter);
    const suffix   = el.dataset.counterSuffix  || '';
    const prefix   = el.dataset.counterPrefix  || '';
    const decimals = parseInt(el.dataset.counterDecimals || '0', 10);
    if (!isFinite(target)) return;
    const obj = { val: 0 };
    gsap.to(obj, {
      val: target, duration: 2.4, ease: 'power3.out',
      onUpdate() { el.textContent = prefix + obj.val.toFixed(decimals) + suffix; },
      onComplete() { el.classList.add('ua-counter-done'); },
      scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
    });
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     D. PROGRESS BARS â€” gradient fill from 0
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.progress-bar__fill:not([data-gsap-bar])').forEach(bar => {
    bar.setAttribute('data-gsap-bar', '1');
    const target = bar.dataset.width || '70%';
    bar.style.width = '0';
    gsap.fromTo(bar,
      { width: '0%', opacity: 0.4 },
      { width: target, opacity: 1, duration: 1.8, ease: 'power3.out',
        scrollTrigger: { trigger: bar, start: 'top 90%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     E. TIMELINE LINE DRAW (scrub-linked)
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.timeline__line').forEach(line => {
    gsap.fromTo(line,
      { scaleY: 0, transformOrigin: 'top center' },
      { scaleY: 1, duration: 2.0, ease: 'power2.inOut',
        scrollTrigger: {
          trigger: line.closest('.timeline') || line,
          start: 'top 80%', end: 'bottom 20%', scrub: 0.8
        }
      }
    );
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     F. EXP PREVIEW TIMELINE LINE DRAW
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.exp-preview__line').forEach(line => {
    gsap.fromTo(line,
      { scaleY: 0, transformOrigin: 'top center' },
      { scaleY: 1, duration: 2.5, ease: 'power2.inOut',
        scrollTrigger: {
          trigger: line.closest('.exp-preview__timeline') || line,
          start: 'top 82%', end: 'bottom 30%', scrub: 0.6
        }
      }
    );
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     G. TIMELINE ITEMS â€” alternating 3D entrances
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.timeline').forEach(tl_cont => {
    tl_cont.querySelectorAll('.timeline__item').forEach((item, i) => {
      const fromX   = i % 2 === 0 ? -80 : 80;
      const fromRY  = i % 2 === 0 ? -20 : 20;
      gsap.fromTo(item,
        { opacity:0, x:fromX, rotateY:fromRY, filter:'blur(6px)',
          transformOrigin: i%2===0 ? 'left center' : 'right center' },
        { opacity:1, x:0, rotateY:0, filter:'blur(0px)',
          duration:0.90, ease:'power3.out', delay: i * 0.09,
          scrollTrigger: { trigger:item, start:'top 86%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
        }
      );
    });
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     H. EXP PREVIEW ITEMS
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.exp-preview__item').forEach((item, i) => {
    gsap.fromTo(item,
      { opacity:0, x:-70, rotateY:-15, filter:'blur(5px)' },
      { opacity:1, x:0, rotateY:0, filter:'blur(0px)',
        duration:0.85, ease:'power3.out', delay: i * 0.11,
        scrollTrigger: { trigger:item, start:'top 86%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     I. ABOUT BIO â€” paragraph line-by-line
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.about__bio > p').forEach((p, i) => {
    gsap.fromTo(p,
      { opacity:0, x:-50, rotateY:-10, filter:'blur(4px)' },
      { opacity:1, x:0, rotateY:0, filter:'blur(0px)',
        duration:0.75, ease:'power2.out', delay: i * 0.13,
        scrollTrigger: { trigger:p, start:'top 88%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     J. ABOUT INFO LIST
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.about__info-list').forEach(list => {
    gsap.fromTo(list.querySelectorAll('.about__info-item'),
      { opacity:0, x:-35 },
      { opacity:1, x:0, duration:0.55, ease:'power2.out', stagger:0.09,
        scrollTrigger: { trigger:list, start:'top 86%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     K. ABOUT JOURNEY
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.about__journey').forEach(j => {
    gsap.fromTo(j.querySelectorAll('.about__journey-item'),
      { opacity:0, x:40, rotateY:10 },
      { opacity:1, x:0, rotateY:0, duration:0.65, ease:'power2.out', stagger:0.11,
        scrollTrigger: { trigger:j, start:'top 86%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     L. STATS GRIDS â€” 3D pop-in
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.about__stats,.exp-hero-stats,.proj-hero__stats').forEach(grid => {
    gsap.fromTo(grid.querySelectorAll('.card--stat,.exp-hero__stat,.proj-hero__stat'),
      { opacity:0, y:40, rotateX:20, scale:0.78 },
      { opacity:1, y:0, rotateX:0, scale:1,
        duration:0.65, ease:'back.out(1.8)', stagger:0.11,
        scrollTrigger: { trigger:grid, start:'top 88%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     M. TECHSTACK CHIPS â€” 3D pop stagger
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.techstack__chips:not([data-gsap-chips])').forEach(container => {
    container.setAttribute('data-gsap-chips', '1');
    gsap.fromTo(container.querySelectorAll('.techstack__chip'),
      { opacity:0, scale:0.5, y:20, rotateZ:-8 },
      { opacity:1, scale:1, y:0, rotateZ:0,
        duration:0.45, ease:'back.out(2.2)', stagger:{ amount:0.70, from:'start' },
        scrollTrigger: { trigger:container, start:'top 88%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     N. TECHSTACK CATEGORY CARDS â€” 3D entrance
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.techstack__grid').forEach(grid => {
    gsap.fromTo(grid.querySelectorAll('.techstack__cat'),
      { opacity:0, y:70, rotateX:20, scale:0.90, filter:'blur(5px)' },
      { opacity:1, y:0, rotateX:0, scale:1, filter:'blur(0)',
        duration:0.80, ease:'power3.out', stagger:{ amount:0.65 },
        scrollTrigger: { trigger:grid, start:'top 84%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     O. SKILL CARDS â€” staggered 3D
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.skills__grid').forEach(grid => {
    gsap.fromTo(grid.querySelectorAll('.skill-card'),
      { opacity:0, y:65, rotateX:22, scale:0.88, filter:'blur(6px)' },
      { opacity:1, y:0, rotateX:0, scale:1, filter:'blur(0)',
        duration:0.80, ease:'power3.out', stagger:{ amount:0.75, from:'start' },
        scrollTrigger: { trigger:grid, start:'top 84%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     P. PROJECT CARDS â€” cinematic 3D stagger
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.projects-preview__grid,.projects__grid,#projects-grid').forEach(grid => {
    const cards = grid.querySelectorAll('.card,.proj-card');
    cards.forEach((card, i) => {
      const fromX  = i % 2 === 0 ? -100 : 100;
      const rotY   = i % 2 === 0 ? -25  : 25;
      gsap.fromTo(card,
        { opacity:0, x:fromX, rotateY:rotY, rotateX:12,
          scale:0.80, filter:'blur(8px)',
          transformOrigin: i%2===0 ? 'left center' : 'right center' },
        { opacity:1, x:0, rotateY:0, rotateX:0,
          scale:1, filter:'blur(0)',
          duration:0.95, ease:'power3.out', delay: i * 0.10,
          scrollTrigger: { trigger:card, start:'top 86%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }, onComplete: () => { gsap.set(card, {clearProps:"transform,filter"}); }
        }
      );
    });
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     Q. RESEARCH CARDS â€” cascading 3D
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.research__grid').forEach(grid => {
    gsap.fromTo(grid.querySelectorAll('.research__card'),
      { opacity:0, y:70, rotateX:20, scale:0.88 },
      { opacity:1, y:0, rotateX:0, scale:1,
        duration:0.80, ease:'power3.out', stagger:{ amount:0.80, from:'start' },
        scrollTrigger: { trigger:grid, start:'top 84%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     R. ACHIEVEMENTS GRID
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.achievements__grid').forEach(grid => {
    gsap.fromTo(grid.querySelectorAll('.achieve-card'),
      { opacity:0, y:65, rotateX:18, scale:0.88 },
      { opacity:1, y:0, rotateX:0, scale:1,
        duration:0.80, ease:'power3.out', stagger:{ amount:0.70, from:'start' },
        scrollTrigger: { trigger:grid, start:'top 84%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     S. SERVICE CARDS
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.services__grid,.grid-3').forEach(grid => {
    const cards = grid.querySelectorAll('.service-card');
    if (!cards.length) return;
    cards.forEach((card, i) => {
      const dirs = [-90, 0, 90];
      const rotY = dirs[i % 3];
      gsap.fromTo(card,
        { opacity:0, rotateY:rotY, rotateX:12, y:50, scale:0.85, filter:'blur(5px)' },
        { opacity:1, rotateY:0, rotateX:0, y:0, scale:1, filter:'blur(0)',
          duration:0.90, ease:'power3.out', delay: i * 0.09,
          scrollTrigger: { trigger:card, start:'top 86%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
        }
      );
    });
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     T. CODING PROFILES
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.coding-profiles__grid').forEach(grid => {
    gsap.fromTo(grid.querySelectorAll('.coding-profile-card'),
      { opacity:0, y:55, rotateX:18, scale:0.88 },
      { opacity:1, y:0, rotateX:0, scale:1,
        duration:0.80, ease:'power3.out', stagger:{ amount:0.70, from:'start' },
        scrollTrigger: { trigger:grid, start:'top 84%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     U. GITHUB CARDS
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const repoCards = document.querySelectorAll('.github__repo-card');
  if (repoCards.length) {
    gsap.fromTo(repoCards,
      { opacity:0, x:60, rotateY:15, filter:'blur(4px)' },
      { opacity:1, x:0, rotateY:0, filter:'blur(0)',
        duration:0.65, ease:'power3.out', stagger:0.12,
        scrollTrigger: { trigger:repoCards[0].closest('section') || repoCards[0], start:'top 84%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     V. CERT PREVIEW GRID â€” 3D rotateX entrance
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.cert-preview__grid').forEach(grid => {
    gsap.fromTo(grid.querySelectorAll('.cert-preview-card'),
      { opacity:0, y:55, rotateX:25, filter:'blur(5px)', scale:0.88 },
      { opacity:1, y:0, rotateX:0, filter:'blur(0)', scale:1,
        duration:0.85, ease:'power3.out', stagger:{ amount:0.80 },
        scrollTrigger: { trigger:grid, start:'top 84%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     W. FAQ â€” staggered slide-in
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const faqItems = document.querySelectorAll('.faq__item');
  if (faqItems.length) {
    gsap.fromTo(faqItems,
      { opacity:0, y:35, x:-20, rotateX:8 },
      { opacity:1, y:0, x:0, rotateX:0,
        duration:0.65, ease:'power2.out', stagger:0.09,
        scrollTrigger: { trigger:faqItems[0].closest('section') || faqItems[0], start:'top 84%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     X. CTA CARD â€” dramatic entrance
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const ctaCard = document.querySelector('.cta-card');
  if (ctaCard) {
    const tl_cta = gsap.timeline({
      scrollTrigger: { trigger:ctaCard, start:'top 85%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
    });
    tl_cta.fromTo(ctaCard,
      { opacity:0, scale:0.80, rotateX:18, filter:'blur(12px)', y:60 },
      { opacity:1, scale:1, rotateX:0, filter:'blur(0)', y:0, duration:1.0, ease:'power3.out' }
    );
    const btns = ctaCard.querySelectorAll('.btn');
    if (btns.length) {
      tl_cta.fromTo(btns,
        { opacity:0, y:28, scale:0.85 },
        { opacity:1, y:0, scale:1, duration:0.55, ease:'back.out(1.7)', stagger:0.09 }, '-=0.4'
      );
    }
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     Y. CONTACT DETAIL CARDS
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const contactCards = document.querySelectorAll('.contact__detail-card');
  if (contactCards.length) {
    gsap.fromTo(contactCards,
      { opacity:0, x:-65, rotateY:-18, filter:'blur(5px)' },
      { opacity:1, x:0, rotateY:0, filter:'blur(0)',
        duration:0.80, ease:'power3.out', stagger:0.12,
        scrollTrigger: { trigger:contactCards[0].closest('section') || contactCards[0], start:'top 82%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     Z. FORM GROUPS â€” right-side entrance
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.contact__form .form__group,.contact__form .form-group').forEach((g, i) => {
    gsap.fromTo(g,
      { opacity:0, x:30, y:18, rotateY:8 },
      { opacity:1, x:0, y:0, rotateY:0, duration:0.60, ease:'power2.out', delay: i * 0.09,
        scrollTrigger: { trigger:g.closest('form') || g, start:'top 86%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     AA. FOOTER COLUMNS
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const footerCols = document.querySelectorAll('.footer__col');
  if (footerCols.length) {
    gsap.fromTo(footerCols,
      { opacity:0, y:45, rotateX:15 },
      { opacity:1, y:0, rotateX:0, duration:0.75, ease:'power2.out', stagger:0.12,
        scrollTrigger: { trigger:footerCols[0].closest('footer') || footerCols[0], start:'top 90%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     BB. CERT STAT PILLS
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const certPills = document.querySelectorAll('.cert-hero__stats .cert-stat-pill');
  if (certPills.length) {
    gsap.fromTo(certPills,
      { opacity:0, scale:0.60, y:28, rotateZ:-8 },
      { opacity:1, scale:1, y:0, rotateZ:0,
        duration:0.60, ease:'back.out(2.0)', stagger:0.08,
        scrollTrigger: { trigger:certPills[0].closest('.cert-hero__stats') || certPills[0], start:'top 88%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     CC. NOTES CARDS
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.n-cards-wrap').forEach(wrap => {
    gsap.fromTo(wrap.querySelectorAll('.n-card,.card'),
      { opacity:0, y:50, rotateX:18, scale:0.90 },
      { opacity:1, y:0, rotateX:0, scale:1,
        duration:0.75, ease:'power2.out', stagger:{ amount:0.65, from:'start' },
        scrollTrigger: { trigger:wrap, start:'top 85%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     DD. GALLERY MASONRY
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const gallItems = document.querySelectorAll('.gallery-masonry .gallery-item');
  if (gallItems.length) {
    gsap.fromTo(gallItems,
      { opacity:0, scale:0.80, filter:'blur(8px)', rotateZ:-3 },
      { opacity:1, scale:1, filter:'blur(0)', rotateZ:0,
        duration:0.75, ease:'power3.out', stagger:{ amount:1.0, from:'start' },
        scrollTrigger: { trigger:gallItems[0].closest('section') || gallItems[0], start:'top 82%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     EE. FILTER BUTTONS
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const filterBtns = document.querySelectorAll('.projects__filters .btn,.exp-tabs .btn,.n-tabs .btn');
  if (filterBtns.length) {
    gsap.fromTo(filterBtns,
      { opacity:0, y:22, scale:0.85, rotateX:15 },
      { opacity:1, y:0, scale:1, rotateX:0,
        duration:0.50, ease:'back.out(1.6)', stagger:0.06,
        scrollTrigger: { trigger:filterBtns[0].closest('section') || filterBtns[0], start:'top 88%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     FF. SECTION EYEBROWS
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.section .eyebrow:not([data-gsap-ey])').forEach(el => {
    el.setAttribute('data-gsap-ey', '1');
    gsap.fromTo(el,
      { opacity:0, y:-25, filter:'blur(4px)', rotateX:-20 },
      { opacity:1, y:0, filter:'blur(0)', rotateX:0,
        duration:0.60, ease:'back.out(1.4)',
        scrollTrigger: { trigger:el, start:'top 90%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     GG. ABOUT BIO HEADER
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const bioHeader = document.querySelector('.about__bio-header');
  if (bioHeader && !bioHeader.hasAttribute('data-gsap-bio')) {
    bioHeader.setAttribute('data-gsap-bio', '1');
    gsap.fromTo(bioHeader,
      { opacity:0, x:-80, rotateY:-20, filter:'blur(8px)' },
      { opacity:1, x:0, rotateY:0, filter:'blur(0)',
        duration:1.0, ease:'power3.out',
        scrollTrigger: { trigger:bioHeader, start:'top 86%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     HH. PARALLAX AMBIENT ORBS
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  if (!UA.mobile()) {
    const orbs   = document.querySelectorAll('.ambient-light');
    const speeds = [0.030, -0.022, 0.038, -0.026, 0.025, -0.018, 0.015];
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      orbs.forEach((orb, i) => {
        orb.style.transform = `translateY(${y * (speeds[i] || 0.025)}px)`;
      });
    }, { passive: true });
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     II. SECTION PARALLAX DEPTH LAYERS
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  if (!UA.mobile()) {
    document.querySelectorAll('section').forEach(sec => {
      const particles = sec.querySelector('.float-particles');
      if (!particles) return;
      gsap.to(particles, {
        y: 60, ease: 'none',
        scrollTrigger: { trigger:sec, start:'top bottom', end:'bottom top', scrub:2.0 }
      });
    });
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     JJ. HERO HEADING LINES (not handled by animations.js from())
         animations.js uses gsap.from(heading) as one block.
         We ADD perspective skew on top after legacy anim completes.
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  if (!UA.mobile() && !UA.legacyPresent) {
    const h1Lines = document.querySelectorAll('.hero__heading-line');
    h1Lines.forEach((line, i) => {
      gsap.fromTo(line,
        { opacity:0, y:60, skewY:6, filter:'blur(6px)' },
        { opacity:1, y:0, skewY:0, filter:'blur(0)',
          duration:0.90, ease:'power3.out', delay: 0.4 + i * 0.18,
          scrollTrigger: { trigger:line.closest('section'), start:'top 95%', toggleActions:'play none none none' }
        }
      );
    });
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     KK. HERO STAT ITEMS â€” pop after hero entrance
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  if (!UA.legacyPresent) {
    const heroStats = document.querySelectorAll('.hero__stat');
    if (heroStats.length) {
      gsap.fromTo(heroStats,
        { opacity:0, y:30, scale:0.70, rotateX:20 },
        { opacity:1, y:0, scale:1, rotateX:0,
          duration:0.60, ease:'back.out(1.8)', stagger:0.09,
          scrollTrigger: { trigger:heroStats[0].closest('section'), start:'top 95%', toggleActions:'play none none none' },
          delay: 2.2
        }
      );
    }
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     LL. N-CTA BANNER
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  document.querySelectorAll('.n-cta-banner:not(.cta-card)').forEach(cta => {
    gsap.fromTo(cta,
      { opacity:0, scale:0.90, filter:'blur(6px)', rotateX:12 },
      { opacity:1, scale:1, filter:'blur(0)', rotateX:0,
        duration:0.85, ease:'power3.out',
        scrollTrigger: { trigger:cta, start:'top 85%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  });

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     MM. GITHUB CONTRIB CARD
     â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const ghContrib = document.querySelector('.github__contrib-card');
  if (ghContrib && !ghContrib.hasAttribute('data-gsap-gh')) {
    ghContrib.setAttribute('data-gsap-gh', '1');
    gsap.fromTo(ghContrib,
      { opacity:0, x:-80, rotateY:-20, filter:'blur(6px)' },
      { opacity:1, x:0, rotateY:0, filter:'blur(0)',
        duration:0.90, ease:'power3.out',
        scrollTrigger: { trigger:ghContrib, start:'top 85%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  }
  const ghRepos = document.querySelector('.github__repos');
  if (ghRepos && !ghRepos.hasAttribute('data-gsap-repos')) {
    ghRepos.setAttribute('data-gsap-repos', '1');
    gsap.fromTo(ghRepos,
      { opacity:0, x:80, rotateY:20, filter:'blur(6px)' },
      { opacity:1, x:0, rotateY:0, filter:'blur(0)',
        duration:0.90, ease:'power3.out',
        scrollTrigger: { trigger:ghRepos, start:'top 85%', toggleActions: 'play none none reverse', invalidateOnRefresh: true }
      }
    );
  }
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   6. ADVANCED 3D CURSOR-REACTIVE CARD TILT
   VanillaTilt is loaded by main.js â€” we enhance it
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function initAdvanced3DTilt() {
  if (UA.tiltsInit || UA.touch()) return;
  UA.tiltsInit = true;

  /* Destroy any existing VanillaTilt to avoid conflicts */
  document.querySelectorAll('[data-tilt]').forEach(el => {
    if (el.vanillaTilt) { try { el.vanillaTilt.destroy(); } catch(e) {} }
  });

  /* Re-init with stronger settings for all cards */
  if (typeof VanillaTilt !== 'undefined') {
    VanillaTilt.init(document.querySelectorAll('.card:not(.no-tilt)'), {
      max:          UA.tablet() ? 5 : 12,
      speed:        500,
      glare:        true,
      'max-glare':  UA.tablet() ? 0.08 : 0.18,
      perspective:  900,
      scale:        1.03,
      gyroscope:    false,
      'full-page-listening': false,
    });

    /* Stronger for project cards */
    VanillaTilt.init(document.querySelectorAll('.proj-card,.card--project'), {
      max:          UA.tablet() ? 7 : 15,
      speed:        450,
      glare:        true,
      'max-glare':  0.22,
      perspective:  800,
      scale:        1.04,
      gyroscope:    false,
    });
  }
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   7. CUSTOM 3D TILT (fallback when VanillaTilt not loaded)
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function initCustom3DTilt() {
  if (UA.touch() || typeof VanillaTilt !== 'undefined') return;

  const strength = UA.tablet() ? 6 : 14;

  document.querySelectorAll('.card:not([data-custom-tilt]):not(.no-tilt)').forEach(el => {
    el.setAttribute('data-custom-tilt', '1');
    el.style.transformStyle = 'preserve-3d';
    el.style.willChange     = 'transform';

    el.addEventListener('mousemove', e => {
      const r  = el.getBoundingClientRect();
      const cx = r.left + r.width  / 2;
      const cy = r.top  + r.height / 2;
      const dx = (e.clientX - cx) / (r.width  / 2);
      const dy = (e.clientY - cy) / (r.height / 2);
      el.style.transform = `perspective(900px) rotateX(${-dy * strength}deg) rotateY(${dx * strength}deg) scale3d(1.03,1.03,1.03)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
      el.style.transition = 'transform 0.5s cubic-bezier(0.34,1.20,0.64,1)';
      setTimeout(() => { el.style.transition = ''; }, 500);
    });
  });
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   8. SPOTLIGHT CURSOR ON CARDS
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function initSpotlight() {
  if (UA.spotlightInit || UA.touch()) return;
  UA.spotlightInit = true;

  document.querySelectorAll('.card:not(.no-spotlight):not([data-spotlight])').forEach(card => {
    card.setAttribute('data-spotlight', '1');

    const spot = document.createElement('div');
    spot.style.cssText = `
      position:absolute; border-radius:50%; pointer-events:none;
      width:350px; height:350px; opacity:0;
      background:radial-gradient(circle, rgba(96,165,250,.10) 0%, rgba(167,139,250,.05) 40%, transparent 70%);
      transform:translate(-50%,-50%);
      transition:opacity 0.4s ease;
      z-index:0; left:50%; top:50%;`;
    card.appendChild(spot);

    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      spot.style.left    = `${e.clientX - r.left}px`;
      spot.style.top     = `${e.clientY - r.top}px`;
      spot.style.opacity = '1';
    });
    card.addEventListener('mouseleave', () => { spot.style.opacity = '0'; });
  });
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   9. MAGNETIC BUTTONS â€” cursor-reactive translate
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function initMagnetic() {
  if (UA.magneticInit || UA.touch()) return;
  UA.magneticInit = true;

  document.querySelectorAll('.btn.magnetic:not([data-magnetic])').forEach(btn => {
    btn.setAttribute('data-magnetic', '1');

    btn.addEventListener('mousemove', e => {
      const r   = btn.getBoundingClientRect();
      const cx  = r.left + r.width  / 2;
      const cy  = r.top  + r.height / 2;
      const dx  = (e.clientX - cx) / (r.width  / 2);
      const dy  = (e.clientY - cy) / (r.height / 2);
      btn.style.transform = `translate(${dx * 7}px, ${dy * 5}px) scale(1.05)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transition = 'transform 0.4s cubic-bezier(0.34,1.56,0.64,1)';
      btn.style.transform  = '';
      setTimeout(() => { btn.style.transition = ''; }, 400);
    });
  });
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   10. CARD ACCENT ROTATION
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function upgradeCardAccents() {
  const accents = [
    'card--accent-blue','card--accent-violet','card--accent-cyan',
    'card--accent-pink','card--accent-teal','card--accent-emerald'
  ];
  document.querySelectorAll('.card').forEach((card, i) => {
    card.classList.add(accents[i % accents.length]);
  });
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   11. DIVIDER UPGRADE
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function upgradeDividers() {
  document.querySelectorAll('.divider').forEach(el => el.classList.add('divider-beam'));
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   12. NAVBAR ENHANCEMENTS
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  const update = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', update, { passive: true });
  update();

  if (!UA.reduced) {
    const colors = [
      'rgba(96,165,250,0.15)', 'rgba(167,139,250,0.14)',
      'rgba(34,211,238,0.13)', 'rgba(244,114,182,0.12)'
    ];
    let idx = 0;
    setInterval(() => {
      if (!navbar.classList.contains('scrolled')) return;
      idx = (idx + 1) % colors.length;
      navbar.style.boxShadow = `0 4px 40px rgba(0,0,0,0.6), inset 0 -1px 0 ${colors[idx]}, 0 0 80px rgba(96,165,250,0.06)`;
    }, 2600);
  }
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   13. PAGE ENTER TRANSITION
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function initPageEnter() {
  const wrapper = document.getElementById('page-wrapper');
  if (!wrapper || UA.reduced) return;
  wrapper.style.opacity   = '0';
  wrapper.style.transform = 'perspective(1200px) translateY(20px) rotateX(2deg)';
  wrapper.style.transition = 'opacity 0.75s ease, transform 0.75s ease';
  wrapper.style.transitionDelay = '0.1s';
  setTimeout(() => {
    wrapper.style.opacity   = '1';
    wrapper.style.transform = 'none';
  }, 160);
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   14. LAZY IMAGE FADE-IN WITH SCALE
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function initLazyImageFade() {
  if (!('IntersectionObserver' in window)) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const img = entry.target;
      img.style.transition = 'opacity 0.75s ease, filter 0.75s ease, transform 0.75s cubic-bezier(0.16,1,0.3,1)';
      img.style.opacity    = '1';
      img.style.filter     = 'none';
      img.style.transform  = 'none';
      obs.unobserve(img);
    });
  }, { threshold: 0.08 });

  document.querySelectorAll('img[loading="lazy"]').forEach(img => {
    img.style.opacity   = '0';
    img.style.filter    = 'blur(8px)';
    img.style.transform = 'scale(1.04)';
    obs.observe(img);
  });
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   15. FAQ ENHANCED ACCORDION
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function initFAQ() {
  document.querySelectorAll('.faq__item:not([data-faq-done])').forEach(item => {
    item.setAttribute('data-faq-done', '1');
    item.addEventListener('toggle', () => {
      if (item.open) {
        const answer = item.querySelector('.faq__answer');
        if (answer) {
          answer.style.animation = 'none';
          void answer.offsetWidth;
          answer.style.animation = '';
        }
      }
    });
  });
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   16. FORM INPUT FOCUS LIGHTING
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function initFormLighting() {
  document.querySelectorAll('input, textarea, select').forEach(input => {
    if (input.hasAttribute('data-form-light')) return;
    input.setAttribute('data-form-light', '1');

    input.addEventListener('focus', () => {
      input.style.transition = 'box-shadow 0.3s ease, border-color 0.3s ease';
      input.style.boxShadow  = '0 0 0 3px rgba(96,165,250,.25), 0 0 20px rgba(96,165,250,.12)';
      input.style.borderColor = 'rgba(96,165,250,.5)';
    });
    input.addEventListener('blur', () => {
      input.style.boxShadow   = '';
      input.style.borderColor = '';
    });
  });
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   17. SECTION ACTIVE HIGHLIGHT (IO-based nav sync)
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function initActiveNavHighlight() {
  const links    = document.querySelectorAll('.navbar__nav .navbar__link, .navbar__mobile .navbar__link');
  const sections = Array.from(document.querySelectorAll('section[id]'));
  if (!sections.length || !links.length) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      links.forEach(link => {
        const href    = link.getAttribute('href') || '';
        const isMatch = href.includes('#' + id) ||
                        (href.endsWith('index.html') && id === 'home') ||
                        (href === 'index.html#' + id);
        link.classList.toggle('active', isMatch);
        link.toggleAttribute('aria-current', isMatch);
      });
    });
  }, { threshold: 0.4 });

  sections.forEach(sec => obs.observe(sec));
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   18. AOS NEUTRALIZER
   AOS simple fade-up runs on the same cards our GSAP gives
   full 3D treatment â€” neutralize AOS on those elements so
   only our system fires.
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function neutralizeAOSOnCards() {
  const gsapTargets = [
    '.card', '.proj-card', '.card--project', '.techstack__cat',
    '.skill-card', '.research__card', '.achieve-card', '.service-card',
    '.coding-profile-card', '.cert-preview-card', '.github__repo-card',
    '.github__contrib-card', '.github__repos', '.faq__item',
    '.cta-card', '.contact__detail-card', '.exp-preview__item',
    '.timeline__item', '.n-card', '.cert-slide', '.gallery-item'
  ].join(',');

  document.querySelectorAll(gsapTargets).forEach(el => {
    if (el.hasAttribute('data-aos')) {
      el.removeAttribute('data-aos');
      el.removeAttribute('data-aos-delay');
      el.removeAttribute('data-aos-duration');
      el.style.transitionDelay = '';
    }
  });

  if (window.AOS) setTimeout(() => window.AOS.refresh(), 50);
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   18b. SCROLLTRIGGER REFRESH SCHEDULE
   Lenis changes scroll source â€” ST needs multiple refreshes
   to calculate trigger positions after Lenis initialises.
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function scheduleScrollTriggerRefresh() {
  const ST = window.ScrollTrigger;
  if (!ST) return;
  ST.refresh();
  setTimeout(() => ST.refresh(), 400);
  setTimeout(() => ST.refresh(), 900);
  setTimeout(() => ST.refresh(), 1800);
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   19. MOUSE-PARALLAX HERO (cursor moves depth layers)
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function initHeroParallax() {
  if (UA.reduced || UA.touch()) return;
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const layers = [
    { el: hero.querySelector('.hero__visual'),     depth: 0.025 },
    { el: hero.querySelector('.hero__content'),    depth: -0.010 },
    { el: hero.querySelector('.hero-beams'),       depth: 0.040 },
    { el: hero.querySelector('.float-particles'),  depth: 0.060 },
  ].filter(l => l.el);

  let mouseX = 0, mouseY = 0;
  let rafId  = null;

  document.addEventListener('mousemove', e => {
    mouseX = (e.clientX - window.innerWidth  / 2);
    mouseY = (e.clientY - window.innerHeight / 2);

    if (!rafId) {
      rafId = requestAnimationFrame(() => {
        layers.forEach(({ el, depth }) => {
          el.style.transform = `translate3d(${mouseX * depth}px, ${mouseY * depth}px, 0)`;
        });
        rafId = null;
      });
    }
  });

  /* Reset on leave */
  document.addEventListener('mouseleave', () => {
    layers.forEach(({ el }) => { el.style.transform = ''; });
  });
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   MAIN ENTRY POINT
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
onReady(() => {
  /* Phase 1: Structural injections */
  injectAmbientLights();
  injectBgGrid();
  upgradeDividers();
  upgradeCardAccents();
  upgradeScrollProgress();

  if (!UA.reduced) {
    injectHeroBeams();
    injectFloatingParticles();
    injectAuroraRibbons();
    injectSectionGeometry();
    initPageEnter();
    initNavbar();
    initFAQ();
    initFormLighting();
    initLazyImageFade();
    initHeroParallax();
  }

  /* Phase 1b: Neutralize AOS on cards BEFORE AOS fires */
  neutralizeAOSOnCards();

  /* Phase 2: IO reveal engine */
  registerAll();
  buildObserver();

  /* Phase 3: GSAP advanced animations */
  initGSAP();

  /* Phase 3b: Refresh ScrollTrigger after Lenis initialises */
  scheduleScrollTriggerRefresh();

  /* Phase 4: Interactions (deferred to avoid blocking paint) */
  setTimeout(() => {
    initSpotlight();
    initMagnetic();
    initAdvanced3DTilt();
    initCustom3DTilt();
    initActiveNavHighlight();
  }, 350);
});

/* Re-run on load after all images/fonts settle */
window.addEventListener('load', () => {
  setTimeout(() => {
    initSpotlight();
    initAdvanced3DTilt();
    initCustom3DTilt();
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    /* Final safety reveal */
    setTimeout(() => {
      animMap.forEach((_, el) => {
        el.setAttribute('data-ua-permanent', '1');
        el.classList.add('ua-visible');
        el.classList.remove('ua-hidden');
      });
    }, 7000);
  }, 400);
});

/* Expose public API */
window.ultraAnimations = {
  registerAll,
  buildObserver,
  initGSAP,
  initSpotlight,
  initAdvanced3DTilt,
  initMagnetic,
  version: '3.0',
};




