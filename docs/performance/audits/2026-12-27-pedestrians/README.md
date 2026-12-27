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

## Third fixed walk at 3a283f9

Control first, same fixed noon setup and renderer. AC at 11:02:46,
11:03:29 and 11:04:31 CET. One-minute load climbed from 4.59 through
5.57 to 10.48, well above the reverse pair. Water entered at
10.450–10.466 s. All 1,765 frames returned GPU timers.

| Pass | FPS / floor | Interval p95 / max ms | Over 100 ms | CPU mean ms | GPU mean / p95 ms | Dry / wet FPS |
| --- | --- | --- | ---: | ---: | --- | --- |
| Control first | 41.02 / 37 | 33.4 / 50.1 | 0 | 2.01 | 10.84 / 15.62 | 41.20 / 40.84 |
| Four first | 22.28 / 6 | 83.3 / 550 | 11 | 5.63 | 18.74 / 32.53 | 18.83 / 33.82 |
| Control warm | 25.18 / 7 | 66.7 / 300 | 9 | 3.02 | 17.82 / 27.64 | 26.24 / 23.70 |
| Four warm | 28.70 / 16 | 66.6 / 116.7 | 3 | 3.79 | 11.13 / 16.45 | 26.65 / 35.75 |

Both warm legs missed mean FPS, floor, interval p95 and stalls.
Control also missed GPU p95. On first encounter four walkers added
six dry stalls, two in or crossing the transition and three wet. Mean CPU went
from 2.11 to 7.44 ms dry and 1.80 to 2.79 ms wet. Peak delta stayed
at one draw and 528 triangles. Uploads unmeasured.

Warm paired differences below use four minus control. Stall counts
show control / four. Dry spans 0–10 s and wet spans 11–15 s.

| Pair | Dry CPU ms | Wet CPU ms | Dry stalls | Wet stalls | Dry FPS | Wet FPS | Whole FPS |
| --- | ---: | ---: | --- | --- | ---: | ---: | ---: |
| 1 | +1.31 | +5.34 | 0 / 1 | 0 / 3 | −11.90 | −23.77 | −15.81 |
| 2 reversed | +0.07 | −0.33 | 0 / 0 | 0 / 0 | −1.10 | +9.54 | +1.86 |
| 3 | +1.09 | −0.13 | 9 / 3 | 0 / 0 | +0.41 | +12.05 | +3.52 |
| Median | +1.09 | −0.13 | 0 / 1 | 0 / 0 | −1.10 | +9.54 | +1.86 |

Warm FPS ranged from 25.18 to 57.14 for control and 28.34 to 59.00
for four. Median interval p95 was 33.4 vs 66.6 ms, with both starting
at 16.8 ms in the reverse pair. Dry CPU rose in every pair, including
first encounters (+5.00, +0.40, +5.33 ms). Both control-first runs
showed severe first-entry losses with rising load. The third control
also stalled heavily on return. Load and order remain confounded.
Keep off and repeat control first near the reverse pair's load before
adaptive testing. No desktop inference.

Replay [control](third/walk-control.json) and [four](third/walk-people.json)
against the [third report](third/walk-report.txt) from the repo root.

```sh
cd docs/performance/audits/2026-12-27-birds
sed 's|../2026-12-27-pedestrians"|../2026-12-27-pedestrians/third"|' walk-report.cjs | node - --west
```

## Fourth fixed walk at db241a9

Repeated control first at noon under Xvfb on AC with the same UHD 620,
Chrome, canvas and fixed scale as pair 1. Both launches were close to
pair 2's load. One-minute load was 2.99 at 11:08:55 CET, 2.94 at the
switch and 4.93 by 11:10:23. [Samples](fourth/samples.txt) list CET,
phase, load, AC online, GPU actual MHz and CPU package millidegrees C.
Two-second samples during both commands including builds ranged from
300 to 1150 MHz and 63 to 76 °C. These cannot establish throttling.

| Pass | FPS / floor | Interval p95 / max ms | CPU mean ms | GPU mean / p95 ms |
| --- | --- | --- | ---: | --- |
| Control first | 59.47 / 54 | 16.8 / 33.4 | 1.11 | 7.78 / 9.29 |
| Four first | 55.01 / 42 | 33.3 / 100 | 1.45 | 8.31 / 10.87 |
| Control warm | 57.27 / 45 | 16.8 / 50 | 1.16 | 8.10 / 10.20 |
| Four warm | 53.41 / 38 | 33.3 / 50.1 | 1.42 | 8.50 / 12.46 |

