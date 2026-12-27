# Four pedestrian paths at 85e013f

Stage 4.2 needs a repeatable close turn and crossing traffic for testing
a shared walk clip. Use [these four circles and the fixed walking
camera](paths.mjs) as a diagnostic fixture. Run `node check.mjs` here
with site dependencies and the generated scene. See the [check](check.mjs)
and [output with snapshot hash](check.txt).

Each 15 s loop runs at 1.257 m/s with continuous tangent heading
(24°/s). Path bearings are radians from +X toward +Z. Camera angles
are degrees. At zero the nearest walker passes 3 m away toward −X.
Keep the path offsets fixed when staggering limb phases. Four pairs
cross twice each. The relative position traces a circle around the
difference of centres, so the absolute difference of its radius and
the centre distance gives the minimum separation over time. The
smallest is 2.123 m. Changing speeds or offsets invalidates this bound.

The nearest walkable boundary is at least 2.189 m away by subtracting
the loop radius from centre-to-edge distance. At 901 times per walker,
the centre and eight neighbouring probes (±0.25 m grid) cleared the
walk and furniture checks and avoided road polygons. The camera also
cleared both collision checks. At 16:9 and 1201 × 650, projected feet
and head centres (0 and 1.85 m) stayed within 0.869 of the frame
half-extent on both axes. This does not test occlusion, swinging limbs,
foot sliding or contact with the rendered paving.

Offline only. No runtime changes or UHD 620 measurements. Use the
unchanged scene as control for the staggered clip trial.

## Close turn at cb2f7e2

Hypothesis: one [procedural walk cycle](walkers.mjs) with 0.23 s offsets
can keep four walkers distinct and stop the inside shoe sliding through
the turn. A 0.56 s stance locks each shoe to its mid-stance path pose.
The swing interpolates path time and lifts the sole up to 115 mm.
The nominal sole bottom is 3 mm above world zero. This is a block
mannequin trial without shadow casting or contact shadows.

Compare the [production control](control0.png) with [eight phases](phases.png)
from 0 through 0.875 s at 125 ms steps. Each row is the original
700 × 300 region starting at (230, 200). The [pixel check](compare.py)
verified all RGB changes fit inside it. The nearest planted shoe's
35 × 4 interior patch stayed identical through 0.5 s. Its outline
stays put as the other leg swings past. At 0.75 s the legs merge in
projection and the red walker hides most of the green one. Green
reappears behind red on the right. No obvious reversed depth or missing
shoe at the near turn. The plain ground and absent shadows make exact
contact ambiguous. These samples cannot exclude sliding between frames
or clipping elsewhere on the loops.

One sequential pair plus a repeated control for counters. i7-8550U on
external power, one-minute load 0.94–1.42 at run boundaries. Chrome
159.0.8154.112, ANGLE Mesa Intel UHD Graphics 620 (KBL GT2), OpenGL ES
3.2 under Xvfb. Noon, 1280 × 720 viewport, 1201 × 650 canvas, DPR and
fixed ratio 1, same [snapshot](check.txt). Water inactive in both.

| Frozen view | Calls | Triangles | Clock subscribers |
| --- | ---: | ---: | ---: |
| Control repeat | 43 | 135025 | 0 |
| All eight phases | 44 | 135553 | 1 |

44 boxes add 528 triangles and one draw. Matrix payload is 2816 bytes
per update, colours 528 bytes once. Actual uploads unmeasured.
The [capture hook](turn.cjs) freezes time in temporary builds. From root:

```sh
export PLAYWRIGHT_PACKAGE="$(npm root -g)/@playwright/cli/node_modules/playwright"
d=docs/performance/audits/2026-12-27-birds
xvfb-run -a -s "-screen 0 1920x1080x24" node "$d/idle.cjs" --turn --fixed --capture
xvfb-run -a -s "-screen 0 1920x1080x24" node "$d/idle.cjs" --turn --fixed --capture --people
(cd docs/performance/audits/2026-12-27-pedestrians && python3 compare.py)
```

Keep for walking diagnostics only. No production change. No conclusion
on timing budgets, lifecycle, desktop presentation or other lights.

## Walking leg at b4d2551

Use the [15 s lateral walk](walk.mjs) to time all four loops together.
Run `node walk-check.mjs` here. Two [offline replays](walk-check.mjs)
produced identical [results](walk.txt). The initial eastbound trial
from X 59.5 at 1.2 m/s failed the side probe at (75.12, −11).
At 1 m/s walker 0 obscured walker 2 at 10.261 s. Reversing that
shorter leg clears all crossing rays.

Walk west from X 74.5 to 59.5 at Z −10.5, looking toward the group.
At both aspects all 901 stations including ±0.5 m lateral probes
cleared walk and furniture checks. The nearest sampled walker centre
was 6.272 m away. Even with arbitrary phase the Z gap alone is at
least 3.5 m (17 − 3 − 10.5). The pedestrian batch stays active.
Water starts inactive, enters at 10.450 s on the 1201 × 650 canvas
and 10.667 s at 16:9, then stays active. Separate the wet tail when
comparing costs.

With path time starting at zero, solve both intersection points per
overlapping circle pair and each walker’s arrival time. At all 16
arrivals per aspect, feet and head probes fit within 0.367 of the
frame half-extent. A ray toward the torso at 1.2 m hit the intended
walker first among visible scene meshes and all 44 trial boxes.
This tests one sightline per arrival. It cannot establish full
silhouette visibility or rendered contact. Drive paths and gait from
leg time on each pass to preserve these alignments.

Offline only. No runtime change or UHD 620 timing yet.

## Fixed walk at 758105e

