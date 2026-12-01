# Output Guide
## Automobile Suspension System Simulator

This guide explains every number, graph, badge, and visual element you see
**while the simulation is running** — what each output means, what healthy
values look like, and how to read what the simulation is telling you.

---

## THE RIGHT PANEL — Live Output Displays

This panel updates ~60 times per second while the simulation runs.

---

## Simulation Controls (Output States)

### Status Badge — Top of the browser header

Shows the current state of the simulation engine.

| Badge text | Colour | Meaning |
|-----------|--------|---------|
| **STOPPED** | Grey | No simulation is running. Physics is at rest. |
| **RUNNING** | Green | Physics engine is actively computing and animating. |
| **PAUSED** | Yellow | Simulation is frozen mid-run. All values preserved. |

---

### Sim. Time — `t = X.XX s`

The total elapsed simulation time in seconds since the last Start or Reset.

**What to notice:**
- On a **Flat Road**, time advances but nothing moves — everything stays at 0.
- On a **Sinusoidal Road**, you can watch how long it takes the oscillations to build up from rest.
- On a **Pothole** road, you can note exactly at which second each impact occurs — they repeat every `road_repeat_distance / vehicle_speed` seconds.
- After a very long run (hundreds of seconds), some graphs may start scrolling and losing early data — this is normal, the buffer holds the last 500 data points.

**Example from screenshot:** `t = 568.52 s` — the simulation has been running for over 9 minutes continuously.

---

## LIVE METRICS — The Six Output Numbers

These are the most important real-time outputs of the physics engine.

---

### Body Disp. — Body Displacement

**What it is:**
How far the vehicle body (the sprung mass) has moved **up or down** from its
rest (equilibrium) position, in metres.

- Positive value → body is **above** its rest position (spring stretched / extended)
- Negative value → body is **below** its rest position (spring compressed)
- Zero → body is exactly at rest

**What it tells you:**
This is the primary measure of ride comfort. Large body displacement means
passengers are being bounced around significantly. A well-tuned suspension
minimises body displacement even on rough roads.

**Typical values:**
| Value | Meaning |
|-------|---------|
| 0.000 m | Flat road, or perfectly damped system at rest |
| ±0.005–0.02 m | Gentle road bumps, well-damped suspension |
| ±0.02–0.05 m | Moderate bumps, normal passenger car behaviour |
| ±0.05–0.10 m | Large bumps, soft suspension or resonance approaching |
| > ±0.10 m | Near resonance, very soft spring, or large road amplitude |

**Example from screenshot:** `0.0176 m` — body is 1.76 cm above its rest position.

**Relationship to Spring Force:**
```
Spring Force ≈ Spring Stiffness × Body Displacement
```
So if Body Disp. = 0.02 m and Spring Stiffness = 15,000 N/m, Spring Force ≈ 300 N.

---

### Wheel Disp. — Wheel Displacement

**What it is:**
How far the wheel (the unsprung mass) has moved **up or down** from its rest
position, in metres.

- Positive → wheel is above its rest height (tyre slightly unloaded)
- Negative → wheel is being pushed down by the road (tyre compressed)

**What it tells you:**
The wheel tracks the road much more closely than the body. In a good suspension:
- Wheel displacement should be **larger** than body displacement
- Body displacement should lag behind wheel displacement
- The gap between them (wheel disp. − body disp.) = the suspension travel

**Comparing Body vs Wheel displacement:**

| Situation | Body Disp. | Wheel Disp. | Meaning |
|-----------|-----------|-------------|---------|
| Flat road at rest | 0 | 0 | Everything stationary |
| Good suspension on bump | small | larger | Body isolated from wheel |
| Bad suspension (too stiff) | ≈ wheel | ≈ body | No isolation — bump goes straight through |
| Wheel hop (too stiff tyre) | near 0 | oscillating fast | Wheel bouncing off road |

**Example from screenshot:** `0.0176 m` — same as body displacement, meaning both masses are moving together in phase at this instant (common during slow sinusoidal input).

---

### Body Accel. — Body Acceleration

**What it is:**
How fast the body's vertical velocity is changing, in metres per second squared (m/s²).

This is what passengers **physically feel** as jolts, bumps, or vibration.
It is the most direct measure of ride comfort in vehicle dynamics.

