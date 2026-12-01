# Input Parameter Guide
## Automobile Suspension System Simulator

This guide explains every slider and control in the simulator in plain language —
what it means, what it does to the simulation, and what happens when you move it.

---

## VEHICLE Section

These controls define the physical properties of the car.

---

### Body Mass (mₛ) — Range: 100 to 1000 kg

**What it is:**
The weight of the car's body — the part you sit in. This is called the **sprung mass**
because it is supported (sprung) by the suspension spring.

In the Quarter-Car model, this represents one quarter of the total car body weight.
So a value of 350 kg means the full car body weighs roughly 1400 kg.

**What it does:**
- A **heavier body** moves more slowly. It takes more force to push it up or down,
  so it bounces less aggressively but takes longer to settle.
- A **lighter body** reacts faster to bumps. It bounces more noticeably but also
  settles faster.

**Real-world examples:**
| Value | Represents |
|-------|------------|
| 100–200 kg | Motorcycle or small buggy |
| 300–400 kg | Small hatchback (¼ share) |
| 500–600 kg | Large SUV or truck (¼ share) |
| 800–1000 kg | Heavy truck or bus (¼ share) |

**Effect on graphs:**
- Heavier → lower natural frequency → slower oscillation → smoother graph waves
- Lighter → higher natural frequency → faster oscillation → tighter waves

---

### Wheel Mass (mᵤ) — Range: 10 to 150 kg

**What it is:**
The weight of the wheel, tyre, axle hub, and brake disc. This is called the
**unsprung mass** because it is NOT supported by the spring — it moves freely
with the road.

**What it does:**
- A **heavier wheel** has more inertia. It cannot follow road bumps as quickly,
  so road vibrations transmit more into the body.
- A **lighter wheel** tracks the road surface better. This improves grip and
  reduces vibrations passed to the body.

**Real-world examples:**
| Value | Represents |
|-------|------------|
| 10–20 kg | Bicycle or motorcycle wheel |
| 30–50 kg | Standard passenger car wheel + hub |
| 60–100 kg | Heavy truck wheel and axle |
| 100–150 kg | Very heavy commercial vehicle axle |

**Key insight:**
Lightweight wheels (like forged alloy rims) improve both ride comfort and
handling because the wheel can follow the road contour more accurately.

---

### Spring Stiffness (kₛ) — Range: 2,000 to 60,000 N/m

**What it is:**
How stiff (hard) or soft the suspension spring is. Measured in Newtons per metre —
meaning how many Newtons of force the spring produces for every 1 metre it is
compressed or stretched.

Think of it like this:
- **Low value** = a soft, comfortable mattress spring
- **High value** = a stiff, firm wooden board spring

**What it does:**
- **Stiffer spring (high value)** → the car body moves less over bumps, but the
  ride feels harder and every bump is felt directly. Better for sports/racing cars.
- **Softer spring (low value)** → the car absorbs bumps smoothly, body floats
  gently. Better for passenger comfort. But too soft causes excessive body roll
  and oscillation.

**Real-world examples:**
| Value | Represents |
|-------|------------|
| 2,000–8,000 N/m | Very soft — luxury limousine, comfort ride |
| 10,000–20,000 N/m | Standard passenger car |
| 25,000–40,000 N/m | Sports car |
| 45,000–60,000 N/m | Racing car, stiff performance setup |

**Effect on graphs:**
- Higher stiffness → higher natural frequency → faster bouncing waves on graphs
- Lower stiffness → lower natural frequency → slow, wide waves on graphs

**Natural Frequency formula:**
```
ωₙ = √(kₛ / mₛ)   [rad/s]
```
Shown live in the right panel as **ωₙ = X.XX rad/s**.
Ideal ride comfort range: 1 to 1.5 Hz (≈ 6.3 to 9.4 rad/s).

---

### Damping (cₛ) — Range: 100 to 8,000 N·s/m

**What it is:**
How quickly the suspension absorbs and kills the bouncing motion. This is the
**shock absorber** (damper). Measured in Newton-seconds per metre.

Think of it like this:
- **Low value** = a trampoline — bounces for a long time
- **High value** = a car with worn-out stiff dampers — feels every bump harshly
  with no bounce at all

**What it does:**
- **Too little damping (low value)** → car bounces up and down many times after
  hitting a bump. Graphs show long, slowly dying oscillations.
- **Just right (medium value)** → car settles quickly after a bump. 1–2 small
  bounces then returns to normal.
- **Too much damping (high value)** → car barely bounces but the ride is very
  stiff and harsh. Every bump is transmitted directly to the body.

