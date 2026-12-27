# Stage 2 results on Intel UHD 620

[Issue 3](https://github.com/apavliukov/subotica-3d-explorer/issues/3).
Keep the current renderer and freeze default detail. No experiment qualified
for adoption. Combined savings are zero by construction (GPU time credited,
draws and triangles). `git diff --exit-code 444d4dd 08b3ca6 -- site` confirms
unchanged application sources. There was no combined candidate to time.

## Individual experiments

Positive numbers mean savings. Subtract candidate from control using the
displayed whole-route means and peaks in each linked report. Each pair
covers classic-v1 at golden hour, fixed scale 1, 1280 × 720 window under
Xvfb on UHD 620. Different loads, stalls and overlapping work make these
single observations unsuitable for addition or prediction.

| Trial | First GPU ms saved | Warm GPU ms saved | Peak draws saved | Peak triangles saved | Decision |
| --- | ---: | ---: | ---: | ---: | --- |
| [Lens off](../2026-12-26-golden/report.md) | 1.66 | 2.22 | 18 | 18 | Diagnostic only, different AA and timers |
| [Three bloom levels](../2026-12-26-bloom/report.md) | -0.11 | 0.01 | 4 | 4 | Narrower halo |
| [Merged vignette](../2026-12-27-vignette/report.md) | 0.46 | 0.43 | 1 | 1 | Desktop pair incomplete |
| [Hidden posts](../2026-12-27-posts/report.md) | 0.31 | 0.94 | 1 | 62,370 | Diagnostic removal |
| [Segmented posts](../2026-12-27-segments/report.md) | 0.65 | 0.04 | -25 | 28,440 | Warm CPU rose 0.43 ms |
| [Distant posts](../2026-12-27-post-lod/report.md) | -0.59 | 0.69 | -1 | 32,454 | Stale shadows |
| [Trunks only](../2026-12-27-crowns/report.md) | 0.47 | 0.23 | 0 | 37,632 | Diagnostic removal |
| [Crown LOD](../2026-12-27-crown-lod/report.md) | 0.39 | 0.51 | 0 | 18,816 | Stale shadows |
| [Separate frontages](../2026-12-27-frontages/report.md) | 0.17 | -0.57 | -13 | 240 | Warm GPU cost rose |

[Building occlusion](../2026-12-27-occlusion/README.md) was deferred.
Savings are unknown. The [desktop vignette retry](../2026-12-27-vignette/desktop/README.md)
recorded 31.81 warm FPS and seven stalls before losing the control to input.

## Desktop budget

Count each side of the [quiet fixed pair](../2026-12-26-desktop-fixed/README.md)
independently across all three lights. Filter the [measurements](../2026-12-26-desktop-fixed/report.json.gz)
to warm rows and compare both entries in each values array against the
[budget](../../README.md#budget-agreed-on-26-december-2026) before rounding.
The six route totals include the same frames as the 30 leg observations.

| Metric | Route range | Route misses / 6 | Leg misses / 30 |
| --- | ---: | ---: | ---: |
| Mean FPS ≥ 40 | 37.58–40.97 | 4 | 21 |
| Worst second ≥ 30 | 14–34 | 2 | 3 |
| Interval p95 ≤ 33.3 ms | 33.4–33.4 | 6 | 30 |
| GPU mean ≤ 20 ms | 9.73–12.32 | 0 | 0 |
| GPU p95 ≤ 25 ms | 14.16–17.15 | 0 | 0 |
| CPU mean ≤ 5 ms | 2.25–2.90 | 0 | 0 |
| Intervals over 100 ms = 0 | 0–1 | 2 | 2 |

Both noon runs failed the floor and stall checks. Golden hour missed mean
FPS twice and dusk once. Callback intervals alone cannot establish when
frames reached the display.

## Remaining acceptance work

- The [adaptive desktop pairs](../2026-12-26-desktop-adaptive/README.md)
  overlapped input. Require quiet fixed and adaptive desktop coverage at
  window and native fullscreen sizes across all lights, with at least three
  alternating pairs for any substantial candidate. Check each leg and scale.
- Repeat the [ten-minute loop](../2026-12-26-thermal/README.md) on the desktop
  and obtain quiet [Firefox timing](../2026-12-26-firefox/README.md).
  [Lifecycle](../2026-12-26-lifecycle/README.md) and zero idle draws under
  Xvfb leave desktop pause, hide, resume and idle verification open.
- Before adopting a change, verify first encounters, cold startup, memory
  and uploads, navigation, map, flight and visual continuity. No new hardware
  run was made for this offline review.
