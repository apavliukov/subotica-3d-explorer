# Stage 4.1 flock controls at 1e52a48

Production has no flock. Keep the stage 3 scene and clock unchanged for
the baseline. Test whether one batch of 12 birds can cross the National
Theatre silhouette without keeping the walk awake after exit.

Run `node docs/performance/audits/2026-12-27-birds/poses.mjs` from the
checkout with site dependencies installed. [Replay](poses.mjs) and
[output](poses.txt) include the scene hash. Use the classic New Fountain
stand (78, 1.65, −18), walk camera, 72° vertical FOV, 1280 × 720 DPR 1
fixed at noon first. Bearing increases from +X toward +Z. Pitch is up.
Aim using the script's direction vector. Keep all wing tips and paths
inside a trial sphere of radius 5 m centred 29 m along (−20°, 26°).

| Bearing | Pitch | Sphere | New Fountain | Expected settled production frames in 2 s |
| ---: | ---: | --- | --- | --- |
| −5° | 15° | Entirely inside | In view | Continuous |
| −60° | 26° | Entirely inside | Out | 0 |
| 72° | 15° | Outside | In view | Continuous |
| 160° | 15° | Outside | Out | 0 |

At bearing −20°, rays through the sphere at 22° and 26° first hit the
theatre beyond 40 m. The 32° ray clears the roof. Sample both backgrounds
in each inside view. The nearest frustum plane clears the sphere by at
least 3.34 m rounded. Both wet views contain an unobstructed sample of
the jets. At 85° the water sphere still intersected but the sample was
outside, so use 72° for exit. Check actual pixels in the trial.

## Isolating idle frames

Use active visible walk after flight, with no input or automated tour.
Set each pose once, invalidate once and allow one second to settle.
Read an independent cumulative count of completed walk frames before
and after two seconds of wall time without requesting renders. Count
one frame across all passes. Log clock subscribers and per-frame calls
separately. Repeat after turning out and back. Compare identical poses
across builds. For a same-camera dry diagnostic at −5° and 72°, hide
New Fountain jets and splashes and exclude its sphere from watchWater
in the harness only, then restore all three. Verify the dry control
sleeps. Keep these overrides out of production timing pairs.

Only the dry inside case should wake from idle with birds. Wet exit must
drop the bird batch while water continues. Dry exit must return to zero.
Check pause, hidden tab, overhead and resume separately. Keep shadow
participation off. No runtime edits, captures or UHD 620 measurements
in this offline preflight. Desktop budget remains unmet.

## Idle baseline at f383ed7

[Probe](idle.cjs) and [all 13 windows](idle.json). On AC at 10:10 CET,
load averages 0.64 / 0.90 / 0.77. Chrome 159.0.8154.112, Xvfb,
Intel UHD 620 via ANGLE Mesa ES 3.2. Scene file SHA-256
`38b709cf5c72c432071a156df4e410e664ae5b45dc8b3ed7f25c2a4f3fd47e09`.
The offline pose replay matched poses.txt exactly.

Run from the root with site dependencies and Playwright CLI installed.
The probe builds an instrumented copy under build/bench, serves its
assets through Playwright routing and replaces idle.json.

```sh
PLAYWRIGHT_PACKAGE=$(npm root -g)/@playwright/cli/node_modules/playwright \
  xvfb-run -a -s "-screen 0 1920x1080x24" node docs/performance/audits/2026-12-27-birds/idle.cjs
```

Enter active walk via the gamepad path with no intro or input. Noon,
muted, default adaptive scaling, DPR 1 at 1280 × 720. Both endpoints
of each window showed full scale. Sample after 1 s, then again after
2.000–2.015 s. Calls refer to the last completed frame even during idle.

| Bearing | Fountain | Frames first / return | Subscribers | Calls |
| ---: | --- | ---: | ---: | ---: |
| −5° | Visible | 120 / 120 | 1 | 36 |
| 72° | Visible | 121 / 120 | 1 | 65 |
| −60° | Outside | 0 / 0 | 0 | 32 |
| 160° | Outside | 0 / 0 | 0 | 83 |
| −5° | Disabled | 0 / 0 | 0 | 34 |
| 72° | Disabled | 0 / 0 | 0 | 63 |