**The Damping Ratio (ζ) shown in the right panel tells you:**

| ζ value | Meaning | Feel |
|---------|---------|------|
| ζ < 0.2 | Under-damped | Very bouncy, keeps oscillating |
| ζ = 0.2–0.4 | Lightly damped | Normal passenger car feel |
| ζ = 0.4–0.7 | Well damped | Sports car, firm but controlled |
| ζ = 1.0 | Critically damped | Fastest return to rest, no bounce |
| ζ > 1.0 | Over-damped | Very stiff, no bounce, harsh ride |

**Real-world examples:**
| Value | Represents |
|-------|------------|
| 100–500 N·s/m | Nearly no damper — like a broken shock absorber |
| 1,000–2,000 N·s/m | Standard passenger car damper |
| 2,500–4,000 N·s/m | Sports car / performance damper |
| 5,000–8,000 N·s/m | Race car / maximum stiffness |

---

### Tyre Stiffness (kₜ) — Range: 50,000 to 400,000 N/m

**What it is:**
How stiff the tyre is — how much the tyre itself compresses when it hits a bump.
The tyre acts like a small secondary spring between the wheel and the road.

**What it does:**
- **Softer tyre (low value)** → tyre absorbs more road vibration before it
  reaches the wheel. Smoother ride. More grip on rough surfaces.
- **Stiffer tyre (high value)** → tyre transmits road inputs more directly to
  the wheel and then to the body. Feels harder.

**Real-world examples:**
| Value | Represents |
|-------|------------|
| 50,000–80,000 N/m | Very soft off-road tyre, low pressure |
| 100,000–180,000 N/m | Standard road tyre at normal pressure |
| 200,000–300,000 N/m | High-performance road tyre, high pressure |
| 300,000–400,000 N/m | Racing slick tyre — almost no flex |

**Key insight:**
Tyre stiffness is much higher than suspension spring stiffness (typically 5–15×
stiffer). This is intentional — the suspension does the main work of absorbing
bumps; the tyre provides the fine-detail filtering.

---

## ROAD PROFILE Section

These controls define what the road surface looks like under the vehicle.

---

### Surface Type — Dropdown Menu

Selects the mathematical shape of the road the vehicle is driving over.
Each type generates the road surface using a formula — no images are used.

---

#### Flat Road
```
yr = 0
```
No bumps at all. The road is perfectly smooth.

**Use for:** Baseline testing. When you start the simulation on a flat road,
the car should show zero displacement and zero forces (everything is at rest).
Good for checking that your spring and damping settings produce a stable system.

---

#### Sinusoidal Road
```
yr = A × sin(2π × f × t)
```
A perfectly smooth, repeating wave — like gentle rolling hills.

**Use for:** Understanding how the suspension responds to regular, predictable
road undulations. This is the most common test in engineering because it lets you
find the resonance frequency — the speed at which the road input matches the
suspension's natural frequency and causes maximum bouncing.

**Tip:** Slowly increase the Frequency slider while watching the body displacement
graph. When the graph waves get tallest, you have hit resonance.

---

#### Pothole
```
yr = −A × exp(−((x − centre) / width)²)
```
A sharp downward dip in the road, shaped like a Gaussian curve (bell shape,
but inverted). Repeats every 20 metres of road travelled.

**Use for:** Simulating the sudden impact of driving into a hole. Watch the
acceleration graph spike sharply when the wheel drops into the hole, then observe
how quickly the damper brings the body back to rest.

---

#### Step / Speed Bump
```
yr = A × 0.5 × (1 − cos(π × position))
```
A smooth raised bump — like a speed breaker or driveway kerb. Repeats every 15 metres.

**Use for:** Simulating a speed bump. The body will rise up as the wheel climbs
the bump, then oscillate as it comes down. Increase body mass to see the difference
between a light car and a heavy one hitting the same speed bump.

---

#### Random / Gravel Road
Multiple sine waves added together at different frequencies.

```
yr = A × (0.4×sin(f₁t) + 0.3×sin(f₂t) + 0.2×sin(f₃t) + ...)
```
Simulates the unpredictable surface of a gravel road or rough tarmac.

**Use for:** Testing overall suspension performance across many frequencies
simultaneously. This most closely resembles real driving conditions. The force
and acceleration graphs will show noisy, irregular signals — which is realistic.

---

#### Frequency Sweep (Chirp)
```
yr = A × sin(2π × f(t) × t)    where f increases from 0.1 to 10 Hz over 30 s
```
The road frequency starts very slow (0.1 Hz) and gradually increases to fast
(10 Hz) over 30 seconds, then repeats.

