# Adaptive desktop window during normal use

[Issue 2](https://github.com/apavliukov/subotica-3d-explorer/issues/2), step 1.4.
Two serial invocations of `make benchmark MODES=adaptive` ran on AC with
Chrome 159, XWayland, ANGLE Mesa Intel UHD 620 OpenGL ES 3.2, DPR 1,
1280 × 720 window and 1201 × 650 viewport. Classic-v1, all three lights,
first and warm passes. Both completed with desktop input.

| Pair | UTC | Mutter idle before → after (s) | One-minute load | Frames | Watch rows |
| --- | --- | --- | --- | ---: | ---: |
| [First](interrupted/report.md) | 18:35:41–18:46:39 | 977.209 → 188.409 | 2.36 → 3.73 → 3.34 | 28,485 | 19 |
| [Repeat](repeat/report.md) | 18:46:51–18:57:56 | 200.766 → 70.299 | 2.90 → 10.00 → 5.16 | 26,069 | 29 |

Each directory includes the manifest, raw recordings and JSON report.
Offline replay reproduced both reports in both formats byte for byte.
Across 54,554 frames, both dimensions agreed with viewport times scale
allowing for three-decimal scale rounding and integer pixel flooring.
Independent checks matched both sides of all 72 rows for frame count,
FPS, worst trailing second, p95, gaps over 35 and 100 ms, mean scale
and mean pixel count.

| Warm routes | FPS range | p95 ms | Gaps over 100 ms | Range of mean scale |
| --- | ---: | ---: | ---: | ---: |
| [Quiet fixed](../2026-12-26-desktop-fixed/README.md) | 37.58–40.97 | 33.4 | 2 | 1 |
| Adaptive first pair | 45.47–48.41 | 33.4 | 1 | 0.670–0.850 |
| Adaptive repeat | 28.98–47.90 | 33.4–50.1 | 3 | 0.550–0.943 |

All 18 warm candidate rows missed budget in each pair. Repeat dusk
control held 660 × 357 throughout the warm walk and averaged 28.98 FPS.
Dusk candidate averaged 47.90 FPS at mean scale 0.801. Desktop input
and changing load prevent isolating the effect of adaptive resolution
or explaining individual stalls. Keep as diagnostics. A quiet pair
remains pending. No rendering edits, visual acceptance, cold startup,
memory, interaction, idle draw or thermal checks in this measurement.