All 3,385 frames returned timers. Water entered at 10.450 s throughout.
Peak delta remained one draw and 528 triangles. Uploads unmeasured.

| Pair | First 0–10 s CPU mean ms, control / four | Difference ms | Whole warm intervals over 100 ms, control / four |
| --- | --- | ---: | --- |
| 1 | 1.56 / 6.56 | +5.00 | 0 / 4 |
| 2 reversed | 1.12 / 1.52 | +0.40 | 0 / 0 |
| 3 | 2.11 / 7.44 | +5.33 | 9 / 3 |
| 4 | 1.18 / 1.66 | +0.48 | 0 / 0 |

Control-first order alone did not reproduce the severe losses. First
dry CPU rose in all pairs. The two with comparable launch loads agree
within 0.08 ms on the increase. Load diverged later, so attribution
remains uncertain. Both complete warm passes cleared timing targets,
but four lost 3.86 FPS overall and the wet window fell from 58.50 to
47.95 FPS with p95 33.4 ms, over budget. Keep experimental and test
adaptive scale. No desktop acceptance claim.

Replay [control](fourth/walk-control.json) and [four](fourth/walk-people.json)
against the [report](fourth/walk-report.txt) from the repo root.

```sh
cd docs/performance/audits/2026-12-27-birds
sed 's|../2026-12-27-pedestrians"|../2026-12-27-pedestrians/fourth"|' walk-report.cjs | node - --west
```

## Adaptive walk at fe96bc0

