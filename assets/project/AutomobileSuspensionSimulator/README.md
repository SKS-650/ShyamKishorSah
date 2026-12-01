# Automobile Suspension System Simulator

**A real-time, browser-based engineering simulator built with pure HTML, CSS, and JavaScript.**
Models the dynamic behaviour of a vehicle suspension system using the Quarter-Car two-DOF
mathematical model, solved numerically with 4th-Order Runge-Kutta integration.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Engineering Theory — Suspension Systems](#2-engineering-theory--suspension-systems)
3. [Mathematical Model — Quarter-Car Two-DOF](#3-mathematical-model--quarter-car-two-dof)
4. [Equations of Motion — Full Derivation](#4-equations-of-motion--full-derivation)
5. [Numerical Integration — RK4 Implementation](#5-numerical-integration--rk4-implementation)
6. [System Properties — Natural Frequency & Damping Ratio](#6-system-properties--natural-frequency--damping-ratio)
7. [Road Profile Models — Mathematical Formulas](#7-road-profile-models--mathematical-formulas)
8. [Software Architecture & Module Design](#8-software-architecture--module-design)
9. [System Block Diagram & Data Flow](#9-system-block-diagram--data-flow)
10. [File-by-File Implementation Details](#10-file-by-file-implementation-details)
11. [How to Run](#11-how-to-run)
12. [Input Parameters Reference](#12-input-parameters-reference)
13. [Output Displays Reference](#13-output-displays-reference)
14. [Technology Stack](#14-technology-stack)
15. [Default Parameter Values & Justification](#15-default-parameter-values--justification)
16. [References](#16-references)

---

## 1. Project Overview

This simulator accurately replicates how a vehicle suspension system responds to road
disturbances in real time. It is built entirely as a single-page web application with
zero external dependencies — no frameworks, no libraries, no build step.

**Inspired by:** MATLAB Simulink, MSC Adams, CarSim, Simscape.

**Core capabilities:**
- Solves a 2-DOF system of coupled ordinary differential equations at every animation frame
- Six mathematically generated road surface profiles
- Four real-time scrolling engineering graphs updated ~240 times per second (4 physics steps × 60 fps)
- All vehicle parameters adjustable live while the simulation runs
- System properties (ζ, ωₙ) computed and displayed instantly from slider values

**What makes this different from a simple animation:**
Every visual element — spring length, wheel position, body height, graph values — is driven
directly by the numerical solution of physics equations, not by hand-coded animation curves.
Change the damping slider mid-run and the oscillation decay rate changes immediately because
the actual differential equation coefficient changes.

---

## 2. Engineering Theory — Suspension Systems

### What is a Suspension System?

A vehicle suspension system is the mechanism connecting the vehicle body (chassis) to the
wheels. Its two competing jobs are:

1. **Ride comfort** — isolate the vehicle body from road irregularities so passengers feel
   as little vibration as possible.
2. **Road holding** — keep the tyre in contact with the road at all times so steering,
   braking, and acceleration forces can be transmitted.

These goals directly conflict. A very soft spring maximises comfort but allows excessive
body motion. A very stiff spring maximises road contact but transmits every bump directly
to the passenger.

### Suspension Components Modelled

| Component | Symbol | Physical description |
|-----------|--------|---------------------|
| Suspension spring | kₛ | Coil spring between wheel hub and body |
| Shock absorber (damper) | cₛ | Hydraulic damper in parallel with spring |
| Tyre | kₜ | Tyre acts as a second spring between wheel and road |
| Sprung mass | mₛ | Vehicle body, passengers, engine — everything above the spring |
| Unsprung mass | mᵤ | Wheel, tyre, hub, brake disc — everything below the spring |

### Why Two Masses?

A single-DOF model (just the body) cannot represent the wheel bouncing independently
of the body — a critical real-world phenomenon called "wheel hop" or "tyre resonance".
The Two-DOF Quarter-Car model captures both the body bounce mode (~1–1.5 Hz) and the
wheel hop mode (~10–15 Hz) simultaneously.

---

## 3. Mathematical Model — Quarter-Car Two-DOF

### Physical Diagram

```
         Vehicle Body
    ┌──────────────────┐
    │   Sprung Mass    │   ← mₛ  (body, chassis, passengers)
    │      mₛ         │
    └────────┬─────────┘
             │
          ┌──┴──┐    ← Suspension spring kₛ (in parallel with damper cₛ)
          │kₛ cₛ│
          └──┬──┘
             │
    ┌────────┴─────────┐
    │  Unsprung Mass   │   ← mᵤ  (wheel, axle, tyre, hub)
    │      mᵤ         │
    └────────┬─────────┘
             │
          ┌──┴──┐    ← Tyre spring kₜ (tyre contact stiffness)
          │ kₜ  │
          └──┬──┘
             │
    ══════════╪══════════  ← Road surface  yr(t)
```

### State Variables

| Variable | Symbol | Unit | Description |
|----------|--------|------|-------------|
| Body displacement | xₛ | m | Vertical position of body relative to equilibrium. Positive = upward |
| Body velocity | ẋₛ | m/s | Rate of change of body position |
| Wheel displacement | xᵤ | m | Vertical position of wheel relative to equilibrium. Positive = upward |
| Wheel velocity | ẋᵤ | m/s | Rate of change of wheel position |
| Road input | yr | m | Vertical height of road surface under the tyre |

The full state vector is:  **S = [ xₛ, ẋₛ, xᵤ, ẋᵤ ]**

### Perturbation Coordinates

The simulation works in *perturbation coordinates* — displacements measured relative to
the static equilibrium position where gravity is already balanced by the spring.

Static equilibrium offsets (computed in `physics.js`):
```
xs0 = -(mₛ + mᵤ) × g / kₛ    (static spring deflection, negative = compressed)
xu0 = -(mₛ + mᵤ) × g / kₜ    (static tyre deflection)
```

By working relative to these offsets, the constant gravity terms cancel out of the
equations of motion exactly, simplifying the solver without any loss of accuracy.

---

## 4. Equations of Motion — Full Derivation

### Step 1 — Free Body Diagram Forces

**Forces on the sprung mass (body):**

The body is acted on by:
- Spring force (upward when spring compressed): `Fspring = kₛ × (xᵤ - xₛ)`
- Damper force (upward when spring shortening): `Fdamper = cₛ × (ẋᵤ - ẋₛ)`

**Forces on the unsprung mass (wheel):**

The wheel is acted on by:
- Spring reaction (downward): `-kₛ × (xᵤ - xₛ)`
- Damper reaction (downward): `-cₛ × (ẋᵤ - ẋₛ)`
- Tyre force (upward from road): `kₜ × (yr - xᵤ)`

### Step 2 — Apply Newton's Second Law  (F = ma)

**Sprung mass (body):**
```
mₛ × ẍₛ = kₛ(xᵤ - xₛ) + cₛ(ẋᵤ - ẋₛ)
```

Rearranging (letting suspDef = xₛ - xᵤ,  suspRate = ẋₛ - ẋᵤ):
```
mₛ × ẍₛ = -kₛ × suspDef - cₛ × suspRate
```

**Unsprung mass (wheel):**
```
mᵤ × ẍᵤ = -kₛ(xᵤ - xₛ) - cₛ(ẋᵤ - ẋₛ) + kₜ(yr - xᵤ)
```

Rearranging (letting tyreDefl = xᵤ - yr):
```
mᵤ × ẍᵤ = kₛ × suspDef + cₛ × suspRate - kₜ × tyreDefl
```

### Step 3 — Final Equations of Motion

```
ẍₛ = [ -kₛ(xₛ - xᵤ) - cₛ(ẋₛ - ẋᵤ) ] / mₛ          ... (1)

ẍᵤ = [ +kₛ(xₛ - xᵤ) + cₛ(ẋₛ - ẋᵤ) - kₜ(xᵤ - yr) ] / mᵤ   ... (2)
```

### Step 4 — Derived Output Quantities

After each integration step, the following quantities are computed from the state:

```
suspDef   = xₛ - xᵤ                        (suspension deflection, m)
suspRate  = ẋₛ - ẋᵤ                        (suspension velocity, m/s)

springForce = -(kₛ × suspDef)              (force on body from spring, N)
damperForce = -(cₛ × suspRate)             (force on body from damper, N)

bodyAccel   = (springForce + damperForce) / mₛ   (body acceleration, m/s²)
```

Sign convention: positive force = pushing body upward.

### Step 5 — Matrix Form (State Space)

The system can be written as  Ṡ = A·S + B·u:

```
d/dt [xₛ ]   [  0      1      0      0  ] [xₛ ]   [  0  ]
     [ẋₛ ] = [-kₛ/mₛ -cₛ/mₛ  kₛ/mₛ  cₛ/mₛ] [ẋₛ ] + [  0  ] × yr
     [xᵤ ]   [  0      0      0      1  ] [xᵤ ]   [  0  ]
     [ẋᵤ ]   [kₛ/mᵤ  cₛ/mᵤ -(kₛ+kₜ)/mᵤ -cₛ/mᵤ] [ẋᵤ ]   [kₜ/mᵤ]
```

This is implemented directly in `physics.js → _derivatives()`.

---

## 5. Numerical Integration — RK4 Implementation

### Why RK4?

The equations of motion are a system of coupled ODEs that cannot be solved analytically
when road input `yr(t)` is an arbitrary function. They must be solved numerically by
stepping forward in time.

| Method | Order | Error per step | Stability | Used for |
|--------|-------|----------------|-----------|---------|
| Euler | 1st | O(h²) | Poor | Teaching only |
| Improved Euler | 2nd | O(h³) | Moderate | Simple systems |
| **RK4** | **4th** | **O(h⁵)** | **Excellent** | **This simulator** |
| solve_ivp (SciPy) | adaptive | O(hⁿ) | Excellent | Python tools |

RK4 gives global error O(h⁴) — halving the time step reduces error by a factor of 16.
For suspension dynamics with typical frequencies of 1–15 Hz and a time step of 5 ms,
RK4 is accurate to within numerical noise.

### Algorithm — Step by Step

Given state vector **S(t)** and time step **h**, compute **S(t+h)**:

```
k1 = f( S,              yr(t)   )          ← slope at start of interval

k2 = f( S + h/2 × k1,  yr(t)   )          ← slope at midpoint (using k1)

k3 = f( S + h/2 × k2,  yr(t)   )          ← slope at midpoint (using k2)

k4 = f( S + h × k3,    yr(t)   )          ← slope at end of interval

S(t+h) = S(t) + (h/6) × (k1 + 2k2 + 2k3 + k4)
```

Where `f(S, yr)` returns the state derivatives `[ẋₛ, ẍₛ, ẋᵤ, ẍᵤ]` computed from
the equations of motion.

### Implementation in `physics.js`

```javascript
step(yr) {
    const h = this.dt;           // time step in seconds (e.g. 0.005)
    const s = this.state;        // current [xs, xs_dot, xu, xu_dot]

    const k1 = this._derivatives(s, yr);
    const s2 = s.map((v, i) => v + 0.5 * h * k1[i]);
    const k2 = this._derivatives(s2, yr);
    const s3 = s.map((v, i) => v + 0.5 * h * k2[i]);
    const k3 = this._derivatives(s3, yr);
    const s4 = s.map((v, i) => v + h * k3[i]);
    const k4 = this._derivatives(s4, yr);

    this.state = s.map((v, i) =>
        v + (h / 6) * (k1[i] + 2*k2[i] + 2*k3[i] + k4[i])
    );
    this.time += h;
}
```

### Steps Per Frame

The animation loop runs at ~60 fps via `requestAnimationFrame`. To maintain smooth
physics at the default 5 ms time step, **4 physics steps are executed per frame**:

```
60 fps × 4 steps/frame × 0.005 s/step = 1.2 simulation seconds per real second
```

This means the simulation runs slightly faster than real time, which is intentional
to make oscillations visible without requiring long observation periods.

### Numerical Stability Condition

For RK4 applied to a second-order oscillator, the stability criterion is approximately:

```
h < 2 / ωₙ
```

For ωₙ = 7.9 rad/s (default):  `h < 0.253 s`  — the default 5 ms is far within limits.
For stiff springs (kₛ = 60,000, mₛ = 100 → ωₙ = 24.5 rad/s):  `h < 0.082 s` — still safe.
The Time Step slider allows values up to 20 ms, which remains stable for all default settings.

---

## 6. System Properties — Natural Frequency & Damping Ratio

These two numbers are the most important characterisations of any suspension system.
Both are computed live in `physics.js → getSystemProperties()` and displayed in the
right panel whenever vehicle parameters change.

### Natural Frequency (ωₙ)

The frequency at which the sprung mass oscillates freely when displaced and released.

```
ωₙ = √(kₛ / mₛ)          [rad/s]

fn = ωₙ / (2π)            [Hz]    ← cycles per second
Tn = 1 / fn               [s]     ← period of one oscillation
```

**Default values:**
```
ωₙ = √(15000 / 350) = √42.86 = 6.55 rad/s
fn = 6.55 / 6.283 = 1.04 Hz     ← one bounce every 0.96 seconds
```

**Engineering targets:**

| Vehicle type | fn (Hz) | ωₙ (rad/s) | Subjective feel |
|-------------|---------|-----------|----------------|
| Luxury car | 0.75–1.0 | 4.7–6.3 | Very soft, floaty |
| Passenger car | 1.0–1.5 | 6.3–9.4 | Comfortable ✓ |
| Sports car | 1.5–2.5 | 9.4–15.7 | Firm, responsive |
| Race car | 3.0–5.0 | 18.8–31.4 | Very stiff, harsh |

### Critical Damping Coefficient

The damping value at which the system returns to rest in minimum time without any overshoot:

```
cc = 2 × √(kₛ × mₛ)      [N·s/m]
```

**Default value:**
```
cc = 2 × √(15000 × 350) = 2 × √5,250,000 = 2 × 2291 = 4582 N·s/m
```

### Damping Ratio (ζ)

A dimensionless ratio comparing actual damping to critical damping:

```
ζ = cₛ / cc = cₛ / (2 × √(kₛ × mₛ))
```

**Default value:**
```
ζ = 1500 / 4582 = 0.327    ← lightly underdamped (typical passenger car)
```

**Behaviour by ζ value:**

| ζ | System type | Free vibration response after a bump |
|---|------------|--------------------------------------|
| 0 | Undamped | Oscillates forever, never settles |
| 0 < ζ < 1 | Underdamped | Oscillates with exponentially decaying amplitude |
| ζ = 1 | Critically damped | Returns to rest in minimum time, no overshoot |
| ζ > 1 | Overdamped | Returns to rest slowly, no oscillation |

**Underdamped response envelope (ζ < 1):**
```
x(t) = X₀ × e^(-ζωₙt) × cos(ωd × t + φ)

where:  ωd = ωₙ × √(1 - ζ²)     (damped natural frequency)
```

The envelope `X₀ × e^(-ζωₙt)` is visible in the displacement graph as the
decaying boundary of the oscillation after a single impulse (e.g. pothole hit).

**Settling time (approx. 2% criterion):**
```
ts ≈ 4 / (ζ × ωₙ)
```
For default values: `ts ≈ 4 / (0.327 × 6.55) ≈ 1.87 seconds`

---

## 7. Road Profile Models — Mathematical Formulas

All road profiles are implemented in `roads.js` as pure functions `f(t, params) → yr`.
Road position is `x = v × t` where `v` is vehicle speed in m/s.

### 1. Flat Road
```
yr(t) = 0
```
No excitation. Used for baseline testing and verifying system stability.

---

### 2. Sinusoidal Road
```
yr(t) = A × sin(2π × f × t)

Where:
  A = amplitude (m)   — controls bump height
  f = frequency (Hz)  — controls bump repetition rate
```
Models smooth rolling hills or regular road undulations.
When `f = fn` (natural frequency), **resonance** occurs — body amplitude is maximised.

---

### 3. Pothole (Gaussian Dip)
```
x(t)  = (v × t)  mod  L          (road position, wraps every L = 20 m)
xc    = L / 2                     (pothole centre position)
w     = 0.4 m                     (pothole half-width)

yr(t) = -A × exp( -((x - xc) / w)² )
```
A downward Gaussian dip. The negative sign makes it a hole (downward).
Repeats every 20 m of road travel. The `exp(-u²)` shape gives a smooth
entry and exit, physically consistent with a worn road depression.

---

### 4. Speed Bump (Haversine)
```
x(t)  = (v × t)  mod  L          (wraps every L = 15 m)
xc    = L / 2                     (bump centre)
bw    = 0.5 m                     (bump half-width)
d     = |x - xc|                  (distance from bump centre)

yr(t) = A × 0.5 × (1 - cos(π × (1 - d/bw)))   if d ≤ bw
yr(t) = 0                                        if d > bw
```
A smooth raised half-cosine bump, physically accurate for a well-constructed
speed breaker. The haversine profile produces zero slope at entry and exit.

---

### 5. Random / Gravel Road (Multi-Harmonic Superposition)
```
yr(t) = A × [ 0.40 × sin(2π × 0.8  × t + 0.3)
            + 0.30 × sin(2π × 1.7  × t + 1.1)
            + 0.20 × sin(2π × 3.1  × t + 2.5)
            + 0.15 × sin(2π × 5.3  × t + 0.7)
            + 0.10 × sin(2π × 7.9  × t + 1.9)
            + 0.08 × sin(2π × 11.2 × t + 3.0)
            + 0.05 × sin(2π × 15.7 × t + 0.5) ]
```
Approximates ISO 8608 class C–D road roughness. The decreasing amplitude
coefficients (0.40, 0.30, 0.20...) replicate the 1/f² power spectral density
characteristic of real road surfaces. Seven harmonics span 0.8 to 15.7 Hz,
covering both the body bounce and wheel hop frequency ranges simultaneously.

---

### 6. Frequency Sweep / Chirp
```
tc(t) = t  mod  T                 (time within one sweep, T = 30 s)
f(t)  = f0 + (f1 - f0) × tc / T  (instantaneous frequency, Hz)
          where f0 = 0.1 Hz, f1 = 10.0 Hz

yr(t) = A × sin(2π × f(t) × tc)
```
A linear frequency chirp sweeping from 0.1 Hz to 10 Hz over 30 seconds, then
repeating. Used for identifying the resonance frequency: the displacement graph
shows a clear amplitude peak when `f(t)` passes through `fn = ωₙ / (2π)`.

---

### Road Visualisation in the Viewport

The road surface is drawn by sampling `yr` at 150 points across the canvas width.
For a point at horizontal pixel `x`, the road height is:

```javascript
const dtOffset = (x - W/2) / speed;
const yrSample = getRoadHeight(roadType, time + dtOffset, roadParams);
```

This samples the road at future and past times, showing the road profile ahead
of and behind the wheel contact point, making the scrolling road physically correct.

---

## 8. Software Architecture & Module Design

The project follows **Clean Architecture** principles with strict separation of concerns.
No module depends on another except through well-defined interfaces.

### Design Principles Applied

| Principle | How it is applied |
|-----------|------------------|
| Single Responsibility | Each file does exactly one thing |
| Separation of Concerns | Physics never touches DOM; renderer never modifies state |
| Dependency Inversion | `app.js` owns all wiring; modules know nothing about each other |
| Open/Closed | New road types added by adding one key to `RoadProfiles` object |
| Pure Functions | All road generators are pure `f(t, params) → number` |

### Module Responsibilities

```
physics.js     → ODE solver, state management, force computation
roads.js       → Road profile generators (pure math, no state)
renderer.js    → Canvas 2D animation (reads physics output, draws only)
graphs.js      → Real-time scrolling plots (reads physics output, draws only)
app.js         → Controller: wires modules, owns RAF loop, handles DOM events
index.html     → Structure and layout only, no logic
style.css      → Visual styling only, no layout logic
```

### Data Flow Rule

```
DOM Controls  →  app.js (readParams)  →  physics.js (step)
                                              ↓
                                         out object
                                        ↙    ↓    ↘
                               renderer   graphs   metrics panel
                               (draw)     (push    (DOM update)
                                          render)
```

Physics output flows **outward** from `physics.js`. Nothing flows back in except
parameter updates from sliders (which write directly to `physics.*` properties).

---

## 9. System Block Diagram & Data Flow

### Full System Block Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                        USER INTERFACE                               │
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐  │
│  │ Vehicle      │  │ Road Profile │  │ Simulation Settings      │  │
│  │ Sliders      │  │ Sliders +    │  │ (dt, speed, gravity)     │  │
│  │ ms,mu,ks,cs  │  │ Dropdown     │  │                          │  │
│  │ kt           │  │ A, f, v      │  │ ▶Start ⏸Pause ↺Reset    │  │
│  └──────┬───────┘  └──────┬───────┘  └────────────┬─────────────┘  │
└─────────┼─────────────────┼───────────────────────┼───────────────┘
          │  readParams()   │                        │
          └────────┬────────┘              app.js controls
                   │                                 │
                   ▼                                 ▼
┌──────────────────────────────────┐    ┌────────────────────────────┐
│         roads.js                 │    │        app.js              │
│                                  │    │                            │
│  getRoadHeight(type, t, params)  │    │  requestAnimationFrame     │
│                                  │    │  loop() — called ~60/s     │
│  flat:    yr = 0                 │    │                            │
│  sine:    yr = A·sin(2πft)       │    │  Per frame:               │
│  pothole: yr = -A·exp(-u²)       │    │  ① call getRoadHeight     │
│  step:    yr = A·haversine       │    │  ② call physics.step(yr)  │
│  random:  yr = Σ harmonics       │    │  ③ call renderer.draw     │
│  chirp:   yr = A·sin(2πf(t)t)    │    │  ④ call graphs.push/render│
│                                  │    │  ⑤ update DOM metrics     │
└─────────────┬────────────────────┘    └────────────────────────────┘
              │ yr (metres)
              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     physics.js — QuarterCarPhysics                  │
│                                                                     │
│  State: S = [xs, xs_dot, xu, xu_dot]                               │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  _derivatives(S, yr)                                        │   │
│  │                                                             │   │
│  │  suspDef  = xs - xu                                        │   │
│  │  suspRate = xs_dot - xu_dot                                │   │
│  │  tyreDefl = xu - yr                                        │   │
│  │                                                             │   │
│  │  Fs = ks × suspDef    (spring force)                       │   │
│  │  Fd = cs × suspRate   (damper force)                       │   │
│  │  Ft = kt × tyreDefl   (tyre force)                         │   │
│  │                                                             │   │
│  │  ẍs = -(Fs + Fd) / ms                                     │   │
│  │  ẍu = +(Fs + Fd - Ft) / mu                                │   │
│  │                                                             │   │
│  │  returns [xs_dot, ẍs, xu_dot, ẍu]                        │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                         ↑                                           │
│  ┌──────────────────────┴──────────────────────────────────────┐   │
│  │  step(yr) — RK4 integration                                  │   │
│  │                                                              │   │
│  │  k1 = _derivatives(S, yr)                                   │   │
│  │  k2 = _derivatives(S + h/2·k1, yr)                         │   │
│  │  k3 = _derivatives(S + h/2·k2, yr)                         │   │
│  │  k4 = _derivatives(S + h·k3, yr)                           │   │
│  │                                                              │   │
│  │  S ← S + (h/6)·(k1 + 2k2 + 2k3 + k4)                     │   │
│  │                                                              │   │
│  │  returns output object {xs, xs_dot, xu, xu_dot,             │   │
│  │    yr, springForce, damperForce, bodyAccel, suspTravel}     │   │
│  └──────────────────────────────────────────────────────────────┘  │
└──────────────────────────────┬──────────────────────────────────────┘
                               │ output object (all quantities)
              ┌────────────────┼─────────────────┐
              ▼                ▼                  ▼
┌─────────────────┐  ┌──────────────────┐  ┌────────────────────────┐
│  renderer.js    │  │   graphs.js      │  │  DOM Metrics Panel     │
│                 │  │                  │  │                        │
│ SuspensionRenderer  │ GraphPanel ×4   │  │  Body Disp.  (xs)      │
│                 │  │                  │  │  Wheel Disp. (xu)      │
│ Draws on Canvas:│  │ disp: xs,xu,yr   │  │  Body Accel. (ẍs)     │
│ • road surface  │  │ vel:  ẋs,ẋu     │  │  Spring Force          │
│ • wheel + rim   │  │ accel: ẍs        │  │  Damper Force          │
│ • coil spring   │  │ force: Fs,Fd     │  │  Road Input (yr)       │
│ • damper        │  │                  │  │                        │
│ • vehicle body  │  │ Scrolling buffer │  │  ζ, ωₙ (system props) │
│ • force arrow   │  │ 500 samples      │  │  t = X.XX s            │
│ • labels        │  │ Auto-scaling Y   │  │                        │
└─────────────────┘  └──────────────────┘  └────────────────────────┘
```

### Animation Loop Timing Diagram

```
Real time:     0ms        16ms       32ms       48ms
               │          │          │          │
RAF frame:     ├──────────┼──────────┼──────────┤
               │          │          │
Physics steps: ├─①─②─③─④─┤─①─②─③─④─┤─①─②─③─④─┤
               │ 4×5ms=20ms simulated per frame
               │
Per step:      getRoadHeight(t) → physics.step(yr) → output object
               t advances by 0.005 s each step
```

### State Transition Diagram

```
         ┌─────────────┐
         │   STOPPED   │◄──────────────────────────┐
         └──────┬──────┘                            │
                │ ▶ Start clicked                   │
                ▼                                   │ ↺ Reset clicked
         ┌─────────────┐                            │
    ┌───►│   RUNNING   │────────────────────────────┤
    │    └──────┬──────┘                            │
    │           │ ⏸ Pause clicked                   │
    │           ▼                                   │
    │    ┌─────────────┐                            │
    └────│   PAUSED    │────────────────────────────┘
         └─────────────┘
           ▶ Resume clicked → back to RUNNING
```

---

## 10. File-by-File Implementation Details

### `physics.js` — QuarterCarPhysics class

**Purpose:** The core numerical engine. Owns all physics state and advances it in time.

**Class structure:**
```
QuarterCarPhysics
├── constructor(params)         → calls reset()
├── reset(params)               → sets ms,mu,ks,cs,kt,g,dt; zeroes state
├── _emptyOutput()              → returns zeroed output object template
├── _derivatives(state, yr)     → computes state derivatives (the ODEs)
├── step(yr)                    → RK4 integration, returns output object
└── getSystemProperties()       → returns { wn, zeta }
```

**Key design decision — perturbation coordinates:**
Rather than tracking absolute positions (which requires subtracting gravity from
every force calculation), the state tracks *deviation from equilibrium*. This means
gravity pre-loads the spring at startup but does not appear in the loop equations.
This is equivalent to what MATLAB Simulink does when you linearise around an operating point.

**Live parameter updates:**
When a slider moves during a running simulation, `app.js` writes directly to
`physics.ms`, `physics.ks`, etc. The next call to `_derivatives()` automatically
uses the new values. No restart required. This is safe because the state vector
itself (positions and velocities) is unchanged — only the coefficients change.

---

### `roads.js` — RoadProfiles object + getRoadHeight()

**Purpose:** Generate road surface height `yr` as a pure function of time and parameters.

**Design — pure functions:**
Every road generator takes `(t, params)` and returns a number. No state, no side effects.
This means roads can be evaluated at any time point in any order, enabling the viewport
to sample ahead/behind the wheel for the scrolling road visualisation.

**getRoadHeight(type, t, params):**
The public API. Looks up the generator from `RoadProfiles[type]`, falls back to `flat`
if an unknown type is provided. This is the null-object pattern for road types.

---

### `renderer.js` — SuspensionRenderer class

**Purpose:** Draw the 2D side-view animation onto the simulation canvas every frame.

**Key coordinate system:**
Canvas Y increases downward. World Y increases upward (positive = up in physics).
Conversion: `canvasY = groundBaseY - physicsY × SCALE`

**Drawing order (painter's algorithm — back to front):**
1. Sky gradient background
2. Road filled polygon + surface line
3. Coil spring (purple, between axle and body bottom)
4. Shock absorber cylinder and rods (grey, beside spring)
5. Wheel (tyre ring + rotating rim + spokes + hub)
6. Vehicle body (chassis rectangle + roof cabin)
7. Force arrow (green = up, red = down, size = |acceleration|)
8. State labels (xs, xu, yr, a in top-left corner)

**`_roundRect()` polyfill:**
`ctx.roundRect()` is not supported in all browsers. The renderer implements it
using `quadraticCurveTo()` for universal compatibility.

---

### `graphs.js` — GraphPanel class + createGraphPanels()

**Purpose:** Maintain a scrolling data buffer and render it as a time-series plot.

**Buffer mechanism:**
Each panel holds a circular buffer of `bufSize = 500` data points. On each `push()`,
the oldest point is removed if the buffer is full (`Array.shift()`). On `render()`,
points are plotted left-to-right across the full plot width, with x position determined
by index: `x = PL + (i / bufSize) × plotWidth`.

**Y-axis auto-scaling:**
The Y axis only ever expands, never shrinks. When a new value exceeds the current range,
the range is expanded by 25% headroom and symmetrised around zero:
```javascript
if (v > this._peakMax) this._peakMax = Math.abs(v) * 1.25;
const half = Math.max(|peakMin|, |peakMax|);
this.yMax = half;   this.yMin = -half;
```
This prevents the scale from collapsing to zero on a flat road while still
auto-ranging to show large signals without clipping.

**Four configured panels:**

| Panel ID | Series | Initial Y range |
|----------|--------|----------------|
| `graph-disp` | xs (blue), xu (green), yr (yellow) | ±0.08 m |
| `graph-vel` | ẋs (blue), ẋu (green) | ±1.5 m/s |
| `graph-accel` | ẍs (orange) | ±10 m/s² |
| `graph-force` | Fs (purple), Fd (red) | ±1500 N |

---

### `app.js` — Application Controller

**Purpose:** Own the RAF animation loop, wire DOM events to modules, manage app state.

**AppState object:**
```javascript
const AppState = {
    running: false,    // simulation is actively computing
    paused:  false,    // simulation is frozen mid-run
    rafId:   null,     // current requestAnimationFrame handle
};
```

**`readParams()` — single source of truth:**
All slider values are read fresh from the DOM every frame. This means there is no
stale parameter cache — whatever the slider shows is what the physics uses.

**`initModules()` — always called on Start and Reset:**
Creates a fresh `QuarterCarPhysics` with current parameters, creates a fresh
`SuspensionRenderer` if not already existing, and always recreates all four
`GraphPanel` instances (to pick up current canvas dimensions after any resize).

**`resizeCanvases()` — responsive canvas sizing:**
Called on page load (after 60 ms delay for layout to settle) and on window resize.
Reads the actual rendered size of each card container via `getBoundingClientRect()`
and sets `canvas.width` and `canvas.height` to match. This ensures 1:1 pixel mapping
and prevents blurry scaled canvas rendering.

**SLIDER_MAP — declarative slider wiring:**
A single array of `[inputId, labelId, formatFn]` tuples drives all slider behaviour.
Each slider gets an `input` event listener that updates the label and, if running,
patches the relevant `physics.*` property directly without restarting.

---

### `index.html` — Application Shell

**Three-column layout:**
```
┌───────────────┬────────────────────────────┬──────────────┐
│  Left Panel   │     Content Area           │  Right Panel │
│  (260px)      │     (flex: 1)              │  (200px)     │
│               │                            │              │
│  VEHICLE      │  ┌─────────────────────┐   │  ▶ Start     │
│  sliders      │  │  2D Viewport Canvas │   │  ⏸ Pause     │
│               │  └─────────────────────┘   │  ↺ Reset     │
│  ROAD PROFILE │  ┌──────┐  ┌──────┐        │              │
│  sliders      │  │graph │  │graph │        │  LIVE        │
│               │  └──────┘  └──────┘        │  METRICS     │
│  SIMULATION   │  ┌──────┐  ┌──────┐        │              │
│  sliders      │  │graph │  │graph │        │  SYSTEM      │
│               │  └──────┘  └──────┘        │  PROPS       │
└───────────────┴────────────────────────────┴──────────────┘
```

Script load order ensures each dependency is available before the next:
```html
<script src="physics.js"></script>   ← QuarterCarPhysics class
<script src="roads.js"></script>     ← getRoadHeight function
<script src="renderer.js"></script>  ← SuspensionRenderer class
<script src="graphs.js"></script>    ← GraphPanel + createGraphPanels
<script src="app.js"></script>       ← wires everything, runs last
```

---

## 11. How to Run

### Option A — Direct File Open (Recommended)

```
1. Download or clone the project folder
2. Double-click  index.html
3. Browser opens the simulator immediately
```

No server, no install, no npm, no build step required.

### Option B — Local HTTP Server (Optional)

```bash
# Python
python -m http.server 8000
# then open: http://localhost:8000

# Node.js
npx serve .
# then open: http://localhost:3000
```

### Browser Compatibility

| Browser | Minimum version | Notes |
|---------|----------------|-------|
| Chrome | 90+ | Recommended |
| Edge | 90+ | Full support |
| Firefox | 88+ | Full support |
| Safari | 14+ | Full support |

Requires: Canvas 2D API, `requestAnimationFrame`, ES6 classes, `Array.map/shift`,
`Math.sqrt/sin/cos/exp`. All supported in every modern browser since 2020.

---

## 12. Input Parameters Reference

### Vehicle Section

| Slider | ID | Range | Default | Physics variable |
|--------|----|-------|---------|-----------------|
| Body Mass | `mass` | 100–1000 kg | 350 kg | `physics.ms` |
| Wheel Mass | `wheel-mass` | 10–150 kg | 40 kg | `physics.mu` |
| Spring Stiffness | `spring` | 2,000–60,000 N/m | 15,000 N/m | `physics.ks` |
| Damping | `damping` | 100–8,000 N·s/m | 1,500 N·s/m | `physics.cs` |
| Tyre Stiffness | `tyre` | 50,000–400,000 N/m | 150,000 N/m | `physics.kt` |

### Road Profile Section

| Control | ID | Range | Default | Used in |
|---------|----|-------|---------|--------|
| Surface Type | `road-type` | 6 options | sine | `getRoadHeight()` |
| Amplitude | `amplitude` | 0.005–0.200 m | 0.05 m | road generator |
| Frequency | `frequency` | 0.2–10 Hz | 1.5 Hz | sine, chirp |
| Vehicle Speed | `speed` | 10–200 km/h | 60 km/h | pothole, step, random |

### Simulation Section

| Slider | ID | Range | Default | Effect |
|--------|----|-------|---------|--------|
| Time Step | `timestep` | 1–20 ms | 5 ms | `physics.dt` |
| Playback Speed | `sim-speed` | 0.1–4× | 1× | visual only |
| Gravity | `gravity` | 1–25 m/s² | 9.81 m/s² | `physics.g` |

---

## 13. Output Displays Reference

### Right Panel — Live Metrics

| Display | DOM ID | Source | Units |
|---------|--------|--------|-------|
| Body Disp. | `m-body-disp` | `out.xs` | m |
| Wheel Disp. | `m-wheel-disp` | `out.xu` | m |
| Body Accel. | `m-accel` | `out.bodyAccel` | m/s² |
| Spring Force | `m-spring-f` | `out.springForce` | N |
| Damper Force | `m-damp-f` | `out.damperForce` | N |
| Road Input | `m-road` | `out.yr` | m |

### Right Panel — System Properties

| Display | DOM ID | Formula | Units |
|---------|--------|---------|-------|
| Damping Ratio | `damping-ratio-right` | `cs / (2√(ks×ms))` | dimensionless |
| Natural Freq. | `nat-freq-right` | `√(ks/ms)` | rad/s |
| Sim. Time | `sim-time-right` | `physics.time` | s |

### Graph Panels

| Canvas ID | Series | Keys plotted | Y range |
|-----------|--------|-------------|---------|
| `graph-disp` | Body/Wheel/Road displacement | xs, xu, yr | ±0.08 m (auto) |
| `graph-vel` | Body/Wheel velocity | xs_dot, xu_dot | ±1.5 m/s (auto) |
| `graph-accel` | Body acceleration | bodyAccel | ±10 m/s² (auto) |
| `graph-force` | Spring & Damper forces | springForce, damperForce | ±1500 N (auto) |

---

## 14. Technology Stack

| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| Language | JavaScript | ES6+ | All logic |
| Physics | Custom RK4 engine | — | ODE integration |
| Rendering | HTML5 Canvas 2D | — | Animation + graphs |
| UI Framework | None | — | Pure HTML + CSS |
| Layout | CSS Flexbox | — | Three-column layout |
| Math | Native `Math.*` | — | sin, cos, exp, sqrt |
| Data | In-memory arrays | — | Circular graph buffers |
| Build tool | None required | — | Open index.html directly |
| Dependencies | Zero | — | No npm, no CDN |
| IDE | VS Code (recommended) | — | Development |
| Version control | Git | — | Source management |

---

## 15. Default Parameter Values & Justification

Default values represent a mid-size passenger sedan (one corner = ¼ vehicle).

| Parameter | Default | Justification |
|-----------|---------|---------------|
| Body mass (mₛ) | 350 kg | ¼ of 1400 kg total vehicle mass |
| Wheel mass (mᵤ) | 40 kg | Typical wheel + hub + brake = 35–50 kg |
| Spring stiffness (kₛ) | 15,000 N/m | Comfort-oriented; gives fn = 1.04 Hz |
| Damping (cₛ) | 1,500 N·s/m | ζ = 0.327 (lightly underdamped, typical car) |
| Tyre stiffness (kₜ) | 150,000 N/m | ≈10× suspension spring (standard ratio) |
| Gravity (g) | 9.81 m/s² | Earth standard |
| Road amplitude | 0.05 m | 5 cm — moderate road undulation |
| Road frequency | 1.5 Hz | Slightly above body resonance (visible oscillation) |
| Vehicle speed | 60 km/h | Urban/suburban driving condition |
| Time step | 5 ms | Accuracy–performance balance |

**Computed defaults:**
```
ωₙ  = √(15000 / 350)       = 6.55 rad/s  (1.04 Hz)
cc  = 2 × √(15000 × 350)   = 4582 N·s/m
ζ   = 1500 / 4582           = 0.327
ts  ≈ 4 / (0.327 × 6.55)   = 1.87 s  (settling time)
```

---

## 16. References

**Vehicle Dynamics & Suspension Theory:**
- Gillespie, T.D. — *Fundamentals of Vehicle Dynamics*, SAE International, 1992
- Dixon, J.C. — *The Shock Absorber Handbook*, 2nd ed., Wiley, 2007
- Rao, S.S. — *Mechanical Vibrations*, 6th ed., Pearson, 2017
- Blundell, M. & Harty, D. — *The Multibody Systems Approach to Vehicle Dynamics*, Elsevier, 2004

**Numerical Methods:**
- Press, W.H. et al. — *Numerical Recipes*, 3rd ed., Cambridge University Press, 2007
- Burden, R.L. & Faires, J.D. — *Numerical Analysis*, 10th ed., Cengage, 2015

**Road Surface Standards:**
- ISO 8608:2016 — *Mechanical vibration — Road surface profiles — Reporting of measured data*

**Human Vibration Comfort:**
- ISO 2631-1:1997 — *Mechanical vibration and shock — Evaluation of human exposure to whole-body vibration*

---

*Project files: `index.html` · `style.css` · `physics.js` · `roads.js` · `renderer.js` · `graphs.js` · `app.js`*
*Documentation: `README.md` · `InputGuide.md` · `OutputGuide.md`*