Restoring the fountain at −5° yielded 120 frames and 36 calls again.
Use all four views for the flock trial. The two diagnostic overrides
isolate water at identical angles. These counts establish idle behavior
only. Desktop frame pacing, lifecycle checks and candidate costs remain
unmeasured here. No change to the shipped walk.

## Flock idle trial at 4ed3792

Append `--flock` to the baseline command to inject [the trial](flock.mjs)
only in the temporary build and write [candidate.json](candidate.json).
Same scene hash, browser, GPU, Xvfb, viewport and settings as the baseline.
AC at 10:13 CET, load averages 0.86 / 0.86 / 0.78. Pose replay matched.
The goal is motion across the theatre roof and sky with no extra work
after exit. Twelve instances share six triangles each and one clock
uniform. The vertex shader orbits each body and phases the wings by
instance ID. The largest centre radius is bounded by hypot(2.94, 3.3) m
and vertices extend less than 0.35 m, within the 5 m sphere. No shadows.

| Bearing | Fountain | Control frames | Trial frames | Trial subscribers | Calls control → trial |
| ---: | --- | --- | --- | ---: | --- |
| −5° | Visible | 120 / 120 | 114 / 103 | 2 | 36 → 37 |
| 72° | Visible | 121 / 120 | 120 / 121 | 1 | 65 → 65 |
| −60° | Outside | 0 / 0 | 120 / 120 | 1 | 32 → 33 |
| 160° | Outside | 0 / 0 | 0 / 0 | 0 | 83 → 83 |
| −5° | Disabled | 0 / 0 | 112 / 119 | 1 | 34 → 35 |
| 72° | Disabled | 0 / 0 | 0 / 0 | 0 | 63 → 63 |

All 13 windows passed the subscription and call checks. Restoring water
at −5° gave 120 frames in both builds. All four dry exits slept and both
wet exits kept water running. The sphere test can still run when only
empty space within the sphere intersects the view.

Keep isolated. The wet return lost 17 frames in one window. This single
sequential comparison cannot establish cost. Repeat that pose with
alternating controls before drawing a timing conclusion. Pixel coverage,
lifecycle, walking budgets and real desktop presentation remain open.

## Wet returns at e6988fb

Does the 17-frame loss recur with the fountain running? Repeat the
baseline command with `WET_PAIR` exported as 1, 2 and 3. Run both variants
for each pair, adding `--flock` second, first and second respectively.
Each process rebuilds and launches fresh Chrome. Same browser, renderer,
noon, viewport and adaptive settings as above. After one second settling,
record two seconds each at −5°, 72° and −5° in sequence. The shorter
route excludes the dry poses of the original trial.

Each wet JSON stores [rAF timestamp in ms, pixel ratio] per rendered frame.
Run `node wet.cjs` here to replay [the results](wet.txt) in launch order.
Columns give build, view, frames, mean FPS, trailing one-second floor,
interval p95 / p99 / max in ms, counts over 35 / 100 ms and frames by
ratio. Only intervals with both endpoints in the window count. These are
stationary Xvfb diagnostics. Desktop presentation, walking, CPU and GPU
time, uploads and memory remain unmeasured.

AC at all six launches, 10:15–10:17 CET. One-minute load at launch
was 0.74, 0.88, 2.98, 2.78, 3.33 and 3.49. Calls stayed at 36 versus
37 inside and 65 each outside at both endpoints. All windows had water.

| Pair | Entry frames C/F | Exit frames C/F | Return frames C/F | Return p95 ms C/F | Return ratio C/F |
| --- | --- | --- | --- | --- | --- |
| 1 | 119 / 76 | 120 / 103 | 117 / 101 | 16.7 / 33.3 | 1 / 0.843 |
| 2 | 108 / 119 | 110 / 107 | 121 / 118 | 16.8 / 16.8 | 1 / 1 |
| 3 | 90 / 114 | 118 / 121 | 117 / 120 | 16.8 / 16.8 | 1 / 1 |

