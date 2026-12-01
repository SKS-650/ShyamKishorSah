/**
 * renderer.js — 2D Canvas Animation for Quarter-Car Suspension
 */

'use strict';

class SuspensionRenderer {
  constructor(canvasId) {
    this.canvasId   = canvasId;
    this.canvas     = document.getElementById(canvasId);
    this.ctx        = this.canvas.getContext('2d');
    this.wheelAngle = 0;

    this.colors = {
      spring:  '#b066ff',
      damperP: '#aaaacc',
      damper:  '#666688',
      accent:  '#4a9eff',
      green:   '#3ecf8e',
      red:     '#ff5a5a',
      text:    '#8891a8',
    };

    // Draw the idle (stopped) frame
    this.drawIdle();
  }

  // ── helpers ──────────────────────────────────────────────

  get W() { return this.canvas.width; }
  get H() { return this.canvas.height; }

  /** Polyfill for roundRect — draws a plain rect if unavailable */
  _roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y,     x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x,     y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x,     y,     x + r, y);
    ctx.closePath();
  }

  // ── public API ───────────────────────────────────────────

  drawIdle() {
    this.draw(
      { xs: 0, xu: 0, yr: 0, springForce: 0, damperForce: 0, bodyAccel: 0, xs_dot: 0, xu_dot: 0 },
      0, 'flat', { amplitude: 0.05, frequency: 1.5, speed: 16.67 }
    );
  }

  draw(state, time, roadType, roadParams) {
    const ctx = this.ctx;
    const W   = this.W;
    const H   = this.H;
    ctx.clearRect(0, 0, W, H);

    const speed        = roadParams.speed || 16.67;
    const tyreRadiusPx = Math.max(28, Math.min(46, H * 0.16));
    const SCALE        = 600;   // px per metre
    const cx           = W / 2;

    // Wheel rotation
    this.wheelAngle += speed / 0.3 * (1 / 60);

    // Vertical layout (ground at 88% of canvas height)
    const groundY = H * 0.88;
    const roadY   = groundY + state.yr * SCALE;
    const wheelY  = roadY   - tyreRadiusPx + state.xu * SCALE;

    const bodyH   = Math.max(44, H * 0.22);
    const bodyW   = Math.max(160, W * 0.28);
    const nomGap  = tyreRadiusPx + H * 0.26;
    const bodyY   = wheelY - tyreRadiusPx - nomGap + state.xs * SCALE;

    this._drawBackground(ctx, W, H, groundY);
    this._drawRoadSurface(ctx, W, H, groundY, time, roadType, roadParams);
    this._drawSpring(ctx, cx - 18, wheelY - tyreRadiusPx, bodyY + bodyH);
    this._drawDamper(ctx, cx + 18, wheelY - tyreRadiusPx, bodyY + bodyH);
    this._drawWheel(ctx, cx, wheelY, tyreRadiusPx);
    this._drawBody(ctx, cx, bodyY, bodyW, bodyH, state);
    this._drawLabels(ctx, state);
    this._drawForceArrow(ctx, cx, bodyW, bodyY, state.bodyAccel);
  }

  // ── drawing helpers ──────────────────────────────────────

  _drawBackground(ctx, W, H, groundY) {
    // Sky
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#05070e');
    sky.addColorStop(1, '#0d1220');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, groundY);

    // Ground
    const grd = ctx.createLinearGradient(0, groundY, 0, H);
    grd.addColorStop(0, '#0e1525');
    grd.addColorStop(1, '#080c15');
    ctx.fillStyle = grd;
    ctx.fillRect(0, groundY, W, H - groundY);

    // Horizon
    ctx.strokeStyle = '#1a2035';
    ctx.lineWidth   = 1;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(W, groundY);
    ctx.stroke();
  }

  _drawRoadSurface(ctx, W, H, groundY, time, roadType, roadParams) {
    const SCALE = 600;
    const pts   = 120;
    const dx    = W / pts;
    const speed = roadParams.speed || 1;

    // Filled road body
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let i = 0; i <= pts; i++) {
      const x         = i * dx;
      const dtOffset  = (x - W / 2) / speed;
      const yrS       = getRoadHeight(roadType, time + dtOffset, roadParams);
      const y         = groundY + yrS * SCALE;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    const fill = ctx.createLinearGradient(0, groundY, 0, groundY + 30);
    fill.addColorStop(0, '#2a3550');
    fill.addColorStop(1, '#171e30');
    ctx.fillStyle = fill;
    ctx.fill();

    // Surface line
    ctx.beginPath();
    for (let i = 0; i <= pts; i++) {
      const x        = i * dx;
      const dtOffset = (x - W / 2) / speed;
      const yrS      = getRoadHeight(roadType, time + dtOffset, roadParams);
      const y        = groundY + yrS * SCALE;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#3d5080';
    ctx.lineWidth   = 2;
    ctx.stroke();

    // Dashed centre lane marking
    ctx.setLineDash([18, 14]);
    ctx.strokeStyle = 'rgba(245,200,66,0.2)';
    ctx.lineWidth   = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, groundY + 14);
    ctx.lineTo(W, groundY + 14);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  _drawSpring(ctx, cx, bottomY, topY) {
    const height = topY - bottomY;
    if (height < 4) return;
    const coils  = 7;
    const coilW  = 14;
    const segH   = height / (coils * 2 + 2);

    ctx.strokeStyle = this.colors.spring;
    ctx.lineWidth   = 2;
    ctx.shadowColor = this.colors.spring;
    ctx.shadowBlur  = 5;
    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx, topY + segH);
    for (let i = 0; i < coils; i++) {
      const y1 = topY + segH + i * 2 * segH;
      const y2 = y1 + segH;
      ctx.lineTo(cx + coilW, y1 + segH / 2);
      ctx.lineTo(cx - coilW, y2 - segH / 2);
      ctx.lineTo(cx, y2);
    }
    ctx.lineTo(cx, bottomY);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  _drawDamper(ctx, cx, bottomY, topY) {
    const height = topY - bottomY;
    if (height < 4) return;
    const midY  = topY  + height * 0.35;
    const cylH  = height * 0.42;
    const cylW  = 9;

    // Top rod
    ctx.strokeStyle = this.colors.damperP;
    ctx.lineWidth   = 3;
    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx, midY);
    ctx.stroke();

    // Cylinder
    ctx.fillStyle   = this.colors.damper;
    ctx.strokeStyle = '#888899';
    ctx.lineWidth   = 1.5;
    this._roundRect(ctx, cx - cylW / 2, midY, cylW, cylH, 2);
    ctx.fill();
    ctx.stroke();

    // Bottom rod
    ctx.strokeStyle = this.colors.damperP;
    ctx.lineWidth   = 3;
    ctx.beginPath();
    ctx.moveTo(cx, midY + cylH);
    ctx.lineTo(cx, bottomY);
    ctx.stroke();

    // Brackets
    ctx.strokeStyle = '#6668aa';
    ctx.lineWidth   = 2;
    [topY, bottomY].forEach(y => {
      ctx.beginPath();
      ctx.moveTo(cx - 7, y);
      ctx.lineTo(cx + 7, y);
      ctx.stroke();
    });
  }

  _drawWheel(ctx, cx, cy, r) {
    // Outer tyre
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle   = '#1a1a22';
    ctx.fill();
    ctx.strokeStyle = '#555566';
    ctx.lineWidth   = 6;
    ctx.stroke();

    // Rim + spokes
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.wheelAngle);

    ctx.beginPath();
    ctx.arc(0, 0, r - 8, 0, Math.PI * 2);
    ctx.fillStyle   = '#2a2a3a';
    ctx.fill();
    ctx.strokeStyle = '#4a5070';
    ctx.lineWidth   = 1.5;
    ctx.stroke();

    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.strokeStyle = '#4a5070';
      ctx.lineWidth   = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (r - 10), Math.sin(a) * (r - 10));
      ctx.stroke();
    }

    // Hub cap
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#6a7090';
    ctx.fill();

    ctx.restore();
  }

  _drawBody(ctx, cx, topY, w, h, state) {
    const x = cx - w / 2;

    // Glow
    ctx.shadowColor = 'rgba(74,158,255,0.2)';
    ctx.shadowBlur  = 18;

    // Chassis
    const grad = ctx.createLinearGradient(x, topY, x, topY + h);
    grad.addColorStop(0, '#2a4d8f');
    grad.addColorStop(1, '#1a2d5f');
    ctx.fillStyle   = grad;
    ctx.strokeStyle = 'rgba(74,158,255,0.4)';
    ctx.lineWidth   = 1.5;
    this._roundRect(ctx, x, topY, w, h, 6);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Roof
    const rw = w * 0.6, rh = Math.max(20, h * 0.45);
    const rx = cx - rw / 2, ry = topY - rh;
    const rg = ctx.createLinearGradient(rx, ry, rx, topY);
    rg.addColorStop(0, '#1a3060');
    rg.addColorStop(1, '#1a2d5f');
    ctx.fillStyle   = rg;
    ctx.strokeStyle = 'rgba(74,158,255,0.25)';
    ctx.lineWidth   = 1.5;
    this._roundRect(ctx, rx, ry, rw, rh + 2, 6);
    ctx.fill();
    ctx.stroke();

    // Windscreen tint
    ctx.fillStyle = 'rgba(122,176,255,0.07)';
    this._roundRect(ctx, rx + 6, ry + 4, rw - 12, rh - 6, 3);
    ctx.fill();

    // Acceleration colour bar
    const aMax   = 15;
    const aRatio = Math.max(-1, Math.min(1, state.bodyAccel / aMax));
    const barW   = (w - 16) * Math.abs(aRatio);
    if (barW > 1) {
      ctx.fillStyle = (aRatio >= 0 ? '#3ecf8e' : '#ff5a5a') + 'aa';
      const barX = aRatio >= 0 ? cx - barW / 2 : cx - barW / 2;
      this._roundRect(ctx, cx - (w - 16) / 2, topY + h - 10, barW, 5, 2);
      ctx.fill();
    }
  }

  _drawForceArrow(ctx, cx, bodyW, bodyY, accel) {
    if (Math.abs(accel) < 0.3) return;
    const dir   = accel >= 0 ? -1 : 1;
    const len   = Math.min(38, Math.abs(accel) * 2.2);
    const x     = cx + bodyW / 2 + 18;
    const y     = bodyY + 28;

    const col   = dir < 0 ? '#ff5a5a' : '#3ecf8e';
    ctx.strokeStyle = col;
    ctx.lineWidth   = 2;
    ctx.shadowColor = col;
    ctx.shadowBlur  = 7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + dir * len);
    ctx.stroke();

    ctx.fillStyle = col;
    ctx.beginPath();
    const ay = y + dir * len;
    ctx.moveTo(x, ay + dir * 7);
    ctx.lineTo(x - 4, ay);
    ctx.lineTo(x + 4, ay);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  _drawLabels(ctx, state) {
    ctx.font      = '10px Consolas, monospace';
    ctx.fillStyle = '#8891a8';
    ctx.textAlign = 'left';
    const lines = [
      `xs = ${state.xs.toFixed(4)} m`,
      `xu = ${state.xu.toFixed(4)} m`,
      `yr = ${state.yr.toFixed(4)} m`,
      `a  = ${state.bodyAccel.toFixed(2)} m/s²`,
    ];
    lines.forEach((txt, i) => ctx.fillText(txt, 8, 14 + i * 14));
  }
}
