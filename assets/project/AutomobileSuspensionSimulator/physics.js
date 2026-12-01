/**
 * physics.js — Quarter-Car Two-DOF Suspension Physics Engine
 *
 * Two-DOF Quarter Car Model:
 *   Sprung mass   (ms) = vehicle body
 *   Unsprung mass (mu) = wheel + axle assembly
 *
 * State vector: [xs, xs_dot, xu, xu_dot]
 *   xs     = sprung mass (body) displacement  (m, positive up)
 *   xs_dot = sprung mass velocity             (m/s)
 *   xu     = unsprung mass (wheel) displacement (m)
 *   xu_dot = unsprung mass velocity           (m/s)
 *
 * Equations of Motion (Newton's 2nd Law):
 *
 *   ms * xs_ddot = -ks*(xs - xu) - cs*(xs_dot - xu_dot)
 *   mu * xu_ddot =  ks*(xs - xu) + cs*(xs_dot - xu_dot) - kt*(xu - yr)
 *
 * Where:
 *   ks = suspension spring stiffness (N/m)
 *   cs = suspension damping coefficient (N·s/m)
 *   kt = tyre stiffness (N/m)
 *   yr = road profile displacement (m)
 *
 * Numerical Integration: 4th-Order Runge-Kutta (RK4)
 */

'use strict';

class QuarterCarPhysics {
  constructor(params) {
    this.reset(params);
  }

  /**
   * Reset simulation state with new parameters.
   * @param {Object} params - Vehicle & simulation parameters
   */
  reset(params) {
    this.ms = params.ms ?? 350;      // sprung mass (kg)
    this.mu = params.mu ?? 40;       // unsprung mass (kg)
    this.ks = params.ks ?? 15000;    // suspension spring stiffness (N/m)
    this.cs = params.cs ?? 1500;     // suspension damping (N·s/m)
    this.kt = params.kt ?? 150000;   // tyre stiffness (N/m)
    this.g  = params.g  ?? 9.81;     // gravity (m/s²)
    this.dt = (params.dt ?? 5) / 1000; // time step in seconds

    // Equilibrium offsets (static deflection under gravity)
    const totalWeight = (this.ms + this.mu) * this.g;
    this.xs0 = -totalWeight / this.ks;      // static spring deflection
    this.xu0 = -totalWeight / this.kt;      // static tyre deflection

    // State: [xs_rel, xs_dot, xu_rel, xu_dot]
    // Relative to equilibrium so gravity drops out of EOM
    this.state = [0, 0, 0, 0];
    this.time  = 0;

    // Stored outputs for rendering / graphing
    this.out = this._emptyOutput();
  }

  _emptyOutput() {
    return {
      time: 0,
      xs: 0, xs_dot: 0,
      xu: 0, xu_dot: 0,
      yr: 0,
      springForce: 0,
      damperForce: 0,
      bodyAccel: 0,
      suspTravel: 0,
    };
  }

  /**
   * Equations of motion — returns state derivatives.
   * Working in perturbation (relative-to-equilibrium) coordinates,
   * so the constant gravity terms cancel exactly.
   *
   * @param {number[]} s   - state [xs, xs_dot, xu, xu_dot]
   * @param {number}   yr  - road displacement (m)
   * @returns {number[]} derivatives [xs_dot, xs_ddot, xu_dot, xu_ddot]
   */
  _derivatives(s, yr) {
    const [xs, xs_dot, xu, xu_dot] = s;
    const suspDef   = xs - xu;                         // suspension deflection
    const suspRate  = xs_dot - xu_dot;                 // suspension deflection rate
    const tyreDefl  = xu - yr;                         // tyre deflection

    const Fs = this.ks * suspDef;                      // spring force
    const Fd = this.cs * suspRate;                     // damper force
    const Ft = this.kt * tyreDefl;                     // tyre force

    const xs_ddot = -(Fs + Fd) / this.ms;
    const xu_ddot =  (Fs + Fd - Ft) / this.mu;

    return [xs_dot, xs_ddot, xu_dot, xu_ddot];
  }

  /**
   * Advance simulation by one time step using RK4.
   * @param {number} yr - road profile value at current time (m)
   */
  step(yr) {
    const h = this.dt;
    const s = this.state;

    // RK4 coefficients
    const k1 = this._derivatives(s, yr);
    const s2 = s.map((v, i) => v + 0.5 * h * k1[i]);
    const k2 = this._derivatives(s2, yr);
    const s3 = s.map((v, i) => v + 0.5 * h * k2[i]);
    const k3 = this._derivatives(s3, yr);
    const s4 = s.map((v, i) => v + h * k3[i]);
    const k4 = this._derivatives(s4, yr);

    // Weighted average
    this.state = s.map((v, i) =>
      v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])
    );

    this.time += h;

    // Compute derived quantities
    const [xs, xs_dot, xu, xu_dot] = this.state;
    const suspDef   = xs - xu;               // suspension travel (m)
    const suspRate  = xs_dot - xu_dot;       // suspension velocity (m/s)

    // Force the spring exerts on the sprung mass (positive = pushes body up)
    const springForce = -(this.ks * suspDef);
    // Force the damper exerts on the sprung mass (positive = pushes body up)
    const damperForce = -(this.cs * suspRate);

    // Body acceleration from suspension forces only
    const bodyAccel = (springForce + damperForce) / this.ms;

    this.out = {
      time:  this.time,
      xs,    xs_dot,
      xu,    xu_dot,
      yr,
      springForce,
      damperForce,
      bodyAccel,
      suspTravel: suspDef,
    };

    return this.out;
  }

  /**
   * Derived system properties (for display).
   */
  getSystemProperties() {
    const wn = Math.sqrt(this.ks / this.ms);          // natural frequency (rad/s)
    const cc = 2 * Math.sqrt(this.ks * this.ms);      // critical damping
    const zeta = this.cs / cc;                         // damping ratio
    return { wn, zeta };
  }
}