**Use for:** Finding the resonance frequency automatically. Watch the body
displacement graph — when the waves suddenly get much larger, you have hit the
natural frequency of the suspension. This is called a **frequency sweep test**
and is standard in automotive engineering labs.

---

### Amplitude (A) — Range: 0.005 to 0.200 m

**What it is:**
The height of the road bumps. 0.05 m = 5 cm bump height.

**What it does:**
- Bigger amplitude → larger road input → more displacement of body and wheel →
  larger forces on all graphs
- Smaller amplitude → gentler bumps → small, barely-visible oscillations

**Real-world examples:**
| Value | Represents |
|-------|------------|
| 0.005–0.01 m | Smooth road, tiny surface imperfections |
| 0.02–0.05 m | Normal road bumps and joints |
| 0.05–0.10 m | Moderate speed bump or rough road |
| 0.10–0.20 m | Large pothole or severe off-road terrain |

**Note:** On Flat Road, amplitude has no effect because the road formula returns
zero regardless of amplitude.

---

### Frequency (f) — Range: 0.2 to 10 Hz

**What it is:**
How often the road bumps occur per second. 1 Hz = one complete bump cycle per second.

**What it does:**
- **Low frequency (0.2–1 Hz)** → slow, gentle rolling hills. The suspension has
  plenty of time to react. Body moves gently.
- **Near natural frequency (~1–2 Hz for most cars)** → resonance! The body bounces
  with maximum amplitude. This is the worst condition for passenger comfort.
- **High frequency (5–10 Hz)** → very fast, small vibrations like rough cobblestones.
  The suspension cannot react fast enough, so the body barely moves — but forces
  are high.

**Tip:** The natural frequency shown as **ωₙ** in rad/s divided by 2π gives you
the resonance frequency in Hz. Try to match the Frequency slider to that value
and watch the graphs explode in amplitude.

```
Resonance frequency (Hz) = ωₙ / (2π)
```

---

### Vehicle Speed (v) — Range: 10 to 200 km/h

**What it is:**
How fast the vehicle is moving along the road.

**What it does:**
Speed determines how quickly road features pass under the wheel. Faster speed
means bumps arrive more frequently, effectively increasing the input frequency.

- **Slow speed (10–30 km/h)** → bumps arrive slowly. Suspension responds at low frequency.
- **Medium speed (60–100 km/h)** → typical highway driving. Road features arrive
  at moderate frequency.
- **High speed (150–200 km/h)** → bumps arrive very rapidly. Can push the suspension
  into high-frequency territory where comfort degrades.

**Key interaction:** Speed works together with Frequency. The actual frequency
that the tyre experiences is:
```
effective_frequency = (vehicle_speed × road_frequency) / road_wavelength
```
This is why a car that feels smooth at low speed can feel rough at high speed on
the same road.

---

## SIMULATION Section

These controls affect how the simulation runs, not the physical car properties.

---

### Time Step (dt) — Range: 1 to 20 ms

**What it is:**
The size of each calculation step the physics engine takes. The simulation
uses RK4 (Runge-Kutta 4th order) to solve the equations step by step.

**What it does:**
- **Small time step (1–3 ms)** → more accurate physics. The simulation takes
  tiny steps, catching every detail of the motion. Use this for precise results.
- **Large time step (10–20 ms)** → less accurate but runs faster. At very large
  values, the simulation may become unstable (values blow up to infinity).
  This is a fundamental property of numerical integration.

**Recommendation:** Keep at 5 ms for normal use. Reduce to 1–2 ms if you see
unstable or exploding values in the graphs. Only increase above 10 ms to see
what numerical instability looks like.

**What instability looks like:**
Graph values suddenly shoot to ±millions. This is not a crash — it is the RK4
solver losing accuracy because the time step is too large for the chosen spring
stiffness and mass values.

---

### Playback Speed — Range: 0.1× to 4×

**What it is:**
A multiplier that controls how fast the simulation animation plays back on screen.
This does NOT affect the physics accuracy — only how fast the visuals update.

**What it does:**
- **0.1×** → very slow motion. Watch each bump in extreme slow detail.
- **1×** → real-time. The simulation plays at actual physical speed.
- **2×–4×** → fast forward. See longer time periods more quickly. Good for
  observing how the damping gradually settles a bouncing system.

**Use for:** Slow motion is excellent for studying the exact moment the wheel
hits a pothole. Fast forward is good for observing how the system responds over
many seconds of driving.

---

### Gravity (g) — Range: 1 to 25 m/s²

**What it is:**
The gravitational acceleration. On Earth this is 9.81 m/s².

