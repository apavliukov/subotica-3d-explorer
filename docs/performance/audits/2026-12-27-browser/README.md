# Stage 5.1 — browser comparison v1

Compare only the backend. Both builds use the complete site at
`1f3f5a2ff45af1b44c23864fb1066dcf99cb0666` plus the same test fixture.
Limit the route, retain all occluders and offscreen assets. Use the
locked dependencies. Verify these inputs from the repository root.

- `sha256sum site/public/scene.json build/import/scene.json` gave
  `38b709cf5c72c432071a156df4e410e664ae5b45dc8b3ed7f25c2a4f3fd47e09` for both.
- `node site/scripts/scene-hash.mjs` gave 124 base meshes and
  `ad043917be70af86af994bf83b3d2a1512d75afe5a638b8c5d8fbc822b92a10f`.
- Add [four walkers](../2026-12-27-pedestrians/walkers.mjs) to both
  test builds with the original paths, phase offsets, visibility gate
  and no contact or cast shadows. No other stage 4 motion. Replaying
  [walk-check](../2026-12-27-pedestrians/walk-check.mjs) under Node
  24.18.0 matched [the archived output](../2026-12-27-pedestrians/walk.txt)
  byte for byte. This includes the dry-to-wet transition at both aspects.

## Replay and image checks

Start directly in dusk with production loading and warm-up. Use
[the same clock and camera schedule](slice.mjs) for both backends.
At walk entry set water and walker elapsed time to zero. Drive both
from active seconds, including stands. Reset together for the warm
replay without rebuilding. Keep cuts and first draws in the trace.
Use the canvas aspect, 1.65 m eye, vertical FOV 72°, near/far 0.15/620 m.
Report each of the six stages separately. Exclude stands from walking FPS.

In a separate deterministic replay capture lossless canvas images at
[all 18 poses](reference.json) with motion sampled at the listed times.
Use 1280 × 720 window at DPR 1 (1201 × 650 canvas) and native desktop
fullscreen, fixed ratio 1 first. Log actual buffer and sample counts.
Match the production direct path with antialiasing, PCF shadows, ACES
filmic mapping, dusk exposure 0.76, sky, fog, finishes, animated water
and output color space. Disable optional GTAO and lens effects on both.
Compare paired images and moving sequences for missing reflections,
changed brightness, edge shimmer, limb depth, grille gaps and arch relief.
Flag any visible loss or omitted feature as unequal quality. Record
adaptive resolution separately under the [protocol](../../README.md).

## Interaction pass outside the timed route

At the westbound start hold for two seconds, press W for 250 ms,
release, then move the locked pointer 40 units right over 200 ms in ten
equal steps. Record input timestamps, resulting poses and first changed
frame for each action. Restore the start pose. Pause, open the overhead
map and hide the tab in separate trials, restoring the walk after each.
Allow one second to settle and count draws for two seconds in each state
and after return. Repeat at New Fountain and the final facade pose.
Check visibility and active animation before applying the idle rule.
Switch dusk to noon and back at the portal, recording first-use gaps.

Offline freeze only. No UHD 620 run, image parity claim or production
change. For 5.2 identify the actual adapter and backend before timing.
A fallback is a compatibility result. Keep cold load, first submissions,
warm tails, memory, transfer and engineering effort separate.

## Backend availability at 26695aa

Chrome 159.0.8154.112 on the i7-8550U host, headed X11 under Xvfb
1280 × 720, sandbox enabled, separate temporary profiles. The
[probe](backend.cjs) serves only local Three.js r187 modules through
Playwright interception on a secure localhost origin. It checks the
control context, initializes WebGPURenderer, identifies its backend,
submits an empty scene and separately requests an adapter.

- [Two launches](backend.json) exposed navigator.gpu but returned no
  adapter. With X11 alone both renderers used SwiftShader WebGL 2.
  With the benchmark GPU flags both used Mesa Intel UHD 620 WebGL 2.
  Three.js explicitly warned about fallback in both cases.
- [Experimental Vulkan launch](vulkan.json) also returned no adapter.
  The control failed to create WebGL 2 and the fallback failed during
  initialization. The first attempt stopped at the control error.
  The recorded retry catches each failure independently. These flags
  are diagnostic only and cannot serve as a browser access requirement.

From the repository root run the following once as shown and once
with `--vulkan` appended to the script command.

```sh
PLAYWRIGHT_PACKAGE="$(npm root -g)/@playwright/cli/node_modules/playwright" \
  flock -n -E 75 build/bench/lock xvfb-run -a -s "-screen 0 1280x720x24" \
  node docs/performance/audits/2026-12-27-browser/backend.cjs
```

No native WebGPU pair on this display. Skip route timing and shader
work until a real adapter is demonstrated. No scene parity, desktop,
other browser, latency or throughput evidence from these launches.

## Desktop Chrome at 27975c2