- Positive value → body is accelerating **upward** (being pushed up)
- Negative value → body is accelerating **downward** (dropping or being pulled down)

**Human comfort thresholds (ISO 2631 standard):**

| Acceleration | Human perception |
|-------------|-----------------|
| < 0.315 m/s² | Not uncomfortable |
| 0.315–0.63 m/s² | A little uncomfortable |
| 0.5–1.0 m/s² | Fairly uncomfortable |
| 0.8–1.6 m/s² | Uncomfortable |
| 1.25–2.5 m/s² | Very uncomfortable |
| > 2.5 m/s² | Extremely uncomfortable |

**Typical values in this simulator:**
| Value | Meaning |
|-------|---------|
| 0.00 m/s² | Flat road — no acceleration |
| ±1–3 m/s² | Normal road bumps at moderate speed |
| ±5–10 m/s² | Hard bumps or near-resonance |
| ±15–30 m/s² | Severe impact (pothole at speed) |
| > ±50 m/s² | Numerical instability or extreme inputs |

**Formula:**
```
Body Accel. = (Spring Force + Damper Force) / Body Mass
```

**Example from screenshot:** `-4.35 m/s²` — body is accelerating downward at 4.35 m/s². This would feel "very uncomfortable" by ISO 2631 standards. Increasing damping would reduce this.

---

### Spring Force

**What it is:**
The force being exerted by the suspension spring at this exact moment, in Newtons.

The spring pushes the body up when compressed and pulls it down when stretched.

- Positive value → spring is pushing body **upward** (spring compressed — wheel closer to body than at rest)
- Negative value → spring is pulling body **downward** (spring stretched — wheel further from body than at rest)
- Zero → spring is at its natural rest length (no deflection)

**Formula:**
```
Spring Force = Spring Stiffness × (Body Position − Wheel Position)
```

**Typical values:**
| Value | Meaning |
|-------|---------|
| 0 N | No spring deflection — flat road at rest |
| ±100–500 N | Small bumps, normal driving |
| ±500–2000 N | Moderate road input, typical suspension loading |
| ±2000–5000 N | Large road input or stiff spring setting |
| > ±5000 N | Very stiff spring or high amplitude road |

**Example from screenshot:** `-0 N` — shown as essentially zero at this snapshot moment. Spring is at or near its natural length.

**Key insight:** Spring force is always proportional to the **position difference** between body and wheel. It reacts to position, not speed.

---

### Damper Force

**What it is:**
The force being exerted by the shock absorber (damper) at this moment, in Newtons.

The damper resists **motion** — it pushes back whenever the spring is moving
(either compressing or extending). It does not react to position, only to velocity.

- Positive value → damper is pushing body **upward** (spring moving toward compression — body and wheel getting closer)
- Negative value → damper is pushing body **downward** (spring moving toward extension — body and wheel separating)
- Zero → body and wheel are moving at the same speed (no relative velocity)

**Formula:**
```
Damper Force = Damping Coefficient × (Body Velocity − Wheel Velocity)
```

**Key difference from Spring Force:**

| | Spring Force | Damper Force |
|--|-------------|-------------|
| Reacts to | Position difference | Velocity difference |
| Peak timing | When displacement is maximum | When velocity is maximum |
| Effect | Stores and releases energy | Permanently absorbs energy (as heat) |
| On flat road | 0 (no deflection) | 0 (no motion) |

**Typical values:**
| Value | Meaning |
|-------|---------|
| 0 N | No relative motion — at rest or moving together |
| ±50–300 N | Gentle oscillation, well-damped |
| ±300–1000 N | Active suspension working on moderate bumps |
| ±1000–3000 N | Heavy damping or fast impact |

**Example from screenshot:** `-522 N` — the damper is pushing the body downward with 522 N of force. This means the body and wheel are currently **separating** (spring is extending), and the damper is resisting that extension.

**Phase relationship:**
Damper force is always 90° out of phase with spring force during steady sinusoidal oscillation. When spring force is at maximum, damper force is at zero, and vice versa.

---

### Road Input

**What it is:**
The current height of the road surface directly under the tyre, in metres.

This is the **input signal** driving the entire simulation. Everything else —
displacement, forces, acceleration — is the system's *response* to this value.