Test whether one animated batch keeps the westbound crossings in budget.
One control-first pair, 10:55–10:57 CET on AC, i7-8550U, Chrome
159.0.8154.112, ANGLE Mesa UHD 620 under Xvfb. Noon, 1280 × 720 DPR 1,
1201 × 650 canvas, fixed ratio 1. One-minute load rose from 1.65 to
2.51 between builds and reached 6.50 by the end. The [runner](../2026-12-27-birds/walking.cjs)
waits four seconds facing away, then drives both scene clocks from leg
time, including water. Each pass starts at zero and ends at 15 s.
This bypasses normal clock delta clamping on long frames. First means
first encounter after scene startup. No changes to the shipped scene.

| Pass | FPS / floor | Interval p95 / max ms | >100 ms | CPU mean ms | GPU mean / p95 ms | Dry / wet FPS |
| --- | --- | --- | ---: | ---: | --- | --- |
| Control first | 51.41 / 31 | 33.4 / 83.4 | 0 | 1.47 | 8.58 / 13.69 | 51.50 / 49.92 |
| Four first | 29.57 / 15 | 66.7 / 233.3 | 3 | 4.26 | 10.47 / 16.80 | 22.54 / 44.12 |
| Control warm | 44.15 / 37 | 33.4 / 50.0 | 0 | 1.62 | 10.24 / 16.11 | 44.20 / 42.68 |
| Four warm | 28.34 / 13 | 66.6 / 216.7 | 4 | 3.70 | 10.82 / 15.95 | 32.30 / 18.91 |

The warm control missed 33.3 ms p95. Four walkers also missed mean FPS,
floor and stalls. Whole-leg CPU and GPU means and GPU p95 passed.
All 2,310 frames returned timers. Water entered at 10.450–10.483 s.
Dry (0–10 s) contained all three first trial stalls. Wet (11–15 s)
contained three of four warm stalls and reached 6.86 ms mean CPU.
Whole legs include the transition. Trial subscription stayed active.
Peak cost rose by one draw and 528 triangles across the full leg.
Matrix payload remains 2,816 bytes per update. Uploads unmeasured.

Keep off. The loss switched windows as load rose. Repeat in reverse
order under steadier load before attributing it to animation. Desktop,
adaptive scale, other lights and lifecycle remain untested on this leg.

Replay [control](walk-control.json) and [four walkers](walk-people.json)
to reproduce the [window report](walk-report.txt) from the repo root.
Collect in a separate copy to avoid overwriting the archived pair.

```sh
d=docs/performance/audits/2026-12-27-birds
node "$d/walk-report.cjs" --west
export PLAYWRIGHT_PACKAGE="$(npm root -g)/@playwright/cli/node_modules/playwright"
xvfb-run -a -s "-screen 0 1920x1080x24" node "$d/idle.cjs" --walk --west --fixed
xvfb-run -a -s "-screen 0 1920x1080x24" node "$d/idle.cjs" --walk --west --fixed --people
```

## Reverse fixed walk at 09b7693

Repeated the same fixed noon route with four walkers first, then control.
AC at 10:59:26, 11:00:08 and 11:00:49 CET. One-minute load was 2.70,
2.96 and 2.93. Same Chrome, UHD 620, Xvfb and canvas as above.
All 3,510 frames returned timers. Water entered at 10.450 s on each pass.

| Pass | FPS / floor | Interval p95 / max ms | CPU mean ms | GPU mean / p95 ms | Dry / wet FPS |
| --- | --- | --- | ---: | --- | --- |
| Four first | 57.87 / 50 | 16.8 / 83.3 | 1.34 | 7.74 / 9.36 | 57.10 / 59.25 |
| Four warm | 59.00 / 54 | 16.8 / 33.4 | 1.13 | 7.67 / 8.93 | 58.50 / 60.00 |
| Control first | 59.40 / 54 | 16.7 / 33.4 | 1.05 | 7.66 / 9.10 | 59.20 / 59.75 |
| Control warm | 57.14 / 35 | 16.8 / 50.0 | 1.17 | 7.95 / 9.47 | 59.60 / 50.46 |

Each cell below gives mean CPU ms and count of intervals over 100 ms.
Dry covers 0–10 s and wet covers 11–15 s.

| Order and pass | Control dry | Four dry | Control wet | Four wet |
| --- | --- | --- | --- | --- |
| Control first, entry | 1.56 / 0 | 6.56 / 3 | 1.35 / 0 | 1.85 / 0 |
| Control first, warm | 1.68 / 0 | 2.99 / 1 | 1.52 / 0 | 6.86 / 3 |
| Four first, entry | 1.12 / 0 | 1.52 / 0 | 0.96 / 0 | 1.01 / 0 |
| Four first, warm | 1.15 / 0 | 1.22 / 0 | 1.31 / 0 | 0.98 / 0 |

Both reverse warm legs cleared timing targets. The seven trial stalls
did not recur. Warm dry CPU overhead fell from 1.31 to 0.07 ms and
wet delta reversed from +5.34 to −0.33 ms. The control slowed near
water in the repeat. Load and order changed together, so neither
explains the difference conclusively. Peak delta stayed at one draw
and 528 triangles. No upload measurement. Keep experimental and
repeat control first under comparable load before adaptive testing.

[Four](reverse/walk-people.json) and [control](reverse/walk-control.json)
reproduce the [reverse report](reverse/walk-report.txt). From the repo root:

```sh
cd docs/performance/audits/2026-12-27-birds
sed 's|../2026-12-27-pedestrians"|../2026-12-27-pedestrians/reverse"|' walk-report.cjs | node - --west
```