[Chrome 159.0.8154.112](desktop.json) on the i7-8550U desktop exposed
navigator.gpu on localhost but returned no adapter. Three.js r187
selected WebGL 2 and submitted the empty scene without throwing.
Both contexts identified Mesa Intel UHD 620 through ANGLE. This confirms
fallback initialization only. Skip shader porting and route timing in
this configuration. Native WebGPU, scene parity, warm-up and input
latency remain unmeasured. Firefox backend coverage is still pending.

On 2026-12-27 from 19:08:53.633 to 19:08:55.612 UTC, Mutter idle
advanced from 890.492 to 892.471 s. AC connected, load averages
1.73 / 2.30 / 2.06 at both endpoints. The new desktop mode launches
one headed Chrome with Playwright defaults, sandbox enabled and no
extra GPU or display flags. Run from a quiet graphical session after
at least 60 seconds without input.

```sh
PLAYWRIGHT_PACKAGE="$(npm root -g)/@playwright/cli/node_modules/playwright" \
  flock -n -E 75 build/bench/lock \
  node docs/performance/audits/2026-12-27-browser/backend.cjs --desktop
```

## Desktop Firefox at d1fd45d

[Firefox 156.0, Playwright build 1553](firefox.txt) exposed no
navigator.gpu on secure localhost. No adapter request was possible.
Both the control and Three.js r187 fallback initialized WebGL 2.
The empty scene submission returned without throwing. The loss warning
points to three.webgpu.js line 38346, the explicit loseContext call
during disposal. This covers the automated browser only.

Use the [input harness cache](../2026-12-26-firefox/README.md) on
a quiet Wayland desktop. Omit its webgl.force-enabled override.

```sh
MOZ_ENABLE_WAYLAND=1 PLAYWRIGHT_BROWSERS_PATH="$PWD/build/bench/pw" \
  PLAYWRIGHT_PACKAGE="$(npm root -g)/@playwright/cli/node_modules/playwright" \
  flock -n -E 75 build/bench/lock \
  node docs/performance/audits/2026-12-27-browser/backend.cjs --desktop --firefox
```

The log starts with UTC, Mutter idle milliseconds, load averages and
AC status before and after the probe. Idle advanced 12.810 s over
12.812 s. Both contexts gave generic Intel strings. Sampling descendant
/proc fdinfo about every 40 ms showed i915 render activity on the
[UHD 620](../2026-12-26-firefox/README.md#desktop-wayland) at
0000:00:02.0. Last observed counters include browser work.

Neither desktop probe demonstrated native WebGPU. Defer shader work.
Scene parity, shader warm-up, input latency and route performance
remain unknown. No changes to the production walk.

## Portable check v1

The [page](index.html) and desktop runner use [one probe](probe.js).
Build from the repository root with the locked site dependencies installed.
Use a fresh output directory containing only the six listed files.

```sh
audit=docs/performance/audits/2026-12-27-browser
out=build/bench/backend-v1
mkdir -p "$out"
cp "$audit/index.html" "$audit/probe.js" "$out/"
cp site/node_modules/three/build/three.{core,module,webgpu,tsl}.js "$out/"
(cd "$out" && sha256sum -c "../../../$audit/portable.sha256")
python3 -m http.server 8765 --bind 127.0.0.1 --directory "$out"
```

Use the stronger laptop as host. In stable Chrome at default GPU settings
(no flags), 100% zoom, native display scale and resolution, maximize the
window on AC power. Open <http://127.0.0.1:8765/> once. Select **Download
JSON** and save as `laptop.json`. If downloads fail, copy the entire
displayed JSON. No upload occurs.

For the Samsung use a trusted USB debugging connection to that host.
Run `adb reverse tcp:8765 tcp:8765` in another terminal. Open the same
loopback URL in stable Android Chrome in portrait, default mobile view,
normal power mode and usual refresh setting. Save as `samsung.json`.
Remove the mapping with `adb reverse --remove tcp:8765` and stop the
server. Restore prior debugging settings. Record model, OS, Chrome
version, power and refresh setting alongside each file. Review device
identifiers before sharing.

Require secure r187, working WebGL 2 control, WebGPU backend, available
adapter, no errors and confirmed hardware acceleration before scheduling
the v1 route above. Check device and adapter identity, including fallback
flags. Treat missing hardware identification as unresolved. This empty
scene cannot verify touch, sustained refresh, heat or visual parity.

### Local verification at 612afa3 plus portable check

Chrome 159 under Xvfb with intercepted local files at 390 × 844 DPR 1
downloaded JSON identical to the displayed text on both secure localhost
(SwiftShader WebGL 2 fallback) and an insecure test origin (explicit
error before probing). The [desktop runner recheck](recheck.json) under
Xvfb reproduced SwiftShader and UHD 620 fallback with the two original
flag sets. Neither returned an adapter. No access to the stronger laptop
or Samsung in this session. USB transport, both device exports, mobile
smoke tests and native route timing remain unverified.
