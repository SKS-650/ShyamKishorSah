/* ============================================================
   CURSOR.JS — Custom Animated Cursor & Magnetic Effects
   Portfolio | AI Engineer & Full Stack Developer
   ============================================================ */

class CustomCursor {
  constructor() {
    this.cursor     = null;
    this.follower   = null;
    this.mouseX     = 0;
    this.mouseY     = 0;
    this.isVisible  = false;
    this.rafId      = null;
    this.dirty      = false;

    // Only activate on non-touch devices
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      this.init();
    }
  }

  /* ── Build DOM ─────────────────────────────────────────── */
  createElements() {
    this.cursor = document.getElementById('cursor');
    if (!this.cursor) {
      this.cursor = document.createElement('div');
      this.cursor.id = 'cursor';
      document.body.appendChild(this.cursor);
    }
    this.cursor.setAttribute('aria-hidden', 'true');
    this.cursor.innerHTML = `<div class="cursor__dot"></div>`;

    this.follower = document.getElementById('cursor-follower');
    if (!this.follower) {
      this.follower = document.createElement('div');
      this.follower.id = 'cursor-follower';
      document.body.appendChild(this.follower);
    }
    this.follower.setAttribute('aria-hidden', 'true');
    this.follower.innerHTML = `<div class="cursor__ring"></div>`;

    this.injectStyles();
  }

  /* ── Inject Cursor CSS ─────────────────────────────────── */
  injectStyles() {
    const style = document.createElement('style');
    style.id = 'cursor-styles';
    style.textContent = `
      /* Both elements sit at the top-left origin.
         JS writes transform: translate(x, y) every RAF — no lerp. */
      #cursor,
      #cursor-follower {
        position: fixed;
        top: 0;
        left: 0;
        pointer-events: none;
        z-index: var(--z-cursor, 10000);
        will-change: transform;
        /* opacity fade only — no transform transition on the wrapper */
        transition: opacity 0.25s ease;
      }

      /* ── Dot: snaps to mouse with no delay ── */
      .cursor__dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #fff;
        transform: translate(-50%, -50%);
        mix-blend-mode: difference;
        /* Only size/color animate, never position */
        transition: width 0.15s ease, height 0.15s ease, background 0.15s ease,
                    border-radius 0.15s ease;
      }

      /* ── Ring: short CSS transition gives a tight, snappy follow feel
             without any JS lerp lag. 80ms is fast enough to feel instant
             but still visually distinct from the dot. ── */
      .cursor__ring {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 1.5px solid rgba(99, 179, 237, 0.75);
        transform: translate(-50%, -50%);
        /* Position follows via wrapper transform — only size/color animated here */
        transition: width  0.18s cubic-bezier(0.25, 1, 0.5, 1),
                    height 0.18s cubic-bezier(0.25, 1, 0.5, 1),
                    border-color 0.15s ease,
                    background  0.15s ease,
                    opacity     0.15s ease;
      }

      /* ── Hover ── */
      #cursor.is-hovering .cursor__dot {
        width: 10px;
        height: 10px;
        background: var(--color-primary, #2563EB);
        mix-blend-mode: normal;
      }
      #cursor-follower.is-hovering .cursor__ring {
        width: 48px;
        height: 48px;
        border-color: rgba(37, 99, 235, 0.55);
        background: rgba(37, 99, 235, 0.07);
      }

      /* ── Click ── */
      #cursor.is-clicking .cursor__dot {
        width: 5px;
        height: 5px;
        background: var(--color-accent, #06B6D4);
      }
      #cursor-follower.is-clicking .cursor__ring {
        width: 24px;
        height: 24px;
        border-color: rgba(6, 182, 212, 0.9);
      }

      /* ── Text input ── */
      #cursor.is-text .cursor__dot {
        width: 2px;
        height: 20px;
        border-radius: 2px;
        background: #fff;
        mix-blend-mode: difference;
      }
      #cursor-follower.is-text .cursor__ring {
        opacity: 0;
      }

      /* ── Hidden ── */
      #cursor.is-hidden,
      #cursor-follower.is-hidden {
        opacity: 0;
      }

      /* ── Magnetic ── */
      #cursor-follower.is-magnetic .cursor__ring {
        width: 56px;
        height: 56px;
        border-color: rgba(124, 58, 237, 0.65);
        background: rgba(124, 58, 237, 0.06);
        border-width: 2px;
      }
    `;
    document.head.appendChild(style);
  }

  /* ── Track Mouse ───────────────────────────────────────── */
  bindEvents() {
    document.addEventListener('mousemove', (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
      this.dirty  = true;
      if (!this.isVisible) this.show();
    }, { passive: true });

    document.addEventListener('mouseleave', () => this.hide());
    document.addEventListener('mouseenter', () => this.show());

    document.addEventListener('mousedown', () => {
      this.cursor.classList.add('is-clicking');
      this.follower.classList.add('is-clicking');
    });
    document.addEventListener('mouseup', () => {
      this.cursor.classList.remove('is-clicking');
      this.follower.classList.remove('is-clicking');
    });

    this.observeHoverTargets();
  }

  /* ── Hover Target Observer ─────────────────────────────── */
  observeHoverTargets() {
    const hoverSelectors = [
      'a', 'button', '[role="button"]', '.btn',
      '.card', '.navbar__logo', '.footer__back-top',
      'input[type="submit"]', 'label', 'select',
      '.skill-chip', '.tag', '.badge',
      '.lb-close', '.lb-arrow', '.lightbox-close',
      '.lightbox-nav', '.lightbox-prev', '.lightbox-next',
      '.modal__close', '[data-modal-close]', '[data-modal-open]',
    ].join(', ');

    const textSelectors    = 'input[type="text"], input[type="email"], textarea';
    const magneticSelectors = '.btn--primary, .btn--gradient, .btn--glow, .magnetic';

    document.addEventListener('mouseover', (e) => {
      const textEl   = e.target.closest(textSelectors);
      const magnetEl = e.target.closest(magneticSelectors);
      const hoverEl  = e.target.closest(hoverSelectors);

      if (textEl)        this.setMode('text');
      else if (magnetEl) this.setMode('magnetic');
      else if (hoverEl)  this.setMode('hover');
      else               this.setMode('default');
    });
  }

  setMode(mode) {
    this.cursor.classList.remove('is-hovering', 'is-text', 'is-magnetic');
    this.follower.classList.remove('is-hovering', 'is-text', 'is-magnetic');

    if (mode === 'hover') {
      this.cursor.classList.add('is-hovering');
      this.follower.classList.add('is-hovering');
    } else if (mode === 'text') {
      this.cursor.classList.add('is-text');
      this.follower.classList.add('is-text');
    } else if (mode === 'magnetic') {
      this.cursor.classList.add('is-hovering');
      this.follower.classList.add('is-magnetic');
    }
  }

  show() {
    this.isVisible = true;
    this.cursor.classList.remove('is-hidden');
    this.follower.classList.remove('is-hidden');
  }

  hide() {
    this.isVisible = false;
    this.cursor.classList.add('is-hidden');
    this.follower.classList.add('is-hidden');
  }

  /* ── RAF Animation Loop ────────────────────────────────── */
  animate() {
    // Only write to the DOM when coordinates actually changed
    if (this.dirty) {
      const t = `translate(${this.mouseX}px,${this.mouseY}px)`;
      this.cursor.style.transform   = t;
      this.follower.style.transform = t;
      this.dirty = false;
    }
    this.rafId = requestAnimationFrame(() => this.animate());
  }

  /* ── Init ──────────────────────────────────────────────── */
  init() {
    this.createElements();
    this.bindEvents();
    this.animate();
  }

  /* ── Destroy ───────────────────────────────────────────── */
  destroy() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.cursor?.remove();
    this.follower?.remove();
  }
}

/* ── Mouse Glow Follower ──────────────────────────────────── */
class MouseGlow {
  constructor() {
    this.el    = null;
    this.x     = 0;
    this.y     = 0;
    this.dirty = false;
    this.rafId = null;
    this.init();
  }

  init() {
    this.el = document.createElement('div');
    this.el.className = 'mouse-glow';
    this.el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(this.el);

    document.addEventListener('mousemove', (e) => {
      this.x     = e.clientX;
      this.y     = e.clientY;
      this.dirty = true;
    }, { passive: true });

    const loop = () => {
      if (this.dirty) {
        this.el.style.transform = `translate(${this.x}px,${this.y}px) translate(-50%,-50%)`;
        this.dirty = false;
      }
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }
}

/* ── Export / Init ────────────────────────────────────────── */
window.customCursor = new CustomCursor();
window.mouseGlow    = new MouseGlow();