Median return FPS was 58.49 control and 58.99 flock. The large loss
recurred once (−16 frames), then shrank to −3 and reversed to +3.
Only flock 1 dropped scale, down to 0.7225 during entry and exit.
Its entry missed 40 FPS and 33.3 ms p95. Control entries 2 and 3
also missed p95. No interval exceeded 100 ms. With slow frames even
outside the flock and changing resolution, attribution is inconclusive.
Keep the trial isolated and repeat at fixed scale for equal pixel cost.

## Fixed wet returns at 136395e

Repeat the wet pairs above with `--fixed` on all six launches. This
forces the existing tour scale branch in the instrumented copy only.
Run `node wet.cjs --fixed` here to verify all 2,134 samples at ratio 1
and replay [fixed.txt](fixed.txt) from the six fixed JSON files.
The adaptive replay still matches [wet.txt](wet.txt) byte for byte.
Same Chrome, UHD 620, Xvfb, poses and water checks. AC at each launch,
10:19–10:21 CET, one-minute loads 1.69, 1.61, 1.70, 2.04, 1.95, 1.97.

Medians of three two-second windows per variant, control / flock.
The last column gives fixed flock minus control frames in pair order.

| View | Adaptive p95 ms | Fixed p95 ms | Fixed FPS | Frame differences |
| --- | --- | --- | --- | --- |
| Entry | 33.4 / 33.3 | 16.8 / 16.8 | 59.50 / 59.51 | +1, 0, 0 |
| Exit | 16.8 / 33.3 | 16.7 / 16.8 | 59.50 / 59.00 | +4, −10, −2 |
| Return | 16.8 / 16.8 | 16.8 / 16.8 | 60.00 / 60.00 | 0, −3, 0 |

Fixed p95 ranged from 16.7 to 33.3 ms. No gap exceeded 35 ms.
Pair 2 flock exit had the lowest floor (48) and highest p95 (33.3 ms)
with only water subscribed and 65 calls in both builds. Inside, calls
remained 36 / 37. The large adaptive return loss did not recur at equal
resolution. Separate runs under varying load cannot identify its cause.
Keep the flock experimental. These stationary windows leave desktop
walking, CPU/GPU timing, memory, lifecycle and visual quality open.

## Frozen wings at 025e44e

Can the flock be seen against both sky and theatre without losing birds
behind the roof? Run the idle command above three times with these flags
in order. Use no WET_PAIR. Only temporary builds change.

1. `--fixed --capture` saves one dry control per pose.
2. `--fixed --capture --flock` freezes the clock at step × π/58 seconds,
   a quarter wing cycle per step. The orbit advances with the wings.
3. `--fixed --capture --flock --through` disables depth testing on the
   flock alone and requires byte-identical PNGs to step 2.

Same Chrome and UHD 620 under Xvfb as the idle baseline, noon, AC,
10:23–10:24 CET. One-minute load 1.31 at control and 1.59 at depth
replay. Intermediate launch load unavailable. The 1280 × 720 viewport
contains a **1201 × 650 canvas** at ratio 1. Calls rose from 34 to 35
at −5° with jets disabled and from 32 to 33 at −60°.

| View | Control | Quarter-cycle steps | Pixels changed by ≥16/255 | Connected regions |
| --- | --- | --- | --- | --- |
| Theatre | [Dry](theatre-control.png) | [0](theatre-0.png) [1](theatre-1.png) [2](theatre-2.png) [3](theatre-3.png) | 247, 247, 244, 262 | 11, 10, 10, 11 |
| Sky | [Dry](sky-control.png) | [0](sky-0.png) [1](sky-1.png) [2](sky-2.png) [3](sky-3.png) | 364, 370, 353, 395 | 11, 10, 11, 12 |

Run [pixels.py](pixels.py) here with NumPy and Pillow to reproduce
[pixels.txt](pixels.txt). Columns are view, step, inclusive bounding
box of all changes (left, top, right, bottom), changed pixels, peak
absolute RGB channel difference, pixels reaching the threshold in any
channel, eight-connected region count and sorted areas in pixels.

