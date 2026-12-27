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