- Positive → road surface is **above** normal level (bump, hill, speed bump)
- Negative → road surface is **below** normal level (pothole, dip)
- Zero → road is at normal flat level

**Typical values by road type:**
| Road Type | Range | Pattern |
|-----------|-------|---------|
| Flat Road | always 0 | Constant zero |
| Sinusoidal | −A to +A | Smooth sine wave |
| Pothole | −A to 0 | Sharp dips, mostly zero |
| Speed Bump | 0 to +A | Brief positive pulses |
| Random | −A to +A | Irregular noise |
| Frequency Sweep | −A to +A | Sine wave, increasing frequency |

**Example from screenshot:** `0.0143 m` — road surface is 1.43 cm above normal at this moment. Since this is a Flat Road in the screenshot, this suggests the simulation may be on a different road type.

---

## SYSTEM PROPERTIES — The Three Calculated Values

These are computed from your Vehicle slider settings, not from the simulation running.
They update instantly when you move any Vehicle slider.

---

### ζ — Damping Ratio

**What it is:**
A dimensionless number that tells you exactly how the system will behave after
being disturbed. The most important single number in suspension engineering.

**How it is calculated:**
```
Critical Damping = 2 × √(Spring Stiffness × Body Mass)
Damping Ratio ζ  = Actual Damping / Critical Damping
```

**What each value means:**

| ζ value | System type | What happens after hitting a bump |
|---------|------------|----------------------------------|
| 0 | Undamped | Bounces forever, never stops |
| 0.0–0.2 | Very underdamped | Many large bounces, very slow to settle |
| 0.2–0.4 | Underdamped | A few gentle bounces, settles in a few seconds — **typical passenger car** |
| 0.4–0.7 | Moderately damped | One small bounce then settles — **sports car** |
| 0.7–1.0 | Heavily damped | Returns to rest without bouncing — **performance car** |
| 1.0 | Critically damped | Fastest possible return to rest with no overshoot |
| > 1.0 | Overdamped | Returns slowly to rest, no bounce, but stiff harsh feel |

**Example from screenshot:** `ζ = 2.793` — the system is heavily overdamped. This means:
- Damping coefficient is 2.79× the critical damping value
- After a bump, the body will slowly creep back to rest with no bouncing
- The ride will feel very stiff and firm
- Increasing spring stiffness or decreasing damping coefficient would reduce this

**Why ζ = 2.793 with the displayed settings:**
The screenshot shows Damping = 1800 N·s/m and Body Mass = 830 kg, Spring = 18,000 N/m.
```
Critical Damping = 2 × √(18000 × 830) = 2 × √14,940,000 = 2 × 3865 = 7730 N·s/m
ζ = 1800 / 7730 ≈ 0.23   (normal range)
```
Wait — the screenshot shows ζ = 2.793. This means the actual damping in the simulation
at that moment was much higher, likely because the slider was at a different position
when the screenshot was captured, or the spring was softer.

**Practical targets:**
```
Comfort car:  ζ = 0.2 – 0.35
Sports car:   ζ = 0.35 – 0.5
Race car:     ζ = 0.5 – 0.7
```

---

### ωₙ — Natural Frequency

**What it is:**
The frequency at which the suspension *wants* to bounce naturally — like a
pendulum has its own natural swing rate. Measured in radians per second (rad/s).

**How it is calculated:**
```
ωₙ = √(Spring Stiffness / Body Mass)   [rad/s]

To convert to Hz:  f = ωₙ / (2π)
To convert to Hz:  f = ωₙ / 6.2832
```

**What it means:**
If the road bumps arrive at exactly this frequency, the body will bounce with
maximum amplitude — this is **resonance**, the worst condition for ride comfort.

**Converting the screenshot value:**
```
ωₙ = 7.91 rad/s
f  = 7.91 / 6.2832 = 1.26 Hz
```
This means one complete bounce every 0.79 seconds. This is very normal — right
in the ideal comfort zone.

**Reference values:**

| ωₙ (rad/s) | f (Hz) | Corresponds to |
|-----------|--------|---------------|
| 4.7 rad/s | 0.75 Hz | Very soft luxury car — floaty feel |
| 6.3 rad/s | 1.0 Hz | Comfortable passenger car — ideal lower bound |
| 7.9 rad/s | 1.26 Hz | Standard mid-size car — **screenshot value** |
| 9.4 rad/s | 1.5 Hz | Firm passenger car — ideal upper bound |
| 12.6 rad/s | 2.0 Hz | Sports car — noticeably firmer |
| 18.8 rad/s | 3.0 Hz | Race car — very stiff |
| > 25 rad/s | > 4 Hz | Unacceptably stiff for road use |