All eight depth replays matched. Neither view is pure sky. The flock
spans the roofline in both and the roof hides no sampled pixels.
Some silhouettes look like small triangles while others show two wings.
Adjacent birds can merge and a wing can split off at the threshold
(see the single pixel at sky step 2). Region counts cannot establish
individual visibility. Keep the trial isolated. These stills do not
measure motion quality, desktop pacing or lifecycle behavior.

## Flock lifecycle at c700989

Does one visible flock keep drawing when the walk stops? One adaptive
pair on UHD 620 under Xvfb at noon, 1280 × 720, dry −60° / 26° with
water enabled but out of view. Same Chrome and GPU as the baseline.
Control started at 10:27 CET on AC with one-minute load 1.98. Second
launch load and power unrecorded. No runtime changes.

Run the idle command above with `bash docs/performance/audits/2026-12-27-birds/lifecycle.sh`
in place of `node .../idle.cjs`, then repeat with `--flock`. The first
setup could not open a sibling tab and a new context timed out waiting
for document.hidden. The [launcher](lifecycle.sh) uses a dedicated
profile and CDP with noDefaults to avoid forced focus. Replay both
[control](lifecycle-control.json) and [trial](lifecycle-flock.json)
with `node lifecycle.cjs` here.

Use gamepad walk, internal pause and view handlers and a real second
tab. Count completed scene frames including overhead. Wait one second
after each transition, then sample for two seconds. Control had zero
frames, subscribers and clock advance throughout the settled windows.

| State | Flock frames | Flock subscribers | Last frame calls control / flock |
| --- | ---: | ---: | ---: |
| Entry | 121 | 1 | 32 / 33 |
| Pause | 0 | 0 | 32 / 32 |
| Continue | 121 | 1 | 32 / 33 |
| Hidden | 0 | 1 | 32 / 33 |
| Restored | 120 | 1 | 32 / 33 |
| Overhead | 0 | 0 | 126 / 126 |
| Back on foot | 121 | 1 | 32 / 33 |

Pause and overhead released the flock. While hidden, Chrome suspended
frames before the render-time visibility check could detach it. The
last call count is stale there. The clock stayed frozen in all three
inactive windows. Each return had one subscriber and resumed animation.
No evidence of duplicate subscriptions or background draws. Keep the
trial isolated. This checks settled behavior only, leaving motion
continuity, desktop pacing and walking costs open.

## Full orbit at c6d03af

Keep the formation for walking tests. Both dry views show brief crossings
without sustained merging. No vertex left the canvas. The closest sampled
edge was 149 px away in the theatre view and 179 px in the sky view.

Run `node orbit.mjs` here to reproduce [the log](orbit.txt).
The [offline replay](orbit.mjs) reads the trial mesh, mirrors its vertex
shader and projects one 3.696 s orbit from time zero onto the frozen
1201 × 650 canvas. Projected bounds agreed within two pixels per edge
with all eight UHD 620 stills. Count shared pixel centres between
individual triangle masks before depth testing. Half means at least
50% of the smaller mask, a diagnostic for near mergers. Count each
affected sample once and consecutive samples per pair separately.

| Dry view | Hz | Samples | Any overlap | Half | Longest run any / half |
| --- | ---: | ---: | ---: | ---: | ---: |
| Theatre −5° | 60 | 222 | 50 | 13 | 9 / 3 |
| Sky −60° | 60 | 222 | 50 | 13 | 8 / 3 |
| Theatre −5° | 240 | 888 | 207 | 48 | 35 / 9 |
| Sky −60° | 240 | 888 | 205 | 50 | 32 / 11 |

At 240 Hz the worst pairs shared 11 of 12 and 17 of 20 pixels
respectively. Half-mask runs lasted at most about 46 ms. Wing phase
does not repeat at the orbit boundary. No wraparound assumed.
This excludes viewport clipping at sampled times only. Roof occlusion,
antialiasing and perceived motion need rendered frames. No GPU device
available here, no new hardware timing or production change.

## Walking leg at 84a90c2

