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

## Next session

1. Inspect `build/bench/20261226T160146Z/report.md` and
   `build/bench/diagnostic.log`. The transient user service
   `subotica-bench-diagnostic` runs the default pair under Xvfb with
   BASE=a076c26. Both JS bundle sets match. Wait if still active.
   Verify per-leg comparisons, archive the result or fix the failure.
   The [desktop attempt](audits/2026-12-26-desktop-interrupted/README.md)
   stopped on input. Prefer the quiet overnight period for desktop tests.
2. Replace this section with one next action, the evidence path and any
   blockers. Keep the checkpoint short. Store large data in the audit archive.
   The local scheduler ID for pausing is in `build/bench/schedule-id`.