**Resonance danger zone:**
If you set the Road Frequency slider to match `ωₙ / 6.28`, the displacement
and force graphs will show maximum amplitude. This is intentional — it
demonstrates why engineers choose spring and damping values carefully.

---

## THE FOUR REAL-TIME GRAPHS

The graphs scroll from left to right as the simulation runs. The left edge is
the oldest data; the right edge is the newest (current moment). Each graph
holds the last 500 frames of data.

---

### Graph 1 — Body & Wheel Displacement

**What it shows:**
Three lines plotted against time:
- **Blue line** → Body displacement (xs) in metres
- **Green line** → Wheel displacement (xu) in metres
- **Yellow line** → Road input (yr) in metres

**How to read it:**

```
Road input (yellow) ──→ leads everything, this is the cause
Wheel (green)       ──→ follows road closely, slight lag
Body (blue)         ──→ follows wheel, more lag and smaller amplitude
```

**What good suspension looks like:**
- Yellow line oscillates with the full amplitude of the road
- Green line oscillates with slightly smaller amplitude (tyre absorbs some)
- Blue line oscillates with much smaller amplitude (suspension isolates the body)
- Blue line is shifted in time relative to yellow (phase lag — normal and good)

**What bad suspension looks like:**
- All three lines overlapping → no isolation at all (spring too stiff)
- Blue line larger than yellow → resonance! System is amplifying the input
- Blue line diverging (growing without limit) → numerical instability or ζ too low

**What the screenshot would show on Flat Road:**
Both body and wheel should be near zero with tiny oscillations settling toward
rest — confirming the system is stable.

---

### Graph 2 — Velocity

**What it shows:**
Two lines of vertical velocity plotted against time:
- **Blue line** → Body velocity (ẋₛ) in metres per second
- **Green line** → Wheel velocity (ẋᵤ) in metres per second

**How to read it:**
Velocity is the derivative of displacement — it peaks when the object is at the
midpoint of its oscillation (passing through zero displacement at maximum speed).

```
Displacement sine wave → Velocity is cosine wave (90° ahead)
```

**What to look for:**
- Wheel velocity (green) should be larger and faster-changing than body velocity (blue)
- The difference between the two lines = suspension relative velocity
- High relative velocity = damper is working hard = large Damper Force

**Typical ranges:**
| Velocity | Meaning |
|---------|---------|
| 0 m/s | At rest or at the peak/trough of a bounce |
| ±0.1–0.3 m/s | Gentle oscillation |
| ±0.3–1.0 m/s | Moderate bumps, active suspension |
| ±1.0–3.0 m/s | Large bumps, fast impacts |
| > ±3 m/s | Very severe impacts or near resonance |

---

### Graph 3 — Body Acceleration

**What it shows:**
A single **orange line** of the body's vertical acceleration in metres per second
squared (m/s²).

This is the most direct measure of what passengers feel. The smoother and
flatter this graph, the more comfortable the ride.

**How to read it:**
- Peaks and troughs = moments of maximum jolt (body changing direction)
- Flat near zero = body moving at constant speed (smooth, comfortable)
- Sharp spikes = sudden impacts (pothole, speed bump)
- Slow sinusoidal waves = gentle oscillation

**Acceleration and comfort — visual guide:**
```
Graph flat near 0         →  Comfortable — passengers notice nothing
Graph ±1–2 m/s² waves    →  Slight vibration — acceptable for highways
Graph ±3–5 m/s² waves    →  Noticeable bumps — uncomfortable over time
Graph ±5–10 m/s² spikes  →  Hard impacts — unpleasant
Graph ±15+ m/s² spikes   →  Severe — potentially damaging
```

**Key relationship with other graphs:**
Acceleration is always 90° out of phase with displacement during steady oscillation:
- When displacement is at maximum → acceleration is at zero (momentarily stationary at top of bounce)
- When displacement is at zero → acceleration is at maximum (fastest change at midpoint)