Run `node docs/performance/audits/2026-12-27-birds/walk-check.mjs`.
The [leg](walk.mjs) moves along +X from 70 to 86 at Z −18 in
10 s while turning from −130° to +90° at pitch 26°. Use eye height
1.65 m and elapsed seconds for both builds. The [check](walk-check.mjs)
samples both production collision predicates at 60 Hz along the centre
and parallel tracks 0.5 m either side. All 601 stations passed.

[Replay](walk.txt) at 1201 × 650 first intersects the flock sphere at
1.983 s, admits water at 3.800 s and drops the flock at 8.367 s. At
16:9 these times are 2.033, 3.867 and 8.317 s. Water remains active.
Compare 0–1.8, 2.2–3.7, 4–8 and 8.5–10 s separately and keep transition
frames in the full trace. The sphere enters before the birds do.

With orbit time equal to route time, half-second rays to in-frame body
centres find no nearer obstruction. At 5 s eight centres have the theatre
behind them and four have sky. Five birds switch backgrounds in both
aspects. This checks framing only. Live clock phase, wing pixels and
UHD 620 pacing remain unverified. No production change.

## Fixed walk at 712de1f

One control-first diagnostic on AC, 10:35–10:36 CET, one-minute load
1.25 → 1.81 → 2.20. Chrome 159.0.8154.112, ANGLE Mesa UHD 620 under
Xvfb, noon, 1280 × 720 DPR 1, canvas 1201 × 650. The [runner](walking.cjs)
drives the camera before visibility checks, after four seconds facing
away. Two consecutive legs per build, with GPU queries drained between
legs. First encounter follows scene warm-up. No input or flight.
All 2,364 frames used ratio 1 and returned GPU times.

| Pass | FPS / floor | Interval p95 / max ms | CPU mean ms | GPU mean / p95 ms |
| --- | --- | --- | ---: | --- |
| Control first | 56.21 / 44 | 33.3 / 83.3 | 1.31 | 7.42 / 11.66 |
| Flock first | 59.60 / 58 | 16.8 / 33.4 | 1.25 | 6.93 / 9.69 |
| Control warm | 60.00 / 60 | 16.7 / 16.8 | 0.99 | 7.07 / 11.16 |
| Flock warm | 59.80 / 59 | 16.7 / 33.3 | 0.97 | 7.66 / 11.84 |

Both warm legs cleared walking targets. No gap exceeded 100 ms.
Both gaps over 35 ms occurred on the first control after 8.5 s.
The flock subscribed at 1.983 s and left at 8.366 s on both passes.
Water started at 3.800 s in all four. Both interior windows added one
peak draw and 72 triangles each. Whole-leg peaks stayed at 69 calls
and 198,618 triangles. Warm mean GPU rose 0.59 ms, including increases
of 0.38 and 0.39 ms outside the flock windows. First-pass direction
reversed. This pair cannot isolate the cost of wing motion.

[Full timings and windows](walk-report.txt) retain transitions in all
whole-leg rows. Replay [control](walk-control.json) and [trial](walk-flock.json)
with [walk-report.cjs](walk-report.cjs). To collect again from the repo root
use a separate output copy to preserve this pair.

```sh
export PLAYWRIGHT_PACKAGE=$(npm root -g)/@playwright/cli/node_modules/playwright
d=docs/performance/audits/2026-12-27-birds
xvfb-run -a -s "-screen 0 1920x1080x24" node "$d/idle.cjs" --walk --fixed
xvfb-run -a -s "-screen 0 1920x1080x24" node "$d/idle.cjs" --walk --fixed --flock
node "$d/walk-report.cjs"
```

Trial only. See frozen wings and lifecycle above. No new captures,
upload measurements or desktop coverage. Adaptive walking remains open.

## Adaptive walk at caaf86b

One flock-first pair on AC, 10:40–10:41 CET, one-minute load
1.37 → 1.95 → 1.94. Same noon route, browser, UHD 620 under Xvfb and
viewport as the fixed pair. The runner now separates adaptive files.
All 2,369 frames returned GPU times and kept ratio 1 (1201 × 650).
This checks whether the controller lowered resolution on this route.
It never did, so recovery from lower resolution remains untested.

