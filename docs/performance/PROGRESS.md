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
- Pending evidence: desktop fixed and adaptive comparison, input smoke,
  validation of fullscreen, Xvfb, blank canvas, Firefox, thermal loop and
  repeated pairs. Capture screenshots and check pause, visibility and idle.
  Archive each decision in the performance index. Do not start fence work
  or detail additions until the comparison workflow is verified.

The [Xvfb pair](audits/2026-12-26-xvfb/README.md) completed both modes.
All 72 comparisons replayed exactly. Identical bundles showed high variance.
The [desktop attempt](audits/2026-12-26-desktop-interrupted/README.md)
stopped on input. Reserve desktop runs for a quiet period.

## Next session

Verify the regression exit path end to end with an offline test of the
report command. Replay three synthetic pairs with a consistent loss in
one section and check the section, deltas and nonzero exit. Check a noisy
control case exits successfully. Keep synthetic results out of hardware
evidence. Update this checkpoint and follow `build/bench/handoff.md`.