Ran four walkers first, then control at noon under Xvfb. Used the
[fourth fixed setup](#fourth-fixed-walk-at-db241a9) without `--fixed`.
Chrome 159.0.8154.112 on UHD 620 via ANGLE OpenGL ES 3.2 kept the
1201 × 650 canvas at scale 1 for all 3,289 frames. All returned GPU
timers. Peak cost increased by one draw and 528 triangles. Uploads
unmeasured. [Samples](adaptive/samples.txt) use pair 4's columns.
AC stayed on. One-minute load rose from 2.32 at 14:56:31 CET to 3.23
at the switch and 3.46 at 14:57:59. GPU samples ranged from 300 to
1150 MHz and CPU package temperatures from 63 to 72 °C including builds.

| Pass | FPS / floor | Interval p95 / max ms | CPU mean ms | GPU mean / p95 ms |
| --- | --- | --- | ---: | --- |
| Four first | 53.42 / 44 | 33.3 / 133.3 | 1.61 | 7.93 / 9.31 |
| Control first | 55.74 / 49 | 33.3 / 33.4 | 1.33 | 7.92 / 9.53 |
| Four warm | 55.41 / 47 | 33.3 / 33.4 | 1.37 | 7.95 / 9.62 |
| Control warm | 54.14 / 45 | 33.4 / 33.5 | 1.31 | 8.00 / 9.54 |

First dry CPU (0–10 s) rose from 1.43 to 1.73 ms against 1.18 to
1.66 ms in fixed pair 4. The only gap above 100 ms followed the
first callback with walkers. That callback took 94.2 ms against
1.2 ms in control (fixed 70.1 against 1.6). Excluding just that
row from each dry mean leaves 1.43 versus 1.56 ms in adaptive and
1.18 versus 1.53 ms in fixed, control first in both comparisons.

Neither warm run stalled. Warm wet pacing (11–15 s) improved from
52.69 to 58.25 FPS and p95 from 33.4 to 16.8 ms with walkers.
Fixed pair 4 went the other way, from 58.50 to 47.95 FPS and 16.8
to 33.4 ms. Adaptive control missed the 33.3 ms target both there
and overall. Scale never changed, so it cannot explain the reversal.
Load and order differed. Keep walkers experimental and reverse order
to check first use and warm variation. Desktop full screen remains untested.

Replay [control](adaptive/walk-adaptive-control.json) and
[four](adaptive/walk-adaptive-people.json) against the
[report](adaptive/walk-adaptive-report.txt) from the repo root.

```sh
cd docs/performance/audits/2026-12-27-birds
sed 's|../2026-12-27-pedestrians"|../2026-12-27-pedestrians/adaptive"|' walk-report.cjs | node - --west --adaptive
```

## Reverse adaptive walk at 3f4d29a

Repeated the [adaptive walk](#adaptive-walk-at-fe96bc0) with control
first. Same noon route, Chrome 159.0.8154.112 and UHD 620 via ANGLE
OpenGL ES 3.2 under Xvfb. All 3,204 frames returned GPU timings and
held scale 1 at 1201 × 650. Peak delta +1 draw and +528 triangles.
Uploads unmeasured. [Samples](adaptive-reverse/samples.txt) include
builds. AC stayed on. One-minute load was 1.87 at 14:59:45 CET,
2.65 at the switch and 3.19 at 15:01:11. GPU samples ranged from
300 to 1133 MHz and CPU package temperature from 66 to 73 °C.

| Pass | FPS / floor | Interval p95 / max ms | CPU mean ms | GPU mean / p95 ms |
| --- | --- | --- | ---: | --- |
| Control first | 50.41 / 36 | 33.4 / 50 | 1.46 | 8.24 / 10.19 |
| Four first | 54.54 / 44 | 33.3 / 100 | 1.55 | 7.99 / 9.53 |
| Control warm | 55.34 / 49 | 33.3 / 33.5 | 1.31 | 7.95 / 9.58 |
| Four warm | 52.81 / 44 | 33.3 / 33.5 | 1.45 | 8.02 / 9.85 |

Each cell below gives control / four. Opening gap is the difference
between the first two timestamps. Remaining CPU averages first-pass
callbacks through 10 s inclusive after dropping only the first row.

| Launch order | Opening CPU ms | Opening gap ms | Remaining CPU ms | Warm 11–15 s FPS | Warm 11–15 s p95 ms |
| --- | --- | --- | --- | --- | --- |
| Four first | 1.2 / 94.2 | 16.6 / 133.3 | 1.432 / 1.555 | 52.69 / 58.25 | 33.4 / 16.8 |
| Control first | 1.9 / 65.6 | 16.6 / 100 | 1.584 / 1.581 | 54.73 / 54.23 | 33.3 / 33.3 |

The expensive first callback recurred in both orders. Exactly 100 ms
does not exceed the stall threshold. The remaining dry CPU difference
nearly disappeared and the warm wet gain did not repeat. Both complete
warm passes met timing targets this time, though four lost 2.53 FPS.
First-pass control missed p95. Keep experimental. Isolate first-use
CPU cost before increasing the count. Desktop full screen remains open.

Replay [control](adaptive-reverse/walk-adaptive-control.json) and
[four](adaptive-reverse/walk-adaptive-people.json) against the
[report](adaptive-reverse/walk-adaptive-report.txt) from the repo root.

```sh
cd docs/performance/audits/2026-12-27-birds
sed 's|../2026-12-27-pedestrians"|../2026-12-27-pedestrians/adaptive-reverse"|' walk-report.cjs | node - --west --adaptive
```

## Opening phases at 546212b

Added wall-clock probes to the [westbound harness](../2026-12-27-birds/walking.cjs)
only. Test whether first visibility and pose updates explain the previous
65.6–94.2 ms opening callbacks. Control first, then four. Same adaptive
noon setup as the [reverse pair](#reverse-adaptive-walk-at-3f4d29a).
Each pass measures its first callback only. Setup includes the GPU query
start and camera pose. Visibility includes subscription and the initial
pose update on entry. Animation includes the clock tick. Preparation
covers movement, map and scale work. Draw measures CPU time inside
renderer reset and submission, including any synchronous waits. Finish
includes query end. GPU time overlaps these phases. Values in ms.

| Opening | Setup | Visibility | Animation | Prepare | Draw | Finish | CPU | Gap | GPU |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Control first | 0.4 | 0.1 | 0 | 0.1 | 1.7 | 0.1 | 2.4 | 16.7 | 11.58 |
| Four first | 0.6 | 0.4 | 0.4 | 0.2 | 2.9 | 0.2 | 4.7 | 16.7 | 10.63 |
| Control warm | 0.1 | 0 | 0 | 0.1 | 2.1 | 0 | 2.3 | 16.6 | 8.98 |
| Four warm | 0.1 | 0 | 0.1 | 0.1 | 1.3 | 0 | 1.6 | 16.6 | 8.34 |

The opening spike did not recur. Draw accounted for 1.2 ms of the
2.3 ms first-frame increase. Neither the initial update nor submission
can be blamed for the earlier stalls from this pair. The worst callback
with four occurred at 9.3329 s, the first scale change from 1 to 0.85.
It took 67 ms with a 78.96 ms GPU query and a 100.1 ms following gap.
That frame lacks phase timings. The two earlier opening spikes occurred
at scale 1 with GPU queries of 15.54 and 8.82 ms.

Chrome 159.0.8154.112, UHD 620 via ANGLE OpenGL ES 3.2 under Xvfb,
1201 × 650 initial canvas. [AC samples](opening/samples.txt) include
builds, load 2.44 at start, 3.31 at switch, 3.26 at end, GPU 300–1150
MHz and CPU package 66–74 °C. First FPS / floor was 46.75 / 37 vs
44.69 / 29. Warm was 45.48 / 33 vs 50.01 / 44 with no warm stalls.
All four passes missed p95 at 33.4 ms. Scale fell to 0.7225 in both
runs. Four never reached full scale warm, so the FPS gain is inconclusive.
Peak delta +1 draw and +528 triangles. Uploads unmeasured. Keep experimental.
Desktop full screen remains open.

Replay [control](opening/walk-adaptive-control.json) and
[four](opening/walk-adaptive-people.json) to validate phase sums and
regenerate the [per-leg report](opening/walk-adaptive-report.txt).

```sh
cd docs/performance/audits/2026-12-27-birds
sed 's|../2026-12-27-pedestrians"|../2026-12-27-pedestrians/opening"|' walk-report.cjs | node - --west --adaptive
```

## Scale phases at ebd008b

Four first, then control, adaptive noon westbound under Xvfb on UHD 620.
Same setup as [opening](#opening-phases-at-546212b). The diagnostic now
times every callback, isolates useRatio from preparation (including
target calculation) and records the incoming ratio. Replay checks ratio
continuity and phase sums. Extra clock reads affect both runs.

The first callback with four took 115.1 ms at unchanged scale 1.
Draw accounted for 111.6 ms, visibility 2.4 ms, animation 0.3 ms and
useRatio 0 ms. The next frame arrived 149.9 ms later. The GPU query
was 13.36 ms. Control opened in 1.9 ms and four opened warm in 2.7 ms.
This isolates the observed opening delay to CPU time inside draw,
including possible waits. It does not establish which operation blocked.

All eight scale changes occurred warm. On the first drop to 0.85,
useRatio took 42.6 of 45.5 ms with four and 33.7 of 35.3 ms in control.
Following gaps were 66.7 and 50.1 ms. Other transitions took 8.7–30.8 ms
inside useRatio. Both runs show resize cost. Neither reproduced a gap
over 100 ms on resize. The earlier 9.3329 s event remains unattributed.

| Pass | FPS | Floor | p95 ms | Max ms | Minimum scale |
| --- | ---: | ---: | ---: | ---: | ---: |
| Four first | 50.02 | 38 | 33.4 | 149.9 | 1 |
| Control first | 46.15 | 39 | 33.4 | 33.4 | 1 |
| Four warm | 45.70 | 31 | 33.4 | 66.7 | 0.7225 |
| Control warm | 45.29 | 35 | 33.4 | 50.1 | 0.85 |

Both warm passes met mean, floor, CPU, GPU and stall targets but missed
p95 by 0.1 ms. Four ran at reduced scale for 530 of 688 warm frames
vs 322 of 681 in control. Similar mean FPS cannot establish equal cost.
Peak +1 draw and +528 triangles. Uploads unmeasured. Keep experimental.
Desktop full screen remains unverified.

Chrome 159.0.8154.112, ANGLE OpenGL ES 3.2, initial canvas 1201 × 650.
[AC samples](scale/samples.txt) show load 1.43 / 2.58 / 2.92 at start,
switch and end, GPU 300–1017 MHz and CPU package 66–75 °C.
Replay [four](scale/walk-adaptive-people.json) and
[control](scale/walk-adaptive-control.json) for the [per-leg report](scale/walk-adaptive-report.txt).

```sh
cd docs/performance/audits/2026-12-27-birds
sed 's|../2026-12-27-pedestrians"|../2026-12-27-pedestrians/scale"|' walk-report.cjs | node - --west --adaptive
```

## Warm-up coverage at 6985cda

The welcome draw skips the pedestrian batch. [drawEverything](../../../../site/src/render/warm-up.js)
only disables frustum culling. The [trial](turn.cjs) gates visibility on
active play and the path bounds. [walkers](walkers.mjs) already disables
frustum culling and creates instance colors only on first activation.
Three r187 skips invisible objects in WebGLRenderer.projectObject and
includes instancingColor in the program key (WebGLPrograms). The welcome
draw therefore cannot upload this mesh or request a program through it.
Another mesh could share the program. Compilation time is unknown.

The [launcher](../2026-12-27-birds/idle.cjs) calls beginGamepadWalk after
the welcome draw. This requests a frame. A separate page evaluation in
[the recording](../2026-12-27-birds/walking.cjs) turns east before a
four-second hold. A frame can run between those evaluations.
[Offline replay](walk-check.mjs) at 1201/650 and 16/9 found the same
[result](walk.txt) for both aspects.

| Camera | Active spawn frame | No intervening frame |
| --- | --- | --- |
| Welcome | Hidden, no colors | Hidden, no colors |
| Active spawn | 44 instances initialized | Skipped |
| East hold | Hidden | Hidden |
| West entry | Matrix version 2 | Matrix version 1, first colors |

Versions count initializations in the replay, excluding clock ticks.
Visibility means eligible for submission even if buildings obscure the
walkers. Archived samples start at west entry. They cannot distinguish
these schedules or attribute the 111.6 ms draw to shader compilation.

Run from the repository root with Node 24.

```sh
d=docs/performance/audits/2026-12-27-pedestrians
node "$d/walk-check.mjs" | diff -u "$d/walk.txt" -
node --test site/test/render/warm-up.test.js
```

Next isolate prior submission in the harness. Start play and set the
east pose in one evaluation for both arms. In one arm only, submit
the initialized batch for one east-facing frame before the hold, then
restore the gate. Count actual mesh submissions via onAfterRender
before and during the leg. Compare the extra frame, first west draw
and warm return separately. No new GPU timing or desktop coverage.
Keep production unchanged.

## Submission check at 6436eb6

[Probe](submission.cjs) on 6436eb6 plus harness edits, Chrome under
Xvfb on UHD 620, noon adaptive, 1280 × 720 DPR 1, canvas 1201 × 650.
[Short checks](submission-check.jsonl) ran cold then prior. Both start
play, face east and arm the first frame in one evaluation. Only prior
forces the path bounds to intersect for that frame. Both immediately
restore normal visibility and request a follow-up frame.

The first east frame had 35 calls and 123,316 triangles cold versus
36 and 123,844 prior. The extra 528 triangles match 44 boxes.
The mesh onAfterRender counter stayed at 0 or 1 respectively through
the four-second hold with no pedestrian subscription remaining.
Each [before, after] pair advanced by one on all three sampled frames
of each pass in both arms. Two more submissions occurred between passes
in each run while the view remained west during timer drain and sampling.
Counters measure renderer submissions, not GPU completion or visible pixels.

Run from the repository root with Node 24.

```sh
export PLAYWRIGHT_PACKAGE="$(npm root -g)/@playwright/cli/node_modules/playwright"
for arm in cold prior; do
  WEST_SUBMISSION=$arm xvfb-run -a -s "-screen 0 1920x1080x24" \
    node docs/performance/audits/2026-12-27-birds/idle.cjs --walk --west --people --verify || break
done
```

Remove `--verify` for two full 15 s passes per arm. Files under
`submission/walk-adaptive-{cold,prior}.json` retain east callback and draw
times plus per-frame counters and phases. Compare east, first west and
warm west separately. Cold refers only to this mesh. Shader state is
unknown. No performance conclusion or desktop coverage from short checks.

## Adaptive submission at 8d59da4

Ran the submission check above without `--verify`, same settings,
[cold](submission/walk-adaptive-cold.json) then
[prior](submission/walk-adaptive-prior.json). Both had exactly one
submission per recorded west frame. Replay the [report](submission/report.txt)
from this directory with
`node ../2026-12-27-birds/walk-report.cjs --adaptive --west --submission`.
Draw is elapsed time inside the draw call, distinct from GPU timing.

| Arm | East draw / callback ms | First west draw / callback / next gap ms | Warm opening draw ms | Warm FPS / floor | Warm p95 ms / gaps >100 ms |
| --- | --- | --- | --- | --- | --- |
| Cold | 1.7 / 2.4 | 280.1 / 288.2 / 383.2 | 4.4 | 40.91 / 15 | 33.4 / 2 |
| Prior | 126.6 / 129.2 | 3.3 / 4.8 / 33.3 | 4.0 | 48.36 / 29 | 33.4 / 0 |

Both east draws ran at scale 1. The slow draw followed first submission
in each run, consistent with moving the stall earlier. Shader compilation
was not measured. Cold also had eight further gaps over 100 ms on the
first pass. Post-hold buffers differed (1020 × 552 vs 1201 × 650).
West started at 0.7225 vs 1. Cold stayed at 0.55 throughout the return.
Prior spent 431 of 728 warm frames at 0.55 before recovering to 0.808.
Both warm passes missed the floor and p95 despite passing mean FPS,
CPU and GPU targets. Both floor misses occurred on the dry section.

[Partial host samples](submission/host.txt) begin during cold, after
its opening. Columns are CET, one-minute load, AC online, GPU MHz and
package temperature in millidegrees Celsius. Load peaked at 7.71 before
cold finished at 15:16:55 and fell to 5.18 by the prior finish at
15:17:44. Treat these as independent diagnostics. No matched speedup,
desktop acceptance, memory or upload measurement. Keep walkers off.
Repeat at fixed scale in reverse order to remove resolution drift.

## Fixed submission at 2292691

Repeated the submission check with `--fixed` replacing `--verify`,
[prior](submission/walk-prior.json) then [cold](submission/walk-cold.json).
Chrome 159 on UHD 620 under Xvfb, noon, 1280 × 720 DPR 1. Both canvases
were 1201 × 650 after the hold. Scale stayed at 1 on both west passes.
Replay the [per-leg report](submission/fixed-report.txt) here with
`node ../2026-12-27-birds/walk-report.cjs --west --submission`.

| Arm | East draw / callback ms | First west draw / callback / next gap ms | Warm opening draw ms | Warm FPS / floor | Warm p95 ms / gaps >100 ms |
| --- | --- | --- | --- | --- | --- |
| Prior | 109.2 / 112.9 | 2.0 / 3.0 / 33.4 | 1.8 | 37.03 / 30 | 33.4 / 0 |
| Cold | 2.9 / 3.4 | 135.7 / 139.5 / 200.0 | 3.5 | 34.16 / 24 | 50.0 / 0 |

The slow draw again coincided with the first pedestrian submission,
even with fixed resolution and reversed order. Prior moved the cost
into the east frame. Cold's first west GPU timer measured 17.2 ms.
The CPU draw duration alone cannot identify compilation or driver waits.
Both arms submitted the batch once per west frame.

Both warm passes missed mean FPS and p95. Only prior met the floor.
Dry floors were 30 and 24, wet floors 36 and 37. Both passed warm
CPU mean, GPU mean and p95, and stall targets. First-pass floors
went the other way (22 prior, 28 cold). [Host samples](submission/fixed-host.txt)
use the adaptive log columns and cover both launches from 15:19:41 CET
through 15:21:12, switching at 15:20:26. AC throughout, load 4.86–6.21,
GPU 300–1150 MHz, package 67–74 °C. One pair under changing load
cannot establish a warm gain. No desktop, memory or upload coverage.
Keep walkers off and reject forced east submission as a stall fix.

## Lifecycle at 354af88

Do four walkers release the clock when they leave the view and resume
without duplicate subscriptions? Two adaptive noon pairs on AC, Chrome
159.0.8154.112, Intel UHD 620 via ANGLE GL EGL under Xvfb. The viewport
was 1280 × 720 on a 1920 × 1080 virtual display. No production edits.

Use the [flock lifecycle launcher](../2026-12-27-birds/lifecycle.sh)
with the [same setup](../2026-12-27-birds/README.md#flock-lifecycle-at-c700989).
Pass `--west`, then `--west --people`. Repeat in reverse order adding
`--dry-east` to both. Start at the west route's opening pose. After
returning from the map, use the east hold at (78, −18), bearing 0°,
pitch 26°, then restore the west pose. The dry diagnostic hides the New
Fountain jets and splashes and excludes its water bound only during
the east hold. Wait one second per transition before sampling two
seconds. A second tab covers the walk for the hidden sample.

Replay [control](lifecycle-control.json) and [four](lifecycle-people.json)
with `node lifecycle.cjs` here. Add `--dry-east` for the
[dry control](lifecycle-dry-control.json) and [dry four](lifecycle-dry-people.json).

All sampled buffers were 1201 × 650. One-minute launch loads were
2.54 and 2.48 for the wet pair and 2.69 for dry four. Dry control
load was not retained. Counts cover settled windows only.

| State | Wet control / four frames | Dry control / four frames | Four subscribers wet / dry |
| --- | ---: | ---: | ---: |
| West entry | 0 / 95 | 0 / 81 | 1 / 1 |
| Pause | 0 / 0 | 0 / 0 | 0 / 0 |
| Continue | 0 / 106 | 0 / 112 | 1 / 1 |
| Hidden | 0 / 0 | 0 / 0 | 1 / 1 |
| Restored | 0 / 114 | 0 / 113 | 1 / 1 |
| Map | 0 / 0 | 0 / 0 | 0 / 0 |
| Back from map | 0 / 113 | 0 / 113 | 1 / 1 |
| East | 108 / 120 | 0 / 0 | 1 / 0 |
| West again | 0 / 92 | 0 / 109 | 1 / 1 |

The hidden tab retained one walker subscription with zero clock
advance and zero frames. Every return resumed with one subscriber
and 67 calls against 66 in control. Only water subscribed facing
east, with 35 calls in both builds. Removing the streams left 33 calls
on the last frame and no further draws. Both pairs meet the idle target.
Keep walkers disabled given the earlier first-use stalls. This check
does not establish desktop pacing or visual continuity on resume.

## Shadow cache at 4284512

Run `node shadows.mjs` here with site dependencies and the generated
scene. The [probe](shadows.mjs) runs Three r187 WebGLShadowMap traversal
with the project world, daylight, clock and trial batch. A recording
renderer retains submitted objects until the next depth clear.
See the [replay](shadows.txt) for the snapshot and all 18 observations.

At noon the 4096 × 4096 PCF cache held 92 draws, zero from the walkers.
Instance transforms changed over two seconds. Neither motion nor looking
east rebuilt the map. Golden hour rebuilt it while facing away, then
returning to the walkers reused it. Switching to noon and back to golden
with walkers visible still produced zero walker draws. Dusk disabled
the sun shadow. No walker depth could persist from these passes.

Forcing castShadow on the same batch added a 93rd draw on visible
refreshes. That submission remained in the recorded cache through
motion and exit until a light change refreshed it facing away. This
positive control checks detection of stale submissions. No rasterized
pixels or new UHD 620 timings were available without /dev/dri.

### Stage 4.2 decision

Keep four walkers disabled. The path, idle and shadow checks support
using this fixture as the stage 4.3 control. They do not resolve the
[first submission stalls](#fixed-submission-at-2292691) on UHD 620 under
Xvfb. Moving the first draw earlier still cost 109.2 ms. Both fixed
warm means fell below 40 FPS and both p95 values exceeded 33.3 ms.
Control variation prevents attributing all warm misses to walkers.
Desktop acceptance remains unverified. Keep the twelve-person test
isolated from production and the flock.

## Crowd paths at 7f71eb7

Stage 4.3 isolates count with [eight additional centres](crowd.mjs).
Run `node --import ./crowd.mjs check.mjs` here. The [output](crowd.txt)
starts with the exact [four-person control](check.txt). All 66 pairs
remain at least 1.170 m apart over the loop (closest pair 0 and 10).
The walkable boundary bound remains 2.189 m. All nine probes passed at
901 samples per person and the fixed camera peak stayed below 0.869
at both aspects. No moving-camera occlusion or limb clearance claim.

Add `--crowd` to the existing `--people` turn or west trial to reuse
the clip, palette and camera with 132 instances. Expected matrix data
rises from 2816 to 8448 bytes per update. Actual uploads, calls and CPU
remain unmeasured. Offline only, no UHD 620 here. Production unchanged.

## Population at c52bd06

Stage 4.3 checks whether tripling the population keeps one batch and
enough headroom for busier crossings. One fixed pair, four then twelve,
on AC under Xvfb (1920 × 1080, Chrome viewport 1280 × 720, canvas
1201 × 650, DPR 1, noon, i7-8550U, UHD 620). One-minute loads
3.17, 3.48, 2.86. Same [scene](crowd.txt), clip and west camera.
Use the west walk commands above with `--people --fixed --uploads`
on both and add `--crowd` only on the second. Replay from here with
`node ../2026-12-27-birds/walk-report.cjs --west --population`.

[Four](population/walk-people.json) and [twelve](population/walk-crowd.json)
with [first and warm splits](population/report.txt). The WebGL probe
matches the mesh arrays by identity. Matrix bytes submitted per frame
rose from 2816 to 8448. Warm animation CPU averaged 0.09 vs 0.19 ms,
whole callback 2.01 vs 2.23 ms. Peak calls held at 68 with 1056 more
triangles. Only four uploaded colours during the recorded walk, so
opening callbacks (69.4 vs 3.7 ms) cannot compare first use.

Warm FPS 41.82 vs 38.91, floors 36 vs 30. Both missed p95 at 33.4 ms.
No warm gaps above 100 ms. Warm GPU mean/p95 9.31/14.26 vs 9.52/14.63 ms.
Dry FPS nearly matched, wet FPS 45.19 vs 37.66. One pair cannot assign
this drop to count. Keep both off given existing first-use stalls and
the missed budget. No repeat, adaptive or desktop acceptance, or visual
sign-off. Use the twelve-person fixture for the distant pose test.

## Distant poses at 4c2d61b

Stage 4.4 tests whether straight legs beyond 12 m can reduce instance
work without a visible jump. This trial threshold splits the same twelve
on the west walk. Each distant leg uses one 13 cm wide box from hip to
ankle. Shoes retain the full clip's stance and lift. The knee no longer
flexes, so the leg changes length during swing. Run
[node distant.mjs](distant.mjs) here with the generated scene and site
dependencies. See [results](distant.txt).

Sample horizontal distance at 60 Hz for 15 seconds including endpoints.
At 10 Hz compare the union of projected boxes against all twelve full
poses. At crossings compare old and new assignments at identical time
and camera. Count pixel centres covered by only one mask. This excludes
material changes, internal edges, antialiasing and scene occlusion.

| Buffer | Median / peak gait difference (px) | Switch frames with changes | Worst switch (px) |
| --- | ---: | ---: | ---: |
| 1201 × 650 | 411 / 905 | 14 of 15 | 308 |
| 1920 × 1080 | 1115 / 2503 | 14 of 15 | 828 |

All 151 gait samples differed at each size. Frame 128 restores walker
4's knees on approach. At the smaller size, 307 of 308 changed rays
also cleared visible world meshes through 13 m, beyond the walker.
Other frames have no world check. This is a geometric visibility test.

Mean 5.073 distant walkers, peak eight. Compared with the
[population pair](#population-at-c52bd06), packing the active range
would save about 122 triangles and 649 matrix bytes per frame on
average (peak 192 and 1024). A full 132-slot upload still costs 8448
bytes. Repacking colours could add work. The replay derives endpoints
from full poses and measures no CPU or GPU savings. Reject this hard
switch on silhouette loss. Skip UHD 620 timing and lifecycle runs for
this offline trial. Keep production unchanged and walkers disabled.

## Contact patches at 2fde1aa

Stage 4.5. Could a small ellipse under each planted shoe ground the
original four walkers without a moving sun shadow? Run
`node contact.mjs` here with the generated scene and site dependencies.
See the [probe](contact.mjs) and [results](contact.txt).

At the close turn, project a 340 × 200 mm ellipse along the shoe axes
1 mm above zero whenever sole height is at most 3.001 mm. Probe the
centre and 16 points each at 55% and 90% radius. Across eight frozen
phases, all 1,122 probes on 34 planted shoes found paving at zero
within 0.01 mm. At each phase switch noon → golden → dusk → noon.
All 24 switches preserved instance matrices and per-shoe counts.
Walker geometry blocked every sampled point on four patches, all on
the third walker behind the first. Counts measure rays, not pixel area.

Reject the abrupt cutoff. At 1.559 s eight probes cleared the walkers
on shoe 3. Two milliseconds later the patch disappeared with just
0.00586 mm of additional lift. A quadratic weight falling to zero over
40 mm of lift stayed above 0.999 at both times. This only checks
continuity near toe-off. Keep the fade as a reference if walkers return.

Offline geometry only. No /dev/dri device, UHD 620 timings, rasterized
contrast, depth precision or browser lifecycle checks. Rays to the
camera test walkers only. No production changes. Keep contact shadows
off with the rejected walkers.
