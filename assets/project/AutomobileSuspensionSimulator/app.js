/**
 * app.js — Main Application Controller
 */

'use strict';

// ── Global state ──────────────────────────────────────────
const AppState = {
  running:  false,
  paused:   false,
  rafId:    null,
};

// Module singletons
let physics  = null;
let renderer = null;
let graphs   = null;

// ── Helpers ───────────────────────────────────────────────
function $(id) { return document.getElementById(id); }

function readParams() {
  return {
    ms:        parseFloat($('mass').value),
    mu:        parseFloat($('wheel-mass').value),
    ks:        parseFloat($('spring').value),
    cs:        parseFloat($('damping').value),
    kt:        parseFloat($('tyre').value),
    g:         parseFloat($('gravity').value),
    dt:        parseFloat($('timestep').value),   // ms (physics.js converts to s)
    roadType:  $('road-type').value,
    amplitude: parseFloat($('amplitude').value),
    frequency: parseFloat($('frequency').value),
    speed:     parseFloat($('speed').value) / 3.6, // km/h → m/s
    simSpeed:  parseFloat($('sim-speed').value),
  };
}

// ── Init ──────────────────────────────────────────────────
function initModules() {
  const p = readParams();
  physics = new QuarterCarPhysics(p);

  if (!renderer) renderer = new SuspensionRenderer('sim-canvas');

  // Always recreate panels — canvas dimensions may have changed since last run
  graphs = createGraphPanels();

  updateBadges();
}

function updateBadges() {
  if (!physics) return;
  const { wn, zeta } = physics.getSystemProperties();
  const zetaStr = `\u03B6 = ${zeta.toFixed(3)}`;
  const wnStr   = `\u03C9\u2099 = ${wn.toFixed(2)} rad/s`;
  // Update right-panel system props
  const zEl = $('damping-ratio-right');
  const wEl = $('nat-freq-right');
  if (zEl) zEl.textContent = zetaStr;
  if (wEl) wEl.textContent = wnStr;
  // Legacy IDs still present in DOM (viewport header removed, but keep safe)
  const zOld = $('damping-ratio-display');
  const wOld = $('nat-freq-display');
  if (zOld) zOld.textContent = zetaStr;
  if (wOld) wOld.textContent = wnStr;
}

// ── Animation loop ────────────────────────────────────────
const STEPS_PER_FRAME = 4;

function loop() {
  if (!AppState.running || AppState.paused) return;

  const p = readParams();
  const roadParams = { amplitude: p.amplitude, frequency: p.frequency, speed: p.speed };

  let out;
  for (let i = 0; i < STEPS_PER_FRAME; i++) {
    const yr = getRoadHeight(p.roadType, physics.time, roadParams);
    out = physics.step(yr);
  }

  // Push data to all graphs
  graphs.disp.push(out);
  graphs.vel.push(out);
  graphs.accel.push(out);
  graphs.force.push(out);

  // Render viewport
  renderer.draw(out, physics.time, p.roadType, roadParams);

  // Render graphs
  graphs.disp.render();
  graphs.vel.render();
  graphs.accel.render();
  graphs.force.render();

  // Update HUD
  updateMetrics(out);
  const timeStr = `t = ${physics.time.toFixed(2)} s`;
  $('sim-time').textContent = timeStr;
  const rt = $('sim-time-right');
  if (rt) rt.textContent = timeStr;

  AppState.rafId = requestAnimationFrame(loop);
}

// ── Metrics ───────────────────────────────────────────────
function updateMetrics(out) {
  $('m-body-disp').textContent  = `${out.xs.toFixed(4)} m`;
  $('m-wheel-disp').textContent = `${out.xu.toFixed(4)} m`;
  $('m-accel').textContent      = `${out.bodyAccel.toFixed(2)} m/s\u00B2`;
  $('m-spring-f').textContent   = `${out.springForce.toFixed(0)} N`;
  $('m-damp-f').textContent     = `${out.damperForce.toFixed(0)} N`;
  $('m-road').textContent       = `${out.yr.toFixed(4)} m`;
}

// ── Status badge ──────────────────────────────────────────
function setStatus(state) {
  const badge = $('sim-status');
  badge.className = `status-badge ${state}`;
  // Preserve the inner dot span, update only the text node
  badge.innerHTML = `<span class="status-dot"></span>${state.toUpperCase()}`;
}

// ── Button handlers ───────────────────────────────────────
function onStart() {
  if (AppState.running) return;
  initModules();
  AppState.running = true;
  AppState.paused  = false;
  setStatus('running');
  $('btn-start').disabled = true;
  $('btn-pause').disabled = false;
  AppState.rafId = requestAnimationFrame(loop);
}

function onPause() {
  if (!AppState.running) return;
  AppState.paused = !AppState.paused;

  if (AppState.paused) {
    cancelAnimationFrame(AppState.rafId);
    $('btn-pause').innerHTML = '<span class="btn-icon">▶</span><span class="btn-label">Resume</span>';
    setStatus('paused');
  } else {
    $('btn-pause').innerHTML = '<span class="btn-icon">⏸</span><span class="btn-label">Pause</span>';
    setStatus('running');
    AppState.rafId = requestAnimationFrame(loop);
  }
}

