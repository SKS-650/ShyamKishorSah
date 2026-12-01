/**
 * graphs.js — Real-Time Graph Engine
 * Simple, robust scrolling time-series plots on Canvas.
 */

'use strict';

class GraphPanel {
  constructor(canvasId, series, opts) {
    opts = opts || {};

    this.canvas  = document.getElementById(canvasId);
    this.ctx     = this.canvas.getContext('2d');
    this.series  = series;                        // [{key, color}]
    this.bufSize = opts.bufferSize || 500;

    // Y-axis range — fixed, never auto-collapsed
    this.yMin = opts.yMin !== undefined ? opts.yMin : -1;
    this.yMax = opts.yMax !== undefined ? opts.yMax :  1;

    // Running peak tracker — only ever expands the range
    this._peakMin = this.yMin;
    this._peakMax = this.yMax;

    this.buffer = [];
    this._drawEmpty();
  }

  /* ── Add one physics output frame ─────────────────────── */
  push(pt) {
    this.buffer.push(pt);
    if (this.buffer.length > this.bufSize) this.buffer.shift();

    // Expand range if data exceeds current window (with 20% headroom)
    this.series.forEach(s => {
      const v = pt[s.key];
      if (v == null || !isFinite(v)) return;
      const hi = Math.abs(v) * 1.25;          // headroom factor
      if ( v > this._peakMax) this._peakMax =  hi;
      if ( v < this._peakMin) this._peakMin = -hi;
    });

    // Keep symmetric around zero (oscillating signals look best this way)
    const half = Math.max(Math.abs(this._peakMin), Math.abs(this._peakMax));
    if (half > Math.abs(this.yMax)) {
      this.yMax =  half;
      this.yMin = -half;
    }
  }

  /* ── Render the graph onto its canvas ──────────────────── */
  render() {
    const ctx = this.ctx;
    const W   = this.canvas.width;
    const H   = this.canvas.height;
    if (W < 20 || H < 20) return;

    /* Padding */
    const PL = 52, PR = 8, PT = 10, PB = 22;
    const pw = W - PL - PR;
    const ph = H - PT - PB;
    if (pw < 4 || ph < 4) return;

    /* Guarantee a non-zero, non-NaN range */
    let lo = this.yMin, hi = this.yMax;
    if (!isFinite(lo) || !isFinite(hi) || hi - lo < 1e-9) {
      const mid = isFinite(lo + hi) ? (lo + hi) / 2 : 0;
      lo = mid - 1; hi = mid + 1;
    }
    const range = hi - lo;

    /* Y → pixel helper */
    const py = v => PT + ph - ((v - lo) / range) * ph;

    /* ── Background ──────────────────────────────────────── */
    ctx.fillStyle = '#0a0c12';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#0d1020';
    ctx.fillRect(PL, PT, pw, ph);

    /* ── Grid & Y labels ─────────────────────────────────── */
    ctx.font      = '9px Consolas, monospace';
    ctx.textAlign = 'right';

    const STEPS = 4;
    for (let i = 0; i <= STEPS; i++) {
      const v = lo + range * (i / STEPS);
      const y = PT + ph - (i / STEPS) * ph;

      ctx.strokeStyle = '#1e2230';
      ctx.lineWidth   = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(PL, y); ctx.lineTo(PL + pw, y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#6a7090';
      ctx.fillText(_fmt(v), PL - 3, y + 3);
    }

    /* ── Zero line ───────────────────────────────────────── */
    if (lo < 0 && hi > 0) {
      const zy = py(0);
      ctx.strokeStyle = '#2e3d66';
      ctx.lineWidth   = 1.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(PL, zy); ctx.lineTo(PL + pw, zy);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    /* ── X-axis border ───────────────────────────────────── */
    ctx.strokeStyle = '#2a2f42';
    ctx.lineWidth   = 1;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(PL, PT + ph); ctx.lineTo(PL + pw, PT + ph);
    ctx.stroke();

    /* ── Data lines ──────────────────────────────────────── */
    if (this.buffer.length < 2) return;

    const n = this.buffer.length;

    this.series.forEach((s, si) => {
      ctx.save();
      ctx.strokeStyle = s.color;
      ctx.lineWidth   = 2;
      ctx.shadowColor = s.color;
      ctx.shadowBlur  = 5;
      ctx.lineJoin    = 'round';
      ctx.beginPath();

      let started = false;
      for (let i = 0; i < n; i++) {
        const v = this.buffer[i][s.key];
        if (v == null || !isFinite(v)) continue;

        /* x spreads across the full plot width as buffer fills */
        const x  = PL + (i / (this.bufSize - 1)) * pw;
        const yf = py(v);
        /* Clamp so line never exits the plot box */
        const yc = Math.max(PT, Math.min(PT + ph, yf));

        if (!started) { ctx.moveTo(x, yc); started = true; }
        else            ctx.lineTo(x, yc);
      }

      ctx.stroke();
      ctx.restore();

      /* Current value chip */
      const last = this.buffer[n - 1][s.key];
      if (last != null && isFinite(last)) {
        ctx.fillStyle = s.color;
        ctx.font      = '9px Consolas, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(_fmt(last), PL + pw - 4, PT + 10 + si * 13);
      }
    });

    ctx.textAlign = 'left';
    ctx.shadowBlur = 0;
  }

  /* ── Clear / reset ───────────────────────────────────────  */
  clear() {
    this.buffer   = [];
    this._peakMin = this.yMin;
    this._peakMax = this.yMax;
    this._drawEmpty();
  }

  _drawEmpty() {
    const ctx = this.ctx;
    const W   = this.canvas.width;
    const H   = this.canvas.height;
    ctx.fillStyle = '#0a0c12';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#333a55';
    ctx.font      = '11px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Press Start to run simulation', W / 2, H / 2 + 4);
    ctx.textAlign = 'left';
  }
}

/* ── Number formatter for y-axis ────────────────────────── */
function _fmt(v) {
  if (v === 0 || (Math.abs(v) < 1e-9)) return '0';
  const a = Math.abs(v);
  if (a >= 10000)  return (v / 1000).toFixed(1) + 'k';
  if (a >= 1000)   return v.toFixed(0);
  if (a >= 100)    return v.toFixed(0);
  if (a >= 10)     return v.toFixed(1);
  if (a >= 1)      return v.toFixed(2);
  if (a >= 0.01)   return v.toFixed(3);
  return v.toExponential(1);
}

/* ── Panel factory ───────────────────────────────────────── */
function createGraphPanels() {
  return {

    /* Body displacement (m), Wheel (m), Road input (m) */
    disp: new GraphPanel('graph-disp', [
      { key: 'xs', color: '#4a9eff' },
      { key: 'xu', color: '#3ecf8e' },
      { key: 'yr', color: '#f5c842' },
    ], { yMin: -0.08, yMax: 0.08 }),

    /* Body & wheel velocities (m/s) */
    vel: new GraphPanel('graph-vel', [
      { key: 'xs_dot', color: '#4a9eff' },
      { key: 'xu_dot', color: '#3ecf8e' },
    ], { yMin: -1.5, yMax: 1.5 }),

    /* Body acceleration (m/s²) */
    accel: new GraphPanel('graph-accel', [
      { key: 'bodyAccel', color: '#ff8c42' },
    ], { yMin: -10, yMax: 10 }),

    /* Spring force (N) & Damper force (N) */
    force: new GraphPanel('graph-force', [
      { key: 'springForce', color: '#b066ff' },
      { key: 'damperForce', color: '#ff5a5a' },
    ], { yMin: -1500, yMax: 1500 }),

  };
}
