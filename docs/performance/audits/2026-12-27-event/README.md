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