| Pass | FPS / floor | Interval p95 / max ms | CPU mean ms | GPU mean / p95 ms |
| --- | --- | --- | ---: | --- |
| Flock first | 57.51 / 45 | 16.8 / 50.1 | 1.25 | 7.50 / 11.70 |
| Control first | 59.70 / 59 | 16.8 / 33.3 | 1.09 | 7.62 / 11.87 |
| Flock warm | 59.50 / 57 | 16.8 / 33.4 | 0.99 | 6.60 / 8.89 |
| Control warm | 59.30 / 56 | 16.8 / 33.4 | 0.96 | 6.97 / 11.18 |

Both warm passes cleared targets in every window. The flock added one
draw and 72 triangles in each interior window. Warm GPU differences
were −0.71 ms before entry, −0.55 ms with birds alone, −0.14 ms with
water and −0.34 ms after exit. The whole-pass difference of −0.37 ms
reverses the fixed result. No reliable GPU saving or penalty.

The only gap above 35 ms preceded flock entry. After unsubscribe at
8.366 s, the first flock run fell to 49.89 FPS over 8.5–10 s against
60.00 control (p95 33.4 vs 16.8 ms, mean GPU 7.66 vs 7.64 ms).
Warm returns reached 60.00 and 60.01 FPS. Repeat before attributing
that slowdown to the trial. Keep production unchanged. No new desktop,
upload or capture evidence.

[Window timings and ratio counts](walk-adaptive-report.txt) from
[flock](walk-adaptive-flock.json) and [control](walk-adaptive-control.json).
Replay with `node "$d/walk-report.cjs" --adaptive` using the directory
above. For another pair use the fixed commands without `--fixed`,
flock first, in a separate output copy.

## Adaptive repeats at 8398889

Two more alternating pairs on AC at 10:43–10:45 CET. One-minute load
2.03 → 2.26 → 1.84 → 1.79 → 1.73. Same noon walk and Chrome 159
on UHD 620 under Xvfb as pair 1. All 7,093 frames across three pairs
had GPU samples and kept ratio 1. Each cell shows control / flock.
Exit covers 8.5–10 s, after the flock stopped at 8.366 s with water active.

| Pair and order | First exit FPS | Warm exit FPS | Warm leg FPS | Warm leg mean GPU ms |
| --- | --- | --- | --- | --- |
| [1 flock first](walk-adaptive-report.txt) | 60.00 / 49.89 | 60.01 / 60.00 | 59.30 / 59.50 | 6.97 / 6.60 |
| [2 control first](pair-2/walk-adaptive-report.txt) | 57.98 / 60.00 | 60.00 / 57.98 | 58.90 / 59.10 | 6.86 / 7.00 |
| [3 flock first](pair-3/walk-adaptive-report.txt) | 59.33 / 59.33 | 59.33 / 57.98 | 58.31 / 59.50 | 7.08 / 7.02 |

First exit deltas ranged from −10.11 to +2.02 FPS, median zero.
The large loss did not recur even with the same order. Warm exits
were slower in both repeats by three and two frames. Median paired
loss was 1.35 FPS, larger than the 0.68 FPS control range. Warm exit
p95 stayed at or below 16.8 ms and GPU deltas changed sign.
Keep this small deficit open. The traces cannot establish its cause.

All six warm legs met timing targets. Minimum floor was 48 FPS,
p95 interval 16.8 ms, maximum mean CPU 1.03 ms, maximum GPU mean
7.08 ms and p95 11.18 ms. Only pair 3 control had warm gaps above
35 ms (five, maximum 66.6 ms). Median paired warm GPU delta was
−0.06 ms (−0.37 to +0.14). No consistent whole-leg GPU gain.

**4.1 decision** Keep the flock off in production and out of the
combined trial. The warm exit deficit, occasional merged silhouettes
and unresolved desktop budget make acceptance premature. No new
captures or upload data. Native desktop, other lights and adaptive
recovery remain unverified.

Raw traces for pair [2](pair-2/) and [3](pair-3/) are separate.
Copy [walk-report.cjs](walk-report.cjs) beside each pair in a scratch
directory and run `node walk-report.cjs --adaptive` to replay.
