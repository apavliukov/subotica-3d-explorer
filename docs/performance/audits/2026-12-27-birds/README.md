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
