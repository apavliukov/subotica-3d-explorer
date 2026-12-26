# Walk performance checkpoint

Work on `perf/automated-walk` for [issue 2](https://github.com/apavliukov/subotica-3d-explorer/issues/2).
Follow [the plan](PLAN.md) and [acceptance protocol](README.md). Keep the
unrelated local sound brief out of commits. No merge or deployment.

## Stage 1 in progress

- Classic and detail paths have collision tests. The input walk targets
  waypoints and records missed legs before the remaining interaction checks.
- The paired runner builds isolated production snapshots, overlays the same
  profiler and generated scene, then records first and warm passes separately.
- Run `python3 -m unittest discover -s scripts/performance` for report checks.
- Check the latest manifest in `build/bench/` and the benchmark lock before
  resuming. Preserve partial results. Never run simultaneous GPU measurements.
- Pending evidence: desktop fixed and adaptive comparison, UHD 620 input smoke,
  validation of fullscreen, Xvfb, blank canvas, Firefox, thermal loop and
  repeated pairs. Capture screenshots and check pause, visibility and idle.
  Archive each decision in the performance index. Do not start fence work
  or detail additions until the comparison workflow is verified.

The [Xvfb pair](audits/2026-12-26-xvfb/README.md) completed both modes.
All 72 comparisons replayed exactly. Identical bundles showed high variance.
The [desktop attempt](audits/2026-12-26-desktop-interrupted/README.md)
stopped on input. Reserve desktop runs for a quiet period.

## Offline report verification

On 2026-12-26 all five [report tests](../../scripts/performance/test_benchmark.py)
passed. Three synthetic pairs added 2 ms of CPU time per frame on the warm
golden New Fountain to Blue Fountain leg. With a constant 2 ms control,
the CLI exited 1 and flagged only that leg and its route total. With controls
of 1, 2 and 4 ms the same loss raised a watch and exited 0. Both reports
contained 36 rows. Temporary fixtures provide no hardware evidence.

The [Xvfb input smoke](audits/2026-12-26-input/README.md) verified
south-v2 on SwiftShader. A 60 s timeout at 1280 × 720 still allowed
all interaction checks to run. At 480 × 400 with a 600 s limit all four
legs passed. Neither run drew during the two idle seconds.

The [blank control](audits/2026-12-26-blank/README.md) passed independent
timestamp checks. Run `make benchmark-blank` separately on UHD 620 under
desktop and Xvfb. SwiftShader alone averaged 34.74 FPS without the scene.

## Next session

Verify pause and hidden-tab behavior in the input harness, including
resume and idle draws. Archive evidence and mark missing hardware coverage.
Follow `build/bench/handoff.md`.
