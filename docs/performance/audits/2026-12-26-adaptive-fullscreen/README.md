# Adaptive fullscreen on UHD 620

[Issue 2](https://github.com/apavliukov/subotica-3d-explorer/issues/2), step 1.3.
Does the adaptive buffer match the recorded scale throughout a fullscreen
walk? Same build 58f6d6e twice, control first. The [manifest](manifest.json)
confirms identical bundles and scene, AC throughout and one-minute load
rising from 2.30 to 4.16. No rendering change.

Ubuntu 26.04, i7-8550U, Chrome 159, ANGLE Mesa Intel UHD 620 OpenGL ES 3.2,
Xvfb with dwm, DPR 1, 16.7 ms. Classic-v1 at noon, golden hour and dusk.
GTAO off, lens except at noon. Four seconds to settle per light followed by
first and warm passes of about 50.4 seconds each. No interruptions.

```sh
XVFB_SESSION=1 xvfb-run -a -s "-screen 0 1920x1080x24" sh -c 'build/bench/wm/usr/bin/dwm.default & wm=$!; trap "kill $wm" EXIT; sleep 1; kill -0 $wm && make benchmark BASE=HEAD MODES=adaptive SCREENS=full'
```

All twelve viewports filled 1920 × 1080. For each frame we checked that
the scale rounded to three decimals and both floored buffer dimensions
admit a common ratio. All 10,899 [control](full-adaptive-1-control.json.gz)
and 10,076 [candidate](full-adaptive-1-candidate.json.gz) frames passed.
Four first-pass noon control frames recorded 0.614 at 1179 × 663.
Every other frame used the minimum 0.550 at 1056 × 594, including every
warm frame. Offline replay reproduced both the [section report](report.md)
and [metrics](report.json.gz) byte for byte.

| Warm route | FPS control → candidate | Candidate worst second | Candidate p95 ms | Candidate gaps >100 ms |
| --- | --- | --- | --- | --- |
| Noon | 38.8 → 36.5 | 28 | 33.4 | 0 |
| Golden | 33.1 → 31.9 | 9 | 50.0 | 4 |
| Dusk | 34.7 → 26.9 | 13 | 50.1 | 2 |

Keep the sizing checks. All 18 warm candidate rows missed budget despite
the minimum scale. Candidate whole-route GPU p95 stayed below 18 ms and
mean callback time below 3 ms. The cause of the long intervals remains
open. Identical bundles raised 22 watches across 36 rows. One pair cannot
establish a regression. Check desktop pacing with a blank canvas next.
This diagnostic excludes visual comparisons, cold startup, memory, uploads,
idle, interaction and thermal checks.
