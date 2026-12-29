# Winter snow · 29 December 2026

Winter opens with settled snow. The owner chose snow along the City Hall
eaves so the ridge pattern stays legible. The snowflake button and J switch
falling snow on and off during the walk. It starts off. Autumn has neither.
The season switch can call `snow.setWinter(enabled)` before its redraw.

[Before](park-noon-0.webp) · [After](park-noon-1.webp) · [Roof](roof-noon-1.webp) ·
[Square](square-noon-1.webp) · [Overhead](top-noon-1.webp) · [Night](park-night-1.webp) ·
[Flakes at sunset](park-golden-flakes.webp) · [Touch control](mobile.webp)

## Cost hypothesis and results

Using surface normals before lighting should keep scene draw counts unchanged.
A 1024² RGBA cover map and a repeating 256² grain texture cost about 4.3 MiB
after initialization, excluding driver overhead. First enable builds two temporary
1024² targets with depth, then combines them and releases both. This adds three
one-time render passes and shader compilation. Startup latency was not timed.
The flakes allocate a single 2,600-point batch on first use.

Prototype on 5403621, Chrome on Mesa Intel UHD 620, muted, headless, Vite,
1280 × 720 DPR 1, noon. Camera at (-34, 1.65, -52) looking at (-14, 9, -20).
Fixed resolution, forced redraw at rest. Modes 0 (dry), 1 (cover) and 2
(cover plus flakes) ran in order 012 210 102, 20 warmup frames per block,
then 100 samples each. GPU timer queries wrap the draw. No disjoint samples.
[Raw intervals and queries in ms](hall-stats.json).

| Mode | Mean frame interval (ms) | Interval p10–p90 | Mean GPU (ms) | GPU p10–p90 |
| --- | ---: | ---: | ---: | ---: |
| Dry | 21.22 | 16.6–33.4 | 12.45 | 11.15–13.38 |
| Settled | 23.28 | 16.6–33.4 | 13.74 | 12.85–15.05 |
| Falling | 23.33 | 16.6–33.4 | 13.78 | 12.84–16.18 |

Matched stills used 143 draws and 394,213 triangles both dry and covered.
Flakes added one draw and zero triangles. All four mosaic choices used
157 draws and 405,256 triangles in the roof view. Other animation can
vary counts slightly. A [shorter run with the shared clock advancing](moving-stats.json)
gave 11.63, 11.90 and 12.07 ms mean GPU time. The size of the slowdown
varies. The incremental cost of flakes is within the spread, but they keep
drawing even when the visitor stands still.

## Checks and risk

Reviewed paired noon, golden and night views of City Hall, park, square and
rooftops. Checked the map edge, bench seats, exposed mosaic and cleared road.
Verified J, button state, map round trip, disabled autumn and ignored prototype
parameters in Chrome on Intel. Touch emulation at 390 × 844 placed a 44 px
button 6 px below speed. Unit tests check cover reuse and releasing the
animation clock on pause, map and disable. No hardware power measurement.

Iris Xe and Samsung untested. Check first winter load, shader cost, switching
and continuous snowfall on both at release. Check the touch layout on Samsung.
No UHD 620 optimization or device runs requested.

All six information signs share a snowless material so the tilted brass
faces remain readable. Checked the [Blue Fountain sign](sign.png) in Chrome
on Intel at noon. The sign and post stay clear while snow remains on the
basin rim. The change adds no meshes or render passes.