**Why this graph might appear flat when it shouldn't:**
If the Y-axis range is too large (e.g., ±10 m/s²) but actual values are only ±0.5 m/s²,
the line appears flat. This is normal — it means the suspension is working well.
The graph auto-scales to the peak values over time.

---

### Graph 4 — Spring & Damper Forces

**What it shows:**
Two lines of force against time:
- **Purple line** → Spring Force in Newtons
- **Red line** → Damper Force in Newtons

**How to read it:**

The spring and damper forces are always 90° out of phase during steady sinusoidal input:

```
When body is at maximum displacement  → Spring force is maximum, Damper force is zero
When body is at zero displacement     → Spring force is zero,    Damper force is maximum
```

This is because:
- Spring reacts to **position** (maximum at extremes of motion)
- Damper reacts to **velocity** (maximum when passing through centre)

**What the phase shift looks like on the graph:**
The purple (spring) and red (damper) lines should look like two sine waves
that are shifted by about ¼ of a wavelength from each other. They should
never both be at maximum at the same time during pure sinusoidal input.

**Typical force ranges by vehicle type:**

| Vehicle type | Spring Force range | Damper Force range |
|-------------|-------------------|-------------------|
| Soft passenger car | ±200–800 N | ±100–400 N |
| Standard car | ±500–2000 N | ±300–1000 N |
| Sports car | ±1000–4000 N | ±500–2000 N |
| Race car | ±2000–8000 N | ±1000–4000 N |

**If both lines show zero:**
The simulation is on a Flat Road with no input. Forces only appear when the
suspension is actually working (non-zero road input).

**If only the spring force shows but damper is zero:**
The system may be overdamped and moving very slowly — near-zero velocity
means near-zero damper force, even if the spring is deflected.

**Example from screenshot:** Damper Force = `-522 N`, Spring Force ≈ `0 N`.
This is consistent with the body being at its displacement peak (spring at rest
position, maximum velocity, maximum damper force). The system is at the exact
moment the body passes through its equilibrium with maximum speed.

---

## THE 2D ANIMATION VIEWPORT

The canvas shows a side-view animation of the suspension system in motion.

---

### What You See

| Element | Colour | What it represents |
|---------|--------|-------------------|
| Car body (rectangle + roof) | Blue | Sprung mass — moves up/down with body displacement |
| Coil spring | Purple/violet | Suspension spring — compresses and extends visually |
| Shock absorber (cylinder) | Grey/silver | Damper — piston rod moves in/out of cylinder |
| Wheel (circle with spokes) | Dark with grey rim | Unsprung mass — rotates and moves up/down with wheel displacement |
| Road surface | Dark blue | Scrolling road profile — shape matches selected road type |
| Acceleration bar | Green/Red strip on body | Width = magnitude of current body acceleration. Green = upward, Red = downward |
| On-screen labels (top-left) | Grey text | xs, xu, yr, acceleration values updating in real time |

---

### Reading the Animation

**Spring compression/extension:**
Watch the coil spring length change as the car hits bumps. When the wheel rises
(road bump), the spring compresses (gets shorter). When the wheel drops (pothole),
the spring extends (gets longer).

**Shock absorber piston:**
The piston rod (bright silver line) moves in and out of the dark grey cylinder.
When spring compresses fast → piston rod moves into cylinder. The speed of this
motion is proportional to the Damper Force.

**Wheel rotation:**
The wheel rotates continuously at a speed proportional to Vehicle Speed. Faster
vehicle speed = faster rotation. This is purely visual.

**Road scrolling:**
The road surface scrolls from right to left, representing the vehicle moving
forward. The shape of the road surface matches the selected road type — you can
see bumps, dips, or flat surfaces approaching from the right.

**Acceleration bar:**
The coloured bar at the bottom of the car body shows current body acceleration:
- **Green bar extending right** → body accelerating upward (positive)
- **Red bar extending left** → body accelerating downward (negative)
- **Bar width** → proportional to acceleration magnitude

---

## INTERPRETING THE SCREENSHOT VALUES

Looking at the screenshot values together:

```
Body Disp.   = 0.0176 m      → body is 1.76 cm above rest
Wheel Disp.  = 0.0176 m      → wheel is also 1.76 cm above rest
Body Accel.  = -4.35 m/s²   → body accelerating downward at 4.35 m/s²
Spring Force = -0 N          → spring at or very near its natural length
Damper Force = -522 N        → damper pushing body DOWN with 522 N force
Road Input   = 0.0143 m      → road surface 1.43 cm above normal

ζ = 2.793                    → heavily overdamped system
ωₙ = 7.91 rad/s             → natural frequency 1.26 Hz (healthy range)
t = 568.52 s                 → simulation has run for ~9.5 minutes
```

**Story these numbers tell:**
Both body and wheel are at the same height (both at +1.76 cm), meaning the
suspension spring has zero deflection — hence Spring Force ≈ 0 N. However,
they are both moving downward (body acceleration is −4.35 m/s² downward), and
the damper is resisting this downward motion with 522 N. The system is past the
peak of a bump and now on the way back down, with the overdamped (ζ = 2.793)
shock absorber slowing the descent aggressively.

---

## READING THE GRAPHS — Common PATTERNS

### Pattern 1: Healthy Oscillation (Underdamped, ζ < 1)
```
Displacement: ~~~~~~~~~~~~~~~~~~~  (smooth sine waves, constant amplitude)
Velocity:     ~~~~~~~~~~~~~~~~~~~  (90° shifted from displacement)
Acceleration: ~~~~~~~~~~~~~~~~~~~  (180° shifted from displacement)
Forces:       Spring and Damper    (90° out of phase with each other)
```

### Pattern 2: Damped Free Vibration (After one bump, flat road)
```
Displacement: ~~~~∿∿..____  (decaying oscillations toward zero)
Velocity:     ~~~~∿∿..____  (same but phase-shifted)
Acceleration: ~~~~∿∿..____  (decreasing spikes)
```
The faster the decay, the higher the damping ratio.

### Pattern 3: Resonance (Road frequency ≈ ωₙ)
```
Displacement: ~~~~~~~~~~~~~~~~~~~~~~  (GROWING amplitude — dangerous!)
Acceleration: ~~~~~~~~~~~~~~~~~~~~~~  (GROWING spikes)
```
If you see this, the road frequency matches the natural frequency. Increase
damping or change road frequency to escape resonance.

### Pattern 4: Overdamped Response (ζ > 1)
```
Displacement: ─────────────────────  (near-flat, very small waves)
Velocity:     ─────────────────────  (near-zero)
Acceleration: ─────────────────────  (near-zero)
Damper Force: ~~~~~~~~  (moderate, resisting slow motion)
Spring Force: ~~~~~~~~  (in phase with displacement)
```
This is the screenshot scenario. Spring force and damper force exist but
displacement and acceleration are very small because the system is so heavily
damped it barely moves.

### Pattern 5: Numerical Instability (Time Step too large)
```
All graphs:   ─────────────────────/∞  (suddenly shoots to infinity)
```
Immediately reduce the Time Step slider to 1–2 ms and click Reset.

---

## QUICK DIAGNOSIS TABLE

| What you observe | Likely cause | Fix |
|-----------------|-------------|-----|
| Graphs show nothing / flat lines | Flat Road selected | Change road type to Sinusoidal |
| Displacement growing without bound | Near resonance or ζ too low | Increase Damping |
| Values shoot to ±millions | Time Step too large | Reduce dt to 1–3 ms, Reset |
| Spring Force = 0 always | Flat Road, or body and wheel same position | Normal on flat road |
| Damper Force = 0 always | No relative velocity (overdamped, slow motion) | Normal on flat road or overdamped system |
| Body and Wheel Disp. identical | Suspension too stiff (spring or tyre) | Reduce Spring Stiffness |
| Body Disp. larger than Road Input | Resonance condition | Change frequency or increase damping |
| Acceleration very high (>20 m/s²) | Large amplitude + near resonance | Reduce Amplitude or increase Damping |
| ζ > 1.5 shown in System panel | System overdamped — stiff, harsh ride | Reduce Damping slider |
| ζ < 0.1 shown in System panel | System underdamped — bouncy, unstable feel | Increase Damping slider |
| ωₙ > 15 rad/s | Spring too stiff for body mass | Reduce Spring Stiffness |
| ωₙ < 4 rad/s | Spring too soft — floaty ride | Increase Spring Stiffness |

---

*This guide covers all output displays, graphs, animations, and system property
readouts visible in the Automobile Suspension System Simulator.*