function onReset() {
  cancelAnimationFrame(AppState.rafId);
  AppState.running = false;
  AppState.paused  = false;

  $('btn-start').disabled  = false;
  $('btn-pause').disabled  = true;
  $('btn-pause').innerHTML = '<span class="btn-icon">⏸</span><span class="btn-label">Pause</span>';
  $('sim-time').textContent  = 't = 0.00 s';
  const rt = $('sim-time-right');
  if (rt) rt.textContent = 't = 0.00 s';
  setStatus('stopped');

  initModules();
  renderer.drawIdle();
}

// ── Slider live labels + live physics update ──────────────
const SLIDER_MAP = [
  ['mass',       'val-mass',       v => `${v} kg`],
  ['wheel-mass', 'val-wheel-mass', v => `${v} kg`],
  ['spring',     'val-spring',     v => `${parseFloat(v).toLocaleString()} N/m`],
  ['damping',    'val-damping',    v => `${v} N\u00B7s/m`],
  ['tyre',       'val-tyre',       v => `${parseFloat(v).toLocaleString()} N/m`],
  ['amplitude',  'val-amp',        v => `${parseFloat(v).toFixed(3)} m`],
  ['frequency',  'val-freq',       v => `${parseFloat(v).toFixed(1)} Hz`],
  ['speed',      'val-speed',      v => `${v} km/h`],
  ['timestep',   'val-dt',         v => `${v} ms`],
  ['sim-speed',  'val-simspeed',   v => `${parseFloat(v).toFixed(1)}\u00D7`],
  ['gravity',    'val-gravity',    v => `${parseFloat(v).toFixed(2)} m/s\u00B2`],
];

function initSliders() {
  SLIDER_MAP.forEach(([inputId, labelId, fmt]) => {
    const input = $(inputId);
    const label = $(labelId);
    if (!input || !label) return;

    // Set initial label value
    label.textContent = fmt(input.value);

    // Set initial track fill
    const setPct = el => {
      const min = parseFloat(el.min) || 0;
      const max = parseFloat(el.max) || 100;
      const val = parseFloat(el.value);
      el.style.setProperty('--pct', ((val - min) / (max - min) * 100).toFixed(1) + '%');
    };
    setPct(input);

    input.addEventListener('input', () => {
      label.textContent = fmt(input.value);
      setPct(input);
      // Live-update physics parameters while running
      if (AppState.running && physics) {
        const p = readParams();
        physics.ms = p.ms;
        physics.mu = p.mu;
        physics.ks = p.ks;
        physics.cs = p.cs;
        physics.kt = p.kt;
        physics.g  = p.g;
        physics.dt = p.dt / 1000;
        updateBadges();
      }
    });
  });
}

// ── Canvas resize ─────────────────────────────────────────
function resizeCanvases() {
  // Graph canvases
  ['graph-disp', 'graph-vel', 'graph-accel', 'graph-force'].forEach(id => {
    const el   = $(id);
    if (!el) return;
    const card = el.closest('.graph-card');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const headerH = card.querySelector('.card-header') ? card.querySelector('.card-header').offsetHeight : 32;
    if (rect.width > 0 && rect.height > 0) {
      el.width  = Math.floor(rect.width);
      el.height = Math.max(60, Math.floor(rect.height - headerH));
    }
  });

  // Viewport canvas
  const simCanvas = $('sim-canvas');
  if (simCanvas) {
    const card = simCanvas.closest('.viewport-card');
    if (card) {
      const rect    = card.getBoundingClientRect();
      const headerH = card.querySelector('.card-header') ? card.querySelector('.card-header').offsetHeight : 32;
      if (rect.width > 0) {
        simCanvas.width  = Math.floor(rect.width);
        simCanvas.height = Math.max(180, Math.floor(rect.height - headerH));
      }
    }
  }

  // Redraw static frame after resize
  if (renderer) {
    if (!AppState.running || AppState.paused) renderer.drawIdle();
  }
  if (graphs) {
    Object.values(graphs).forEach(g => {
      if (g.buffer.length === 0) g._drawEmpty();
      else g.render();
    });
  }
}

// ── Boot ──────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  // ── Theme toggle ────────────────────────────────────────
  const html         = document.documentElement;
  const themeBtn     = $('theme-toggle');
  const themeIcon    = themeBtn.querySelector('.theme-toggle-icon');
  const themeLabel   = themeBtn.querySelector('.theme-toggle-label');

  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    if (theme === 'light') {
      themeIcon.textContent  = '☀️';
      themeLabel.textContent = 'Light';
    } else {
      themeIcon.textContent  = '🌙';
      themeLabel.textContent = 'Dark';
    }
    localStorage.setItem('suspension-theme', theme);
  }

  // Load saved preference (default: dark)
  applyTheme(localStorage.getItem('suspension-theme') || 'dark');

  themeBtn.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(next);
  });

  // Wire buttons
  $('btn-start').addEventListener('click', onStart);
  $('btn-pause').addEventListener('click', onPause);
  $('btn-reset').addEventListener('click', onReset);

  // Wire sliders
  initSliders();

  // Initial canvas sizing then module init
  setTimeout(() => {
    resizeCanvases();
    initModules();
    if (renderer) renderer.drawIdle();
  }, 60);

  // Resize handler
  window.addEventListener('resize', () => {
    clearTimeout(window._resizeTimer);
    window._resizeTimer = setTimeout(resizeCanvases, 120);
  });
});
