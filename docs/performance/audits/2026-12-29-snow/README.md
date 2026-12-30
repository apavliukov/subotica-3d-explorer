# Winter snow · 29 December 2026

Winter opens with settled snow. The owner chose snow along the City Hall
eaves so the ridge pattern stays legible. The snowflake button and J switch
falling snow on and off during the walk. It starts off. Autumn has neither.
The shared season state calls `snow.setWinter(enabled)` on entry and each switch.

[Before](park-noon-0.webp) · [After](park-noon-1.webp) · [Roof](roof-noon-1.webp) ·
[Square](square-noon-1.webp) · [Overhead](top-noon-1.webp) · [Night](park-night-1.webp) ·
[Flakes at sunset](park-golden-flakes.webp) · [Touch control](mobile.webp)

## Cost hypothesis and results

Using surface normals before lighting should keep scene draw counts unchanged.
A 1024² RGBA cover map and a repeating 256² grain texture cost about 4.3 MiB
after initialization, excluding driver overhead. Scene setup builds two temporary
1024² targets with depth, then combines them and releases both. This adds three
one-time render passes and shader compilation. See the switch check below for startup observations.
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

## Live season switch · 30 December 2026

Merged release/1.3 at 68d4464. A winter → autumn → winter round trip
clears flakes and hides the button in autumn. On return, snow lies on the
ground and the button is available again with snowfall off. Touch checks
on the development laptop included the [Bíró lawn in autumn](lawn-autumn.webp)
and [winter](lawn-winter.webp), the Blue Fountain sign, and
[stars with snowfall](night-flakes.webp). The 4096 px shadow map refreshed
once per switch at noon. The stars kept drawing at night while the 2,600
flakes drew only when enabled.

### Switch timing

One muted headless Chrome on Intel UHD 620, 1280 × 800, Vite, fixed NPCs
and mixed clouds. Start walking at golden hour in each season. Press G six
times, T once to reach dusk, then G four times. Record the largest animation
callback gap from the frame before the key through at least 1.5 seconds
and eight intervals, including the fade. Count WebGL program creations in
the same window. These are browser intervals, not GPU durations.

[Intervals, synchronous switch time and program counts](switch.json).
The first three runs used the same season integration on 68d4464. The
last check also includes the lazy library models from 74c6e9e. Each row
contains one first switch per light and eight repeats across the two lights.

| Variant | Start | First G, golden (ms) | First G, dusk (ms) | Repeat range (ms) |
| --- | --- | ---: | ---: | ---: |
| Separate programs (base) | Winter | 1467 | 1017 | 50–183 |
| Separate programs (base) | Autumn | 383 | 817 | 67–300 |
| Shared program, map on demand (shared) | Winter | 383 | 217 | 50–167 |
| Shared program, map on demand (shared) | Autumn | 1217 | 217 | 133–450 |
| Shared program, map at startup (baked) | Winter | 400 | 133 | 33–433 |
| Shared program, map at startup (baked) | Autumn | 150 | 33 | 50–134 |
| Release integration (finalrun) | Winter | 183 | 150 | 33–100 |
| Release integration (finalrun) | Autumn | 33 | 33 | 33–83 |

The original first departure from winter created 17 programs at golden
hour and 13 at dusk. With one snow-enabled uniform per shared shader the
same presses created six and two in the first retest. The first autumn
departure still spent 983 ms in the key handler with the map built on demand.
Building it once with the scene removed that work from the key press.
The first light change (T) still had a 1,233 ms gap in the last winter run.

Machine load and shader caches varied, especially in the earlier runs.
Time from navigation to observing the drawn canvas ranged from 3.6 to
16.4 seconds. The last run took 5.74 seconds in winter and 3.61 seconds
in autumn. These are development-server observations, not release budgets.

### Startup cross-check on 5002a84

In a single muted Intel Chrome process, open fresh pages in the order
old, new, new, old for each season. Use the same Vite server and substitute
only the original snow module from 1b9f9dc for old. As above, measure
navigation to observing the drawn canvas and then the largest gap on the
first G after starting the walk. Each pair below is startup / gap in ms.

| Start | Old | New | New | Old |
| --- | ---: | ---: | ---: | ---: |
| Winter | 6767 / 1050 | 3643 / 100 | 2849 / 83 | 3024 / 233 |
| Autumn | 3353 / 217 | 3109 / 50 | 3128 / 67 | 2534 / 233 |

Every first switch improved in this sample. Startup ranges overlap and
the first page also warms the browser cache. Two pages per case cannot
establish a startup regression or improvement. Check startup on both
release devices, especially the extra map allocation on autumn links.
