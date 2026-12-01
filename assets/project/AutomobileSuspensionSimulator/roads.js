/**
 * roads.js — Mathematical Road Profile Generators
 *
 * Each generator is a function:
 *   profile(t, params) → road displacement yr (metres)
 *
 * Road inputs represent the vertical position of the road surface
 * directly under the tyre as a function of time (or position).
 *
 * Position: x_pos = vehicle_speed * t
 */

'use strict';

const RoadProfiles = {

  /**
   * Flat road — no excitation.
   */
  flat(t, p) {
    return 0;
  },

  /**
   * Sinusoidal road — harmonic excitation.
   *   yr(t) = A * sin(2π * f * t)
   * where f can be overridden by vehicle speed and road wavelength.
   */
  sine(t, p) {
    const f = p.frequency;                 // Hz
    const A = p.amplitude;                 // m
    return A * Math.sin(2 * Math.PI * f * t);
  },

  /**
   * Single pothole — Gaussian dip.
   *   Repeats every 20 m of road.
   */
  pothole(t, p) {
    const v  = p.speed;                    // m/s
    const A  = p.amplitude;               // m (depth)
    const L  = 20;                        // repeat every 20 m
    const w  = 0.4;                       // pothole width (m)
    const x  = (v * t) % L;              // position within repeat cycle
    const xc = L / 2;                     // centre position
    // Gaussian dip — negative (downward)
    return -A * Math.exp(-Math.pow((x - xc) / w, 2));
  },

  /**
   * Step / Speed bump — haversine bump.
   *   Repeats every 15 m of road.
   */
  step(t, p) {
    const v  = p.speed;
    const A  = p.amplitude;
    const L  = 15;                        // repeat every 15 m
    const bw = 0.5;                       // bump width (m)
    const x  = (v * t) % L;
    const xc = L / 2;
    // Haversine bump — smooth raised profile
    const d = Math.abs(x - xc);
    if (d > bw) return 0;
    return A * 0.5 * (1 - Math.cos(Math.PI * (1 - d / bw)));
  },

  /**
   * Random / Gravel road — filtered white noise (ISO 8608 approximation).
   * Uses a seeded pseudo-random sequence so the road is repeatable per speed.
   */
  random(t, p) {
    const v  = p.speed;
    const A  = p.amplitude;
    // Sample index along road position
    const x  = v * t;
    // Super-position of harmonics for a realistic rough road PSD
    const result =
      A * 0.4  * Math.sin(2 * Math.PI * 0.8  * t + 0.3) +
      A * 0.3  * Math.sin(2 * Math.PI * 1.7  * t + 1.1) +
      A * 0.2  * Math.sin(2 * Math.PI * 3.1  * t + 2.5) +
      A * 0.15 * Math.sin(2 * Math.PI * 5.3  * t + 0.7) +
      A * 0.1  * Math.sin(2 * Math.PI * 7.9  * t + 1.9) +
      A * 0.08 * Math.sin(2 * Math.PI * 11.2 * t + 3.0) +
      A * 0.05 * Math.sin(2 * Math.PI * 15.7 * t + 0.5);
    return result;
  },

  /**
   * Frequency sweep (chirp) — linearly increasing frequency over 30 s.
   * Useful for observing resonance behaviour.
   */
  chirp(t, p) {
    const A   = p.amplitude;
    const f0  = 0.1;     // start frequency (Hz)
    const f1  = 10.0;    // end frequency (Hz)
    const T   = 30.0;    // sweep duration (s)
    const tc  = t % T;
    const f   = f0 + (f1 - f0) * tc / T;
    return A * Math.sin(2 * Math.PI * f * tc);
  },

};

/**
 * Evaluate road height at time t.
 * @param {string} type   - Road type key
 * @param {number} t      - Simulation time (s)
 * @param {Object} params - { amplitude, frequency, speed }
 */
function getRoadHeight(type, t, params) {
  const fn = RoadProfiles[type] ?? RoadProfiles.flat;
  return fn(t, params);
}