**What it does:**
In this simulation, gravity affects the static equilibrium position of the
suspension (how much the spring sags under the weight of the body at rest).
Changing gravity changes the static load on the spring.

- **Low gravity (1–4 m/s²)** → simulates Moon or Mars surface. The spring
  sags very little. The car would float more easily.
- **Earth gravity (9.81 m/s²)** → normal driving condition.
- **High gravity (15–25 m/s²)** → simulates a hypothetical heavy-gravity planet.
  The spring sags more under increased weight.

**Note:** The simulation runs in perturbation coordinates — meaning the physics
equations solve for motion *relative to* the equilibrium position, so gravity
itself does not cause ongoing oscillation. It only shifts where "rest" is.

---

## RIGHT PANEL — Simulation Controls & Live Data

---

### ▶ Start Button
Initialises the physics engine with current parameter values and begins the
animation loop. The status badge changes to **RUNNING** (green).

Once started, all sliders remain live — you can change any parameter while the
simulation is running and the physics will update immediately.

---

### ⏸ Pause / ▶ Resume Button
Freezes the simulation at the current moment. The animation stops updating but
all current values are preserved. Click again to resume from exactly where it stopped.

**Use for:** Inspecting a specific moment in the graphs. Pausing lets you read
exact values from the metrics panel without the numbers constantly changing.

---

### ↺ Reset Button
Stops the simulation completely, sets time back to 0, clears all graphs, and
resets the physics state to rest. Parameter slider values are preserved.

**Use for:** Starting a fresh run after changing parameters significantly,
or comparing different setups from the same zero state.

---

### Live Metrics Panel

These six numbers update in real time every animation frame (~60 times per second).

| Metric | What it shows | Unit |
|--------|--------------|------|
| **Body Disp.** | How far the car body has moved up or down from its rest position | metres |
| **Wheel Disp.** | How far the wheel has moved up or down from its rest position | metres |
| **Body Accel.** | How fast the body's vertical velocity is changing — felt as a jolt by passengers | m/s² |
| **Spring Force** | The force the suspension spring is currently exerting | Newtons |
| **Damper Force** | The force the shock absorber is currently exerting | Newtons |
| **Road Input** | The current height of the road surface under the tyre | metres |

**What good values look like during Sinusoidal driving:**
- Body Disp.: oscillating between ±0.02 to ±0.08 m
- Body Accel.: oscillating between ±1 to ±10 m/s²
- Spring Force: oscillating in proportion to displacement × spring stiffness
- Damper Force: oscillating in proportion to velocity × damping coefficient

---

### System Properties Panel

| Display | What it means |
|---------|--------------|
| **ζ = X.XXX** | Damping ratio. Below 1.0 = bouncy system. Above 1.0 = stiff system. Target 0.2–0.4 for a comfortable car. |
| **ωₙ = X.XX rad/s** | Natural frequency in radians per second. Divide by 6.28 to get Hz. Target 6–9 rad/s (1–1.5 Hz) for comfort. |
| **t = X.XX s** | Simulation time elapsed in seconds since last Start or Reset. |

---

## Quick Reference — What to Try First

| Goal | What to do |
|------|-----------|
| See a bouncy car | Set Damping low (300), set Surface Type to Sinusoidal |
| See a stiff car | Set Damping high (5000), set Spring Stiffness high (40000) |
| Find resonance | Use Frequency Sweep road, watch body displacement peak |
| Simulate a pothole hit | Set Surface Type to Pothole, Speed to 30 km/h, Amplitude to 0.08 m |
| Compare soft vs stiff spring | Run with Spring 5000, Reset, run with Spring 40000, compare graphs |
| Slow-motion analysis | Set Playback Speed to 0.2×, set Amplitude high |
| See tyre bounce (wheel hop) | Set Wheel Mass high (120 kg), Tyre Stiffness high (350000) |
| Moon driving | Set Gravity to 1.6 m/s² (Moon gravity) |

---

## How the Graphs Relate to the Sliders

```
Body Mass ──────────────────→ Affects how high/wide the displacement waves are
Spring Stiffness ───────────→ Affects how fast the waves oscillate (frequency)
Damping ────────────────────→ Affects how quickly the waves die out after a bump
Road Amplitude ─────────────→ Affects how tall all graph signals are
Road Frequency + Speed ─────→ Affect how fast the input cycles arrive
Tyre Stiffness ─────────────→ Affects wheel displacement more than body displacement
```

---

*This guide covers all parameters visible in the left control panel and right metrics panel of the Automobile Suspension System Simulator.*
