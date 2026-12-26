# Fullscreen sizing on UHD 620

[Issue 2](https://github.com/apavliukov/subotica-3d-explorer/issues/2), step 1.3.
Does the fullscreen walk fill the requested display? Both pairs used
b502573 with the same added viewport field on both sides. The launcher
changed between pairs. No scene or rendering change.

Ubuntu 26.04, i7-8550U, AC, Chrome 159, ANGLE Mesa Intel UHD Graphics 620
OpenGL ES 3.2, Xvfb 1920 × 1080, 16.7 ms, DPR 1. Ubuntu dwm 6.8-1
extracted locally without system installation. From the repository root:

```sh
XVFB_SESSION=1 xvfb-run -a -s "-screen 0 1920x1080x24" sh -c 'build/bench/wm/usr/bin/dwm.default & wm=$!; trap "kill $wm" EXIT; sleep 1; kill -0 $wm && make benchmark BASE=HEAD MODES=fixed SCREENS=full'
```

Classic-v1, control then candidate, fixed scale. Each recording ran noon,
golden and dusk with four seconds to settle per light, then first and warm
passes of about 50.4 seconds each. GTAO off, lens except at noon.

## Rejected pair

A short bare Xvfb probe reported fullscreen at 945 × 973. With dwm,
the original launcher still left the [browser toolbar](rejected/window.png)
visible. All twelve passes reported fullscreen but the viewport and every
buffer measured 1918 × 972. The [report](rejected/report.md) rejected
the pair. See the [manifest](rejected/manifest.json),
[control](rejected/full-fixed-1-control.json.gz) and
[candidate](rejected/full-fixed-1-candidate.json.gz).

Starting Chrome fullscreen in the initial profile window reached 1920 × 1024.
Chrome showed a 56 px warning about the disabled sandbox. Enabling its
sandbox removed that warning. The launcher now waits for the correct size
and offline replay checks viewport and scaled buffers independently.

## Verified pair

The [manifest](manifest.json) records matching bundles, scene, AC and load.
All six [control](full-fixed-1-control.json.gz) and six
[candidate](full-fixed-1-candidate.json.gz) passes filled 1920 × 1080.
All 6,909 control and 6,281 candidate frames had that exact buffer at scale 1.
Offline replay reproduced the [section report](report.md) and
[metrics](report.json.gz) byte for byte.

Keep the sizing fix. All 18 warm candidate rows missed budget. Whole-route
FPS fell from 26.5 to 23.0 at noon, 20.5 to 19.0 at golden hour and 21.2
to 19.3 at dusk. The second dusk pass had 17 gaps over 100 ms. Identical
bundles raised 33 watches across 36 rows. One pair cannot establish a
regression. This diagnostic covers fixed sizing on Xvfb only. Desktop
presentation, adaptive fullscreen, thermals, startup and interaction checks
remain outside this measurement.
