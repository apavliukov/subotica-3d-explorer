# Stage 4.8 cyclist controls at 5629665

[Issue 3](https://github.com/apavliukov/subotica-3d-explorer/issues/3).
Can one rider pass close to the viewer and behind a lamp without a
jump at the loop seam or incorrect depth ordering? Synthetic fixture
only. Run `node docs/performance/audits/2026-12-27-cyclist/check.mjs`
with Node 24 and site dependencies. See the [path](path.mjs),
[checks](check.mjs) and [output with scene hash](check.txt).

The centre circles (68, −18) at radius 5 m in 12 active seconds,
starting westbound at (68, −13). Speed is 2.618 m/s. All 720 steps
at 60 Hz including the wrap match speed divided by 60 within 1 µm.
The start and end poses match. At every step a 5 × 3 grid on a
2 × 0.8 m tangent footprint cleared walk and furniture checks and
stayed off roads. This samples clearance and assumes a fixed viewer.

Both eyes use walk height and aim at the pass centre at y = 0.9 m.
At 1201 × 650 and 1920 × 1080 all eight corners up to 1.8 m high
fit at 121 samples over each two-second window. Water is out of view.

- From (68, −10) the closest horizontal centre distance is 3 m at
  12 s. All 20 rays cleared the visible world across the seam.
- From (89, −21.5) the rider passes behind the lamp at (82, −22)
  at 6 s. At offsets −1, −0.25, 0, +0.25 and +1 s the lamp blocks
  0, 3, 4, 4 and 0 of four rays. Only the rear hub clears at −0.25 s.
  Probe hubs at ±0.55 m along the tangent and 0.34 m high, torso
  and head at 1.2 and 1.65 m above the centre.

Retain both controls for a paired trial. Rays test geometry only.
No rider rendered, UHD 620 measurement or production change yet.
Check depth, cadence, wheel contact and frame gaps in the browser.

## Fixed passes at a6dec94

Keep the cyclist disabled. One [control](control.json) then one
[rider](rider.json) on AC, i7-8550U, UHD 620 Mesa ANGLE, Chrome
159.0.8154.112, Xvfb 1920 × 1080, viewport 1280 × 720, noon,
fixed DPR 1, buffer 1201 × 650. One-minute load 2.92 → 3.67 → 5.74.
Both variants force continuous drawing for two active seconds per
stationary view, then stop. Repeat after one second. This compares
submission under motion and excludes the normal sleeping idle baseline.
Run under the benchmark lock, appending `--rider` for the second build.

```sh
PLAYWRIGHT_PACKAGE=$(npm root -g)/@playwright/cli/node_modules/playwright \
  xvfb-run -a -s "-screen 0 1920x1080x24" node docs/performance/audits/2026-12-27-birds/idle.cjs --cyclist --capture --fixed
```

[Probe](probe.cjs) rows store RAF ms, active phase in seconds, calls
and triangles. Centre is the interval crossing 12 or 6 active seconds.
Tail columns use nearest ranks in ms. Counts use strict thresholds.

| Pass | Mean FPS | Floor | p95 | p99 / max | >35 / >100 | Centre ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Close control entry | 30.98 | 25 | 50.1 | 83.3 | 11 / 0 | 33.4 |
| Close control return | 24.39 | 18 | 100 | 133.3 | 16 / 2 | 50 |
| Close rider entry | 43.64 | 43 | 33.4 | 50.1 | 2 / 0 | 33.4 |
| Close rider return | 47.71 | 47 | 33.4 | 33.4 | 0 / 0 | 16.7 |
| Lamp control entry | 38.68 | 35 | 33.4 | 50 | 2 / 0 | 33.4 |
| Lamp control return | 29.76 | 28 | 50.1 | 133.4 | 9 / 1 | 33.3 |
| Lamp rider entry | 44.50 | 43 | 33.4 | 50.1 | 2 / 0 | 16.6 |
| Lamp rider return | 37.69 | 34 | 33.4 | 50 | 2 / 0 | 16.7 |

The [merged silhouette](trial.mjs) adds one call and 1,164 triangles
to control peaks of 52 / 179,844 close and 84 / 228,547 at the lamp.
No rider interval hit the clock clamp. The seam stayed within the
observed cadence. Both returns missed 33.3 ms p95 and the lamp missed
40 FPS. Three control stalls and changing load preclude a speedup claim.

Separate PNGs in build/bench use control or rider, close or lamp and
offset −0.25, 0 or 0.25. Both tyre bottoms sit at y = 0, matching
[six ground rays](check.txt) within 1 µm. The close image shows both
tyres without a contact shadow. At the lamp, 64, 4 and 10 pixels
respectively differed by at least 16 in grayscale absolute RGB
difference (Pillow ImageChops.difference then L). The post hides
most of the silhouette, with residual edge differences even when
all four rays hit. No evidence of a full silhouette drawing through.

Synthetic rigid coasting only, without wheel spin or pedalling.
No GPU or CPU timers, upload measurement, walking, adaptive desktop,
lifecycle or fullscreen acceptance. No production change.
