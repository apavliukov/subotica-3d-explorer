# Stage 4.9 local event controls at 1deed28

[Issue 3](https://github.com/apavliukov/subotica-3d-explorer/issues/3).
A brief fall of leaves could add motion to the south garden without
continuous idle work. This synthetic event has no production trigger.
Run `node docs/performance/audits/2026-12-27-event/check.mjs` from the
root with Node 24 and site dependencies. See [trajectory](leaves.mjs),
[offline checks](check.mjs) and [snapshot and results](check.txt).

Eight leaves start 50 ms apart, each falling for 1.5 s with a short
scale ramp at both ends. Use one instanced batch of diamonds within
8 cm of each center, excluded from shadow casting. At 1.85 s clear
the last image and release the animation subscription. Do not loop.

The eye (45, 1.65, 38) passes both collision checks. Aim at
(43, 1.5, 41.8) or turn toward (55, 2.6, 46). Neither direction
activates water at 1201 × 650 or 1920 × 1080. At 60 Hz all 712
positive-scale centers clear the frustum planes inside by at least
1.26 m and outside on exit by at least 1.19 m. Center rays every
tenth frame encountered no visible world mesh. This samples occlusion
only and cannot verify actual pixels.

For a fixed noon UHD 620 diagnostic compare production and trial at
the same stationary eye. Check two settled seconds before and after
each trigger without turning (zero extra draws and subscribers).
Separate first use and warm replay. All eight leaves move together
from 0.35 to 1.50 s. Report [0.4, 1.4) s for matched peak population
and scan complete rolling one-second windows for the worst frame
interval p95, breaking ties by maximum gap. Include trigger latency,
whole-event stalls and CPU/GPU costs separately. A sleeping control
has no FPS sample. Check early turn-away separately from natural end.
No hardware timing, raster or idle result yet. Keep disabled.

## Fixed event at 62634bf

Keep disabled. The warm replay cleared the timing targets, but the first
visible leaf coincided with an 83.3 ms callback followed by a 133.3 ms
interval. One pair cannot isolate compilation or establish repeatability.

[Control](control.json) then [leaves](leaves.json), AC i7-8550U,
UHD 620 Mesa ANGLE, Chrome 159.0.8154.112 under Xvfb 1920 × 1080,
1280 × 720 viewport, fixed DPR 1, 1201 × 650 buffer, noon.
One-minute load 2.07 → 1.67 → 2.26. Run from root under the benchmark
lock, adding `--leaves` on the second invocation.

```sh
PLAYWRIGHT_PACKAGE=$(npm root -g)/@playwright/cli/node_modules/playwright \
  xvfb-run -a -s "-screen 0 1920x1080x24" node docs/performance/audits/2026-12-27-birds/idle.cjs --event --capture --fixed
python3 docs/performance/audits/2026-12-27-event/report.py
```

[Replay](report.py) assigns intervals to their ending frames through
the clearing draw. Peak uses animation time. Worst uses trailing wall
seconds ending at renders. Times in ms, CPU and GPU show mean / p95.
CPU covers render entry through submission including timer overhead.

| Visit | FPS | p95 | p99 / max | >35 / >100 | CPU | GPU |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First | 42.63 | 33.4 | 133.3 / 133.3 | 1 / 1 | 3.13 / 4 | 8.09 / 9.98 |
| First peak | 45 | 33.4 | 33.4 / 33.4 | 0 / 0 | 1.95 / 3.1 | 8.31 / 9.98 |
| First worst ending 1016.6 | 40.33 | 33.4 | 133.3 / 133.3 | 1 / 1 | 4.25 / 4 | 8.29 / 12.44 |
| Warm | 59.46 | 16.8 | 16.8 / 33.3 | 0 / 0 | 1.38 / 1.9 | 7.44 / 8.34 |
| Warm peak | 60.01 | 16.7 | 16.8 / 16.8 | 0 / 0 | 1.38 / 1.8 | 7.57 / 8.50 |
| Warm worst ending 1716.7 | 59 | 16.8 | 33.3 / 33.3 | 0 / 0 | 1.43 / 1.9 | 7.46 / 8.34 |
| Early exit | 54.29 | 33.4 | 33.4 / 33.4 | 0 / 0 | 1.58 / 2.6 | 8.19 / 10.58 |

First and warm floors were 41 and 59. Trigger to first callback took
1.6 and 0.5 ms (zero scale). The 100 ms clock clamp stretched the
first run to 1900 ms versus 1850 warm. Both released the subscription
at clear, with two subsequent draws before settling. The [probe](probe.cjs)
explicitly cancels on turning away at 700 ms, with one subsequent draw.
All twelve settled two-second holds had zero draws and zero subscribers
at both endpoints. Control drew only on the turn, so no control FPS.

The [batch](trial.mjs) raised 54 calls and 142,471 triangles to 55 and
142,487. At 0.9 s the separate build/bench/event-{control,leaves}.png
captures differed by at least 16/255 at 1,015 pixels (Pillow absolute RGB
difference converted to L). No upload measurement, automatic culling,
wet view, lifecycle, walking, adaptive or desktop acceptance coverage.
