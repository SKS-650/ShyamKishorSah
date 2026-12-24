/**
 * SHYAM KISHOR SAH — Fast Intro Loader  v2.0
 * CSS-only animations. No Three.js dependency.
 * Hides on DOMContentLoaded + small grace period (~600-800ms).
 * Hard cap: 2000ms mobile / 2500ms desktop.
 */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const qs = sel => document.querySelector(sel);
  const isMobile = window.innerWidth < 768;

  /* ── Kill the WebGL canvas immediately — loader no longer uses Three.js ── */
  const cv = $('loader-canvas');
  if (cv) cv.style.cssText = 'display:none!important;';

  /* ── Show mobile CSS splash ─────────────────────────────────────────────── */
  if (isMobile) {
    const ldrM = qs('.ldr-m');
    if (ldrM) {
      ldrM.style.cssText = 'display:block!important;position:absolute;inset:0;z-index:0;overflow:hidden;';
    }
  }

  const STATUS = ['Initializing systems', 'Loading portfolio', 'Almost ready\u2026'];
  let progress = 0, target = 0, barRaf = null, hidden = false;

  const setTarget = v => { target = Math.min(v, 100); };

  /* ── Hide loader ────────────────────────────────────────────────────────── */
  function hide() {
    if (hidden) return;
    hidden = true;
    setTarget(100);

    const el = $('page-loader');
    if (!el) return;
    // Fade out
    el.style.transition = 'opacity 0.35s ease';
    el.style.opacity = '0';
    setTimeout(() => {
      el.classList.add('hidden');
      document.body.classList.remove('loading');
      if (barRaf) cancelAnimationFrame(barRaf);
    }, 360);
  }

  /* ── Progress bar ───────────────────────────────────────────────────────── */
  function runBar() {
    const bar = qs('.loader__progress');
    const pct = qs('.loader__percent');
    function tick() {
      progress += (target - progress) * 0.09;
      if (bar) bar.style.width = progress.toFixed(1) + '%';
      if (pct) pct.textContent = Math.floor(progress) + '%';
      barRaf = requestAnimationFrame(tick);
    }
    tick();
  }

  /* ── Letter reveal ──────────────────────────────────────────────────────── */
  function revealLetters() {
    const baseGap = isMobile ? 180 : 150;
    const charGap = isMobile ? 55 : 45;
    document.querySelectorAll('.loader__name-first,.loader__name-middle,.loader__name-last')
      .forEach((el, pi) => {
        const txt = el.textContent.trim();
        el.innerHTML = '';
        [...txt].forEach((ch, ci) => {
          const s = document.createElement('span');
          s.className = 'loader__letter';
          s.textContent = ch;
          s.style.animationDelay = (pi * baseGap + ci * charGap) + 'ms';
          el.appendChild(s);
        });
      });
  }

  /* ── Status text cycling ────────────────────────────────────────────────── */
  function runStatus() {
    let idx = 0;
    const el = qs('.loader__status-text');
    if (!el) return;
    const timer = setInterval(() => {
      idx++;
      if (idx >= STATUS.length) { clearInterval(timer); return; }
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      setTimeout(() => {
        el.textContent = STATUS[idx];
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      }, 150);
    }, 350);
  }

  /* ── Mobile splash polish ───────────────────────────────────────────────── */
  function initMobileSplash() {
    document.querySelectorAll('.ldr-m__stream').forEach((el, i) => {
      el.style.animationDelay = (0.1 + i * 0.15) + 's';
    });
    // Lightweight particle twinkle
    const pts = document.querySelectorAll('.ldr-m__pt');
    if (pts.length) {
      let count = 0;
      const twinkle = setInterval(() => {
        if (count++ > 10) { clearInterval(twinkle); return; }
        const pt = pts[Math.floor(Math.random() * pts.length)];
        pt.style.transform = 'scale(2.2)';
        pt.style.opacity = '1';
        setTimeout(() => { pt.style.transform = ''; pt.style.opacity = ''; }, 300);
      }, 300);
    }
  }

  /* ── Boot ───────────────────────────────────────────────────────────────── */
  function boot() {
    if (!$('page-loader')) return;

    setTarget(25);
    setTimeout(() => setTarget(60), 100);
    setTimeout(() => setTarget(90), 300);

    revealLetters();
    runBar();
    runStatus();

    if (isMobile) initMobileSplash();

    // Hide as soon as DOM content is ready + small grace period
    const grace = isMobile ? 600 : 750;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => setTimeout(hide, grace), { once: true });
    } else {
      setTimeout(hide, grace);
    }

    // Absolute hard caps — nobody waits more than 2.5s
    setTimeout(hide, isMobile ? 2000 : 2500);
  }

  /* ── Entry ──────────────────────────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
