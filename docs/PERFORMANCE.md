# Historical walk benchmarks

See the [current performance budget and audit archive](performance/README.md)
and [five-stage plan](performance/PLAN.md). Targets below apply to their
original builds. The 100,000-triangle cap was retired in December 2026.

## P0.6 walk benchmark

Run the benchmark on a production build from `make build`. Use a
1280×720 viewport at device pixel ratio 1. Start each cold load in a new
browser context. Serve gzip responses and cap local transfer at 10 Mbps.
Record three loads from navigation to the first rendered frame with controls
enabled. Local transfer does not include internet latency.

Start at the default position on the north side of City Hall. Capture the
pointer and face 10° east of south. Hold W for 15 seconds, then S for
15 seconds, and repeat. Record the 95th-percentile render interval,
mean frame rate, peak draw calls and peak submitted triangles. Sample two
seconds of idle street view and switch to the overhead view. Reset the camera,
resize the viewport and switch back to street view.

For new runs, also record the longest interval between drawing callback
starts and the count over 100 ms. Note the display server, ANGLE backend
and whether tracing was active. Compare like configurations. If long
pauses recur, repeat the [canvas controls](#chrome-frame-preparation-and-presentation)
in the same desktop session before changing scene quality.

## Laptop results

The test ran on a Core i7-8550U with Intel UHD Graphics 620 through Xwayland.
Chrome 159.0.8154.112 reported the Intel renderer through ANGLE. Firefox 156.0
reported a generic Intel renderer name. The baseline used the walk code from
`a670f81`. The served scene JSON had the same SHA-256 in both builds.

| Measurement | Chrome before | Chrome after | Firefox before | Firefox after |
| --- | ---: | ---: | ---: | ---: |
| Cold load, median of three | 613 ms | 738 ms | 633 ms | 600 ms |
| Walking, mean FPS | 57.6 | 54.6 | 60.0 | 57.8 |
| Walking, 95th-percentile frame interval | 18.4 ms | 18.6 ms | 17.2 ms | 17.2 ms |
| Peak walking draw calls | 112 | 17 | 112 | 17 |
| Overhead draw calls per render | 171 | 18 | 171 | 18 |
| Peak walking triangles | 4,554 | 5,834 | 4,554 | 5,834 |
| Renders in two seconds of idle street view | 121 | 0 | 120 | 0 |

All optimized cold loads took 0.60–1.11 seconds. The compressed startup
payload grew from 192,734 to 193,912 bytes. The combined mesh submits more
triangles in street view because surrounding buildings now share one
culling boundary. Mean walking FPS dipped by 2–3 FPS and stayed above the
target in both browsers. The 95th-percentile intervals remained within
budget. The largest savings were draw calls and idle rendering.

The street and overhead screenshots matched for the rendered 3D scene in
both browsers. Firefox's overhead screenshot differed only around the
minimap marker. Moving, mouse look, pointer release, reset, resize and view
switching passed. Both browsers showed the study map when WebGL 2 was disabled
and showed the reload message when the WebGL context was lost.

Software rendering on the same laptop fell below the 30 FPS target. The
hardware results cover an integrated GPU. Public hosting latency remains a
public release check.

## Rendering changes

- Merge the surrounding buildings into one mesh. Vertex colors keep the
  original roof and wall colors. The two City Hall parts keep their separate
  meshes and the importer still supplies the same collision geometry.
- Render on movement, mouse look, view changes, reset and resize. A stationary
  scene uses the last rendered frame.
- The compressed startup budget is 5 MB and the cold-load target is six
  seconds. Walking targets are at least 30 FPS with a 95th-percentile frame
  interval at or below 33.3 ms. Draw-call and triangle budgets are 100 and
  100,000 per frame.

## P1.2 facade pilot

Use the optimized P0.6 results above for comparison. The production build
serves the same scene JSON (SHA-256
`d192af4694ef2aedbc2c6f328247494f363eae9f3e06f7cec746802cc4eea59a`).
The north facade adds one mesh with 1,752 triangles. The two procedural
paving patterns use the existing surface meshes and require no network
requests. The P0 startup response totaled 193,912 gzip bytes, compared with
195,683 bytes for this pilot.

The pilot uses the same 1280 × 720 viewport, 10 Mbps local transfer cap
and four 15-second walking segments on the Intel UHD 620 laptop.

| Browser | Cold load, median P0 → P1.2 | Mean FPS P0 → P1.2 | Walking p95 P0 → P1.2 | Peak walking draw calls P0 → P1.2 | Peak walking triangles P0 → P1.2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Firefox 156.0 | 600 → 670 ms | 57.8 → 57.7 | 17.2 → 17.2 ms | 17 → 18 | 5,834 → 7,586 |

Firefox rendered no frames during the two-second idle sample. Pointer
release, reset, overhead view, resize and return to street view passed.

### Chrome pointer lock and repeat run

On the shared Xwayland desktop, the native active window switched away from
the benchmark window while Playwright still reported page focus. With focus
emulation disabled, Chrome reported that the page lacked focus. In the
interrupted runs, Chrome released the pointer without an application call to
release it. The Start walking button also emitted a DOM blur when it was
hidden after capture, including on successful runs.

Both full routes passed on an isolated Xvfb display. Chrome 159.0.8154.112
held native pointer lock through all four walking segments. The WebGL
renderer reported Intel UHD Graphics 620 through ANGLE/Vulkan. The original
P0.6 Chrome measurements above used Xwayland and ANGLE/OpenGL. The isolated
comparison uses the optimized P0.6 build and P1.2 with the same browser and
backend.

| Measurement | P0.6 Chrome, isolated | P1.2 Chrome, isolated |
| --- | ---: | ---: |
| Cold load, median of three | 590 ms | 661 ms |
| Compressed startup | 193,912 bytes | 195,683 bytes |
| Walking, mean FPS | 51.1 | 56.2 |
| Walking, 95th-percentile frame interval | 33.4 ms | 16.8 ms |
| Peak walking draw calls | 17 | 18 |
| Overhead draw calls per render | 18 | 19 |
| Peak walking triangles | 5,834 | 7,586 |
| Renders in two seconds of idle street view | 0 | 0 |

P1.2 met the frame and transfer budgets in both browsers. The isolated Chrome
timings are single-route observations. Pointer release, reset, overhead view,
resize and return to street view passed. Local traces and comparison
screenshots are under `build/p1.2/`.

## P1.5 textured walk

The production build at `8612a64` used the same scene JSON as P0.6.
The [paired captures](PORTFOLIO.md#stages-four-to-six) show
the default start and north-up overhead view. Both browsers ran the P0
route on the Core i7-8550U laptop with Intel UHD 620.

Each row compares against the optimized P0.6 control on the same backend.
Chrome 159.0.8154.112 ran on Xvfb with ANGLE/Vulkan. Firefox 156.0 ran on
Xwayland and reported a generic Intel renderer. Its render device was
`renderD128` (Intel `8086:5917`).

The four startup responses grew from 193,912 to 203,841 gzip bytes
(+9,929 bytes, 5.1%). HTML accounted for 1,145 bytes, CSS for 1,556,
JavaScript for 152,513 and scene JSON for 48,627. The 5 MB budget
covers the initial load and excludes optional data downloads.

| Browser | Median cold load P0.6 → P1.5 | Walking FPS P0.6 → P1.5 | Walking p95 P0.6 → P1.5 |
| --- | ---: | ---: | ---: |
| Firefox | 600 → 1,077 ms | 57.8 → 57.6 | 17.2 → 17.2 ms |
| Chrome, first run | 590 → 818 ms | 51.1 → 55.0 | 33.4 → 33.3 ms |
| Chrome, repeat | 590 → 824 ms | 51.1 → 53.0 | 33.4 → 33.3 ms |

Both browsers met the walking and load budgets. Chrome reached the p95
limit in both runs, leaving no measured margin at 0.1 ms precision.
These individual routes do not establish a sustained speedup.

The first Chrome run used the P0 counters, which missed instanced furniture.
The repeat and Firefox counted instanced draws and multiplied triangle
counts by instance count. Both peaked at 29 calls and 48,038 triangles
while walking, up from 17 and 5,834. Overhead peaked at 32 calls and
48,355 triangles. Neither browser rendered during the two idle seconds.
Pointer release, reset, overhead view, resize and return to street view
passed. Local logs and captures are in `build/p1.5/`.

## P2.6 City Hall integration

The production build at `c665443` retained the P1.5 scene hash and the
same camera, minimap and collision code. The runs used the P0 protocol
above on the i7-8550U with Intel UHD 620. Chrome 159.0.8154.112 used
ANGLE/Vulkan on Xvfb. Firefox 156.0 used Xwayland with device
`renderD128` (Intel `8086:5917`). Both counters include instanced draws
and multiply the submitted triangle count by the number of instances.

| Browser | Three cold loads (ms) | Median (ms) | Mean FPS | Walking p95 (ms) |
| --- | --- | ---: | ---: | ---: |
| Chrome | 856, 790, 780 | 790 | 55.2 | 16.8 |
| Chrome repeat | 801, 787, 724 | 787 | 55.1 | 16.8 |
| Firefox | 1,683, 1,022, 1,327 | 1,327 | 57.7 | 17.2 |

All three walks cleared the 30 FPS minimum and fell short of the preferred
60 FPS. Chrome recorded 16.8 ms in both runs versus 33.3 ms twice in
P1.5. These samples alone cannot establish a lasting improvement.

| Peak per frame | P1.5 walk | P2.6 walk | P1.5 overhead | P2.6 overhead |
| --- | ---: | ---: | ---: | ---: |
| Draw calls | 29 | 30 | 32 | 33 |
| Submitted triangles | 48,038 | 54,660 | 48,355 | 54,977 |

The tower replaces 776 triangles with 7,297. The main roof adds 101
triangles and one draw call. The four startup responses totaled 205,897
gzip bytes (+2,056). HTML accounted for 1,144 bytes, CSS for 1,556,
JavaScript for 154,570 and scene JSON for 48,627. The two paving maps
and shared City Hall map are 128 × 128 each. The Blue Fountain map is
128 × 64. Together they need about 0.29 MiB of RGBA8 texels including
mipmaps, excluding driver overhead. The procedural model has no GLB
request or replacement step.

The street and north-up captures agree with the minimap on the starting
position northwest of the tower and the orientation of the four open
courts. The marker turned to 170° and returned to the spawn point on
reset. Pointer release, overhead switching, resize and return to street
view passed. No frames rendered during the two idle seconds.

After `make import` and installing site dependencies, run
`node --test site/test/*.test.js`. The tests check the 76 m tip, roof
boundaries, both north facade stops on the P0 route and the 0.3 m
player clearance at the tower storefront. Local browser logs and
captures are in `build/p2.6/`.

## P2.8 City Hall check

The Vite production build ran in Chrome 159 on Intel UHD 620 with Vulkan
at 1280 × 720 and DPR 1. The first P2.8 model averaged 57.2 FPS
with a 16.8 ms p95. After the tower corrections, the standard four 15 s
legs reached both facade stops at 52.1 FPS and 33.3 ms p95, exactly at
the frame interval limit. Median cold load was 764 ms. Idle rendered
zero frames. These single runs do not isolate the cause of the change.
Repeat the full browser comparison after P3.

| Metric | P2.6 | P2.8 |
| --- | ---: | ---: |
| Walking calls / submitted triangles | 30 / 54,660 | 30 / 57,775 |
| Overhead calls / submitted triangles | 33 / 54,977 | 33 / 58,092 |
| Startup gzip bytes | 205,897 | 207,369 |
| Procedural texture memory with mipmaps | 0.29 MiB | 0.29 MiB |

Counts include instances. The roof grew from 101 to 1,488 triangles and
the tower from 7,297 to 9,025. Both share the existing 128 × 128 map.

## P4 default walk on Intel UHD 620

**Current baseline.** Keep the [sorted facade layers](#front-to-back-facade-layers)
and the existing lighting, textures and geometry. GTAO and lens effects
remain off by default. Sorting reduced mean GPU time by 28% on the fixed
route and preserved the checked views. Full walks still show variable
Chrome frame intervals. The [presentation traces](#chrome-frame-preparation-and-presentation)
and canvas controls do not justify further reductions in scene detail.
The tables below distinguish the original P4 build from the sorted build.

On 20 December 2026, the production build at `5f14016` ran the P0.6
protocol above on the Core i7-8550U laptop. Chrome 159.0.8154.112 used
ANGLE/Vulkan on Xvfb. Firefox 156.0 used Xwayland and reported a generic
Intel renderer. Its process opened `renderD128` (Intel `8086:5917`).
The browsers ran separately with the default lighting and materials.
GTAO and lens effects stayed off.

| Browser | Three cold loads (ms) | Median (ms) | Mean FPS | Walking p95 (ms) |
| --- | --- | ---: | ---: | ---: |
| Chrome | 2,275, 1,514, 1,450 | 1,514 | 42.2 | 33.4 |
| Chrome repeat | 1,582, 1,737, 1,828 | 1,737 | 37.5 | 49.9 |
| Firefox | 3,837, 2,784, 2,400 | 2,784 | 56.7 | 17.3 |

Firefox met both walking targets. Chrome averaged above 30 FPS but
exceeded the 33.3 ms p95 limit on both routes. The first miss was only
0.1 ms at the reporting precision. The repeat reached 49.9 ms. These
runs do not isolate the cause. Profile the default Chrome walk before
enabling any extra passes.

The four startup responses totaled 248,055 gzip bytes at the local
10 Mbps cap. HTML used 1,199 bytes, CSS 1,556, JavaScript 186,375 and
scene JSON 58,925. All loads cleared the six-second and 5 MB limits.

| View | Peak calls | Peak submitted triangles | Chrome | Firefox |
| --- | ---: | ---: | --- | --- |
| Walk | 37 | 117,695 | [Start](p4/p4-hw-chromium-street.png) | [Start](p4/p4-hw-firefox-street.png) |
| Overhead | 42 | 128,317 | [North up](p4/p4-hw-chromium-overhead.png) | [North up](p4/p4-hw-firefox-overhead.png) |

The table shows the first run in each browser, including instances.
The Chrome repeat peaked at 36 calls and 117,656 triangles while walking
and matched the overhead counts.
Calls stayed below 100. Triangles exceeded the 100,000 target by 17.7%
while walking and 28.3% overhead. Neither browser rendered during the
two idle seconds. Both completed the four legs with pointer lock and
passed release, reset, overhead, resize and return to street view.
Local logs and original captures are in `build/p4-hw/`.

### Chrome GPU profile

The [individual runs](p4/chrome-profile.csv) use a temporary production
build instrumented at `5f14016` on the same Chrome and Intel Vulkan setup.
Each page warmed up for 30 frames and replayed 180 fixed camera poses
at 170° with the starting pitch. The path uses the first W/S pair above,
simulated at 60 Hz and sampled every tenth step. All variants reached
(-22.96, -21.21) and used identical positions. The 1280 × 720 viewport
includes the UI, leaving a 1201 × 588 drawing buffer with 4× MSAA.

WebGL timer queries (`EXT_disjoint_timer_query_webgl2`) surround
`renderer.render`. GPU times exclude presentation. JavaScript timings
cover one movement step per pose, the minimap and render submission.
CPU and GPU work can overlap. Use the full walks above for acceptance.
The short replays isolate rendering costs and skip pointer input.
Near samples have z > −25 m and far samples have z < −50 m.

Median of run means in milliseconds. Each row changes one setting or group
from the default. The savings overlap.

| Case | Change | Runs | GPU | Near GPU | Far GPU |
| --- | --- | ---: | ---: | ---: | ---: |
| base | Default | 9 | 11.49 | 18.26 | 8.90 |
| flat | All meshes unlit | 1 | 5.39 | 6.63 | 4.72 |
| walls | Normal-mapped buildings unlit | 1 | 6.37 | 6.87 | 5.93 |
| half | 600 × 294 buffer | 1 | 6.88 | 7.86 | 6.47 |
| facade | Only City Hall facade relief unlit | 2 | 9.14 | 7.99 | 9.11 |
| lambert | Diffuse City Hall relief with vertex colors | 1 | 10.51 | 14.50 | 8.68 |
| indexed | Forward triangle index on City Hall relief | 2 | 13.38 | 21.30 | 9.99 |
| reverse | Reverse triangle order on City Hall relief | 3 | 10.73 | 11.68 | 9.55 |
| front | Draw City Hall relief and main block first | 1 | 11.41 | 18.41 | 8.82 |
| normal | Disable normal maps | 1 | 10.74 | 15.82 | 9.08 |
| maps | Disable normal, bump, roughness and metalness maps | 1 | 9.89 | 15.27 | 7.68 |
| shadow | Disable shadows | 2 | 10.43 | 15.97 | 8.40 |
| env | Disable environment lighting, retain sky | 2 | 10.75 | 15.53 | 8.64 |
| floor | Bump-mapped paving unlit | 1 | 11.87 | 18.59 | 9.74 |
| aa | Disable MSAA | 1 | 12.17 | 19.96 | 8.13 |
| furniture | Hide all instanced meshes | 1 | 12.53 | 19.55 | 9.72 |
| minimap | Skip minimap redraw | 1 | 11.95 | 18.95 | 8.84 |

**The largest GPU cost on this route is shading buildings close to the
camera.** Unlit building materials cut mean GPU time by about 45% at
the same peak triangle count. Halving both buffer dimensions saved 40%.
Hiding instanced meshes removed 39,432 peak triangles but stayed within
the default GPU range (10.36–13.47 ms). Shadow sampling and environment
lighting showed smaller gains. The sun reuses its depth map during the walk.
Movement and minimap updates each averaged under 0.25 ms in every default
run. The queries do not measure browser composition or explain every
missed frame.

The strongest local result came from the City Hall facade relief. Its
triangles overlap in screen space. Reversing their submission order while
preserving winding, materials and geometry saved 36% near the facade.
Adding an index in the original order failed to reproduce the gain.
This suggests that drawing nearer details first can avoid shading hidden
layers. The start and near captures matched pixel for pixel in all three
orders. Other viewpoints and depth ties still need review.

The improvement was local. Across all poses, the reverse case saved
about 7% GPU time. Two of its three short replays had high submission
times and fell below 30 FPS. The temporary builds, raw samples and
screenshots are under `build/p4-profile/`.

A separate production build with only the reversed facade index completed
the full 60-second Chrome walk without GPU queries. It averaged 45.9 FPS
at 33.4 ms p95, with 37 peak calls and 117,695 triangles. This single
run still missed the 33.3 ms limit. The next experiment uses each layer’s
outward offset to determine the submission order.

### Front-to-back facade layers

The relief builder sorts each flat frontage once by descending outward
offset. Coplanar details keep their original sequence. If a frontage has
per-vertex depth, the entire frontage keeps its original order. This keeps
the geometry non-indexed and leaves the material, texture and shadow
settings unchanged.

Compared with `5f14016`, all 14 Chrome RGB captures matched pixel for pixel
at 1201 × 588. The cameras covered the square, the entrance at walking
height, other sides of City Hall, the arcade, garden and surrounding streets.
After sorting triangles for comparison, all vertex attributes matched
across 82,006 triangles in 24 non-indexed meshes.
The full production builds also produced byte-identical start and overhead
PNGs in both browsers, compared with each browser's own original captures.

| Full walk | Median cold load (ms) | Mean FPS | Walking p95 (ms) |
| --- | ---: | ---: | ---: |
| Chrome original, fresh control | 1,516 | 40.7 | 50.0 |
| Chrome sorted | 1,945 | 28.9 | 66.7 |
| Chrome sorted repeat | 1,815 | 44.5 | 33.4 |
| Firefox original, earlier P4 run | 2,784 | 56.7 | 17.3 |
| Firefox sorted | 2,867 | 57.7 | 17.2 |

Chrome missed the 33.3 ms limit twice. The first sorted walk also missed
30 FPS and backed up only to z = −76 m. Movement caps each step at 50 ms.
The repeat reached z = −80 m. These runs do not establish a consistent
FPS gain. Firefox met both targets. Startup grew by 75 gzip bytes to
248,130. Peak counts across the sorted walks stayed at 37 calls and
117,695 triangles, with 42 calls and 128,317 triangles overhead. Idle
rendering stayed at zero. Pointer release, reset, resize and switching
views passed.

In [six fixed-camera replays](p4/facade-order.csv), the sorted build
used less GPU time in all three pairs. Both builds followed the same
180 poses from the Chrome profile. The table shows the median of three
runs per build. The gain is concentrated at the entrance.

| GPU measurement | Original | Sorted | Reduction |
| --- | ---: | ---: | ---: |
| Mean across the route | 11.46 ms | 8.24 ms | 28% |
| Mean near the facade | 19.23 ms | 7.88 ms | 59% |
| Mean far from the facade | 8.36 ms | 8.35 ms | <1% |
| 95th percentile across the route | 21.80 ms | 12.82 ms | 41% |

These timers cover the 3D render only. The following traces examine
frame scheduling and presentation.
Local builds, captures and raw samples are in `build/p4-order/`.

### Chrome frame preparation and presentation

The sorted production build ran in Chrome 159.0.8154.112 on the Intel
UHD 620 laptop. The [timing samples](p4/chrome-frame-timing.csv) cover
one W/S pair per run except for the 60-second native Wayland walk.
Each walk used the same 1280 × 720 viewport, DPR 1, captured pointer and
170° heading. These diagnostic runs used one load per session.

The walk benchmark tracks differences between animation timestamps for
callbacks that draw. It does not measure when pixels reach the panel.
For this comparison, calculate FPS and p95 from consecutive drawing
callbacks inside the walk, excluding the gap from the preceding camera
adjustment. Measure callback start and end separately with
`performance.now()`. Chrome presentation events report browser feedback.
The stages overlap, so their durations cannot be added.

**Xvfb with ANGLE/Vulkan.** WebGL ran on Intel, but the trace recorded
`SoftwareRenderer::SwapBuffers` on the display path. There were 1,454
`GLES2::ReadPixels` calls on the renderer main thread for 1,454 drawing
callbacks. The calls took 13.84 ms on average (21.78 ms p95), accounting
for 76% of the time inside `ProxyMain::BeginMainFrame`. The nested command
buffer wait averaged 13.19 ms. These reads happened in Chrome's layer
update. The walk code makes no pixel readback request. The display
compositor also spent 17.78 ms on average in `Display::DrawAndSwap`.

**XWayland with ANGLE/OpenGL.** No main-thread readbacks appeared in
the trace. Mean main-frame time fell from 17.92 to 3.47 ms and mean
`Display::DrawAndSwap` time fell to 1.21 ms. The display and ANGLE
backend changed together. All ten callback gaps over 100 ms overlapped
long `NativeViewGLSurfaceEGL:RealSwapBuffers` calls on Chrome's GPU thread.
These swaps took 3.02 seconds in total with just 16 ms of thread CPU time.
The longest lasted 476 ms. A repeat without tracing still had ten long
gaps. The trace locates the wait at the buffer swap boundary but cannot
isolate the driver, desktop compositor or another system component.

**Native Wayland with ANGLE/OpenGL ES.** The untraced minute reached
53.4 FPS and 16.8 ms p95, yet 21 intervals between callback starts
exceeded 100 ms. The longest was 528.5 ms. On the traced half-route,
all eight gaps over 100 ms had two outstanding swaps at their midpoint,
the limit reported by `Swap throttled`. Frame ticks resumed around the first
swap completions. No new main frame or draw-and-swap began in
the interior of those gaps. The drawing callback itself took 4.2 ms p95.
One earlier trace lost pointer lock during the return leg and was excluded.

| Chrome walk | Duration | FPS | rAF p95 | JS callback p95 | Longest start gap | Gaps >100 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Xvfb, traced | 30 s | 48.4 | 33.4 ms | 2.3 ms | 79.8 ms | 0 |
| XWayland, traced | 30 s | 52.1 | 24.6 ms | 4.5 ms | 468.2 ms | 10 |
| XWayland | 30 s | 52.2 | 33.1 ms | 3.6 ms | 362.0 ms | 10 |
| Wayland, traced | 30 s | 55.0 | 16.8 ms | 4.2 ms | 404.5 ms | 8 |
| Wayland | 60 s | 53.4 | 16.8 ms | 3.7 ms | 528.5 ms | 21 |

**Controls.** On Wayland a 1201 × 588 WebGL 2 canvas clearing color
and depth every frame reproduced six 187–280 ms gaps over 30 seconds.
They started 3.88, 8.89, 13.91, 18.89, 23.94 and 28.94 seconds into
the sample. Moving a small element via CSS had one startup gap over
100 ms. Neither page loaded the walk, Three.js or scene data.

A separate matched check used one Chrome Wayland session and four 15 s
runs. Each run loaded a fresh 1201 × 588 canvas and changed its full
background color on every animation callback. Canvas 2D used
`fillRect` and WebGL 2 used `clear` with alpha and antialiasing.
Both paths produced nine long gaps in 30 seconds apiece.

| Order | Canvas | Start gap p95 | Longest gap | Gaps >100 ms |
| ---: | --- | ---: | ---: | ---: |
| 1 | 2D | 17.5 ms | 278.8 ms | 4 |
| 2 | WebGL 2 | 17.9 ms | 279.3 ms | 4 |
| 3 | WebGL 2 | 17.5 ms | 283.9 ms | 5 |
| 4 | 2D | 20.0 ms | 377.0 ms | 5 |

**Benchmark decision.** Keep Xvfb results separate from desktop results.
Report maximum callback gap and gaps over 100 ms alongside p95 and FPS.
A passing p95 can hide periodic stalls. Recheck with the same canvas
control in a clean desktop session before attributing stalls to the
scene or changing material quality. The tests identify a presentation
bottleneck on this machine. They do not identify which system component
caused the five-second pattern. Raw CDP traces and controls remain local
under `build/p4-trace/`.

### P5.3 Blue Fountain route change

The north lawn now stops the return leg of the 170° walk. The same
controls still reach City Hall twice. At 60 Hz the two reverse legs end
near (−33.4, −74.3) and (−34.3, −74.7) m. Earlier measurements include
a longer walk through what is now fenced grass. Record this difference
when comparing hardware runs across P5.3.

## P6 sound, water and adaptive resolution

On 21 December 2026 the P0.6 route ran in Chrome 159.0.8154.112 on the
same Core i7-8550U laptop with Intel UHD 620, ANGLE/Vulkan on Xvfb,
1280 × 720 and DPR 1. Each build ran once with the same scene JSON.
Counts include instances. Firefox was not run: the earlier binary is
gone.

| Build | Mean FPS | Walking p95 | Gaps >100 ms | Frames in 2 s idle | Peak walking triangles |
| --- | ---: | ---: | ---: | ---: | ---: |
| P4, 20 December (above) | 42.2 | 33.4 ms | — | 0 | 117,695 |
| `65658dd`, before sound | 27.3 | 50.0 ms | 1 | 0 | 237,593 |
| `ffef1b2`, P6.3 sound | 26.3 | 50.0 ms | 2 | 0 | 237,593 |
| `132359b`, P6.4 water | 25.9 | 50.1 ms | 9 | 35 | 240,005 |
| `132359b` + overlay, overlay off | 26.2 | 50.1 ms | 2 | 36 | 240,005 |

**Sound and water cost little while walking.** The drop from P4 came
before them, when walking triangles doubled with the theatre, library,
street rows, fences and monuments. **Water broke idle rendering.** A
fountain is in view from the spawn point, so the welcome card drew about
17 frames a second. Gaps over 100 ms vary between runs of the same code.

### GPU profile at the default size

An instrumented copy timed `renderer.render` with
`EXT_disjoint_timer_query_webgl2` at ten poses along the route, heading
170°, median of four renders per pose. The drawing buffer was
1201 × 588. The sun's shadow map is cached; the shadow cost below is
sampling while shading.

| Case | Mean GPU |
| --- | ---: |
| Default | 20.1 ms |
| Render scale 0.75 | 13.9 ms |
| Render scale 0.5 | 11.9 ms |
| Surrounding buildings hidden (one mesh, 37k triangles) | 12.6 ms |
| Shadows off | 16.1 ms |
| Any other single group hidden | 14.8–21.2 ms |
| Camera far plane 120 m or 80 m | 19.2–20.4 ms |

Shading close walls dominates again, as in P4. Pixel count is the
largest lever, which also explains the drop in full screen: 1920 × 1080
has 2.9 times the pixels of the default buffer.

### Changes

- Water animates only while walking with the pointer captured or during
  the intro. The welcome card, a pause and the overhead view stay still.
- Adaptive resolution (`site/src/render/render-scale.js`). Continuous frames
  lower the pixel ratio by 15% after each second that averages under
  about 36 FPS, down to 55%, and raise it by 8% above about 52 FPS.
  Intervals over 100 ms are ignored as presentation stalls. A still view
  draws one full-resolution frame 0.3 s after the last movement. Since 1.3
  a step resizes only the effect chain, not the canvas
  ([why](performance/audits/2026-12-30-resolution-stall/README.md)).
- Performance overlay (`?perf=1`, P or the settings panel): FPS, mean,
  p95 and longest frame over 2 s, calls, triangles, resolution scale,
  stalls over 100 ms and what keeps the walk rendering.
- Cinema left the settings panel and stays a `?cinema=1` link; it fills
  the window only. Full screen first left with it, then returned without
  effects: `F` and the button put only the 3D view in full screen. On a
  newer mid-range office laptop the deployed `0f2bd1d` held 60 FPS with a
  16–17 ms p95 in a window, and full screen dipped to about 45 FPS north
  of City Hall towards the New Fountain and theatre.

| Run, in order | Size | Mean FPS | Walking p95 | Gaps >100 ms | Idle frames |
| --- | --- | ---: | ---: | ---: | ---: |
| Adaptive | 1280 × 720 | 28.6 | 50.0 ms | 5 | 0 |
| Adaptive | 1920 × 1080 | 14.9 | 83.4 ms | 9 | 0 |
| `132359b` | 1920 × 1080 | 10.4 | 150.1 ms | 183 | 30 |
| Adaptive, repeat | 1280 × 720 | 21.9 | 83.4 ms | 27 | 0 |
| Final, load average 9 | 1280 × 720 | 39.3 | 33.4 ms | 1 | 0 |

The machine was under other load during these runs: load average 15 and
cores at 1 GHz. The last run loaded in over 7 s against about 4 s in
the first. Compare adjacent rows only. The final build, with water gated, ran
after the load eased: median cold load 1,771 ms, and pointer release,
reset, overhead, resize and return to street view passed. At full HD the adaptive build ran
43% faster than `132359b` with far fewer long gaps. Xvfb composites the
page in software, so its full-screen cost grows with window size rather
than render scale; check full screen on a real desktop. A manual walk in
a normal window on the Wayland desktop stayed above about 25 FPS with
the overlay on. Remaining levers: a cheaper material for distant
surrounding facades and fewer PCF shadow samples. Both change the image.

### Manual walk on the slow laptop and hotspots

After Cinema left the panel and the water stopped idling, the user walked
the deployed build on the Intel UHD 620 laptop with the overlay on. Most
of the map ran near 60 FPS both in a window and in full screen. Two
places dropped. Profile both with the overlay and a fixed camera before
changing their detail.

1. **North-east of City Hall, at the yellow corner building.** The drop
   reached about 30 FPS on the way from the New Fountain and theatre
   square to the park with the Blue Fountain. Here both squares, the
   fountains and the City Hall tower can enter the view at once.
2. **Through the park between the green building and the south facade,
   straight on to Strossmayerova** without turning into Age Mamužića.
   Frames stuttered down to the low 40s.

The office-laptop check above dipped at the first place as well.

## Time of day and the effect chain

On the Intel UHD 620 laptop, the user saw lower frame rates at golden hour
and dusk than at noon. Golden and dusk turn on bloom and the vignette by
default (`defaultBloom` in `presets.js`), so they draw through the effect
chain in `postprocessing.js`. Noon renders directly to the canvas.

On 21 December, [`time-of-day-bench.mjs`](../site/scripts/time-of-day-bench.mjs)
ran the 20-second opening flight in Chrome 159 under Xvfb. The run used
ANGLE/OpenGL on the Intel GPU at 1280 × 720 and DPR 1. ANGLE/Vulkan gave no
WebGL 2 in this session. The flight draws every frame at full resolution
(0.71 MP), so GPU time from `EXT_disjoint_timer_query_webgl2` compares
builds directly. Xvfb composites in software, so its FPS is a weaker signal.
The load average was between 4 and 11. Each cell gives the range of two or
three flights. [Raw lines](p6/time-of-day-bench.jsonl).

| Build and effect chain | Noon | Golden | Dusk |
| --- | ---: | ---: | ---: |
| `7de15d9`: bloom on a 4× MSAA half-float target | 12.0–15.1 ms | 19.7–22.8 ms | 17.5–19.9 ms |
| `7de15d9`, bloom off (`lens=0`) | — | 12.8–12.9 ms | 9.7–11.6 ms |
| 2× MSAA | — | 16.5–18.5 ms | 16.3–17.2 ms |
| No multisampling, no smoothing | — | 11.1–11.9 ms | 9.3–9.8 ms |
| No multisampling + FXAA | 13.6–13.7 ms | 13.5–14.7 ms | 10.4–10.6 ms |
| No multisampling + SMAA, committed | 14.0–15.4 ms | 14.5–16.9 ms | 12.6 ms |

Mean frame rate fell from 54–56 FPS at noon to 39–42 at golden and 47–49 at
dusk. With SMAA, all three times ran at 48–55 FPS.

**The multisampled half-float target cost the most.** The cost of bloom, the vignette
and the output pass was within run-to-run noise. With 4× MSAA, the scene
pass rendered into an RGBA16F multisample buffer that was resolved every
frame. On this GPU, that took about 7–9 ms. 2× MSAA saved only 2–3 ms.
Dusk is cheaper than noon because the sun does not cast a shadow there.

**Change.** The effect chain no longer uses multisampling. Instead, SMAA runs
before the output transform. The canvas keeps its own MSAA for direct
rendering at noon. FXAA saved another 1–1.5 ms, but it softened window bars
and roof tiles. See the [comparison](p6/README.md#edge-smoothing-in-the-effect-chain).
Cinema with GTAO still costs about 24 ms per frame at 0.31 MP after adaptive
resolution reduces the scale.

### Bloom flashes and first-view stalls

On a faster laptop, golden and dusk sometimes lightened the right half or
three quarters of the view for a fraction of a second during the opening
flight. Noon never did. The same laptop also stalled the first time the
walk passed along the north facade between Korzo and Strossmayerova, but
not on later passes.

**Flashes.** An instrumented dev build drew the flight into a float target
and scanned each fourth frame. At golden, sun glints on glossy surfaces
reached 27,644 in single pixels near x = 0.6, against about 2 for a lit
facade. Some noon frames held three NaN pixels. Noon draws directly,
so a NaN or a glint stays one pixel. Bloom blurs its coarse levels over a
large part of the view, so a single pixel lights a block for one frame, and
a value past the half-float limit becomes infinite. On the UHD 620, the
deployed build lightened the right two quarters by 6–8 levels for single
frames at 18–19 s in one of two flights. The fixed build showed no jumps over
5 levels in four flights. The bloom high pass now replaces NaN with black and clamps colour
to 32 (`clampBloomInput` in `postprocessing.js`). The sun disk in the sky
stays below 25, and the scene keeps its own values.

**First-view stalls.** three.js uploads a mesh or texture and links a
program the first time the object is drawn, and frustum culling delays that
until it enters the view. On a scripted pass along the north facade at
golden, the turn at x = −70 uploaded 6 textures and 20 buffers mid-walk.
Effect chains also compile their own program variants. A warm-up frame
(`site/src/render/warm-up.js`) now draws the whole scene once with culling off:
behind the welcome card, after the effect chain changes and after a new
time. After that change, the pass uploaded nothing mid-walk. The longer
first frame stays behind the card.

| Build | Noon | Golden | Dusk |
| --- | ---: | ---: | ---: |
| Clamp and warm-up, GPU mean | 12.6–14.2 ms | 11.4–14.0 ms | 10.0–10.5 ms |
| Clamp and warm-up, mean FPS | 51–55 | 53.5–56.1 | 56.1–57.7 |

The noon range comes from five repeats. A sixth run fell to 3 FPS during a
system stall and did not recur. See the [raw lines](p6/time-of-day-bench.jsonl).

## Client refactor check

On 21 December 2026 `dcf4f9b` (before the refactor) and `434b6ed` (after)
ran in turn on the Intel UHD 620 laptop. Both were production builds with the
same `scene.json`, in Chrome 159 under Xvfb at 1280 × 720 and DPR 1, with
ANGLE on Mesa EGL and a load average of 5–7. Each cell is one run.

| Measurement | Before | After |
| --- | ---: | ---: |
| Walking, mean FPS | 42.3 | 42.4 |
| Walking p95 | 33.4 ms | 33.4 ms |
| Gaps >100 ms | 1 | 1 |
| Cold load, median of three | 2,627 ms | 1,968 ms |
| Peak walking draw calls | 60 | 60 |
| Peak walking triangles | 240,082 | 240,082 |
| Opening flight at noon, GPU mean | 17.2 ms | 12.9 ms |
| Opening flight at golden, GPU mean | 14.5 ms | 14.6 ms |
| Opening flight at dusk, GPU mean | 10.6 ms | 10.4 ms |

The runs show no regression. One run per cell does not support reading the
noon or cold-load difference as a gain. Loads used gzip without the 10 Mbps
cap. See the raw lines for the [walk](p6/walk-bench.jsonl) and the
[flight](p6/time-of-day-bench.jsonl).

The laptop also has an NVIDIA MX150, and a shell started from the IDE may
select it. To run on the Intel GPU without sound, unset
`__GLX_VENDOR_LIBRARY_NAME`, `__NV_PRIME_RENDER_OFFLOAD` and
`__VK_LAYER_NV_optimus`, then set:

```sh
export __EGL_VENDOR_LIBRARY_FILENAMES=/usr/share/glvnd/egl_vendor.d/50_mesa.json
export CHROME_ARGS="--mute-audio --ignore-gpu-blocklist --use-angle=gl-egl"
```

Check the renderer name in the output before comparing results.

## Page header removed

On 22 December 2026 the page header gave its height to the 3D view: 588 → 656
CSS pixels in a 720-pixel window (+12%) and 818 → 886 in a 950-pixel window
(+8%). `0a8323b` and the new build ran in turn on the same laptop, browser and
settings as the [client refactor check](#client-refactor-check), with a load
average of 4–8. The 1280 × 720 runs went before, after, after, before.

| Measurement | Before | After |
| --- | ---: | ---: |
| 1280 × 720, walking mean FPS, two runs | 42.5, 43.8 | 40.4, 42.8 |
| 1280 × 720, walking p95 | 33.4 ms | 33.4 ms |
| 1920 × 950, walking mean FPS, one run | 34.2 | 33.6 |
| 1920 × 950, walking p95 | 33.4 ms | 33.4 ms |

The walk stays above 30 FPS on average; the cost is about 1–2 FPS, close to
the spread between runs. A separate six-second sideways walk sampled the
adaptive render scale. At 1280 × 720 it was 1.0 in both runs before, and 0.92
and 1.0 after. At 1920 × 950 it averaged 0.66 before and after and reached
its 0.55 floor in both. The gap above the view later grew from 10 to 16 pixels,
so the released view is 6 pixels shorter than measured. See the `header-*` lines of the
[raw results](p6/walk-bench.jsonl).

## Profile a real machine

`?profile=1` adds a hidden profiler to any build, the public site included.
It loads as a separate chunk only with that parameter. Results stay in the
browser until **Save JSON** downloads them.

- **Auto walk** follows one fixed route at eye level for noon, golden and dusk
  (`site/src/profile/tour.js`): stands at both fountains and the opening view,
  then two walks through the slow places listed above. Adaptive resolution is
  off, so runs compare; the pixel limit of the evening effects still applies. Any key or click stops it and drops the unfinished time.
- **Auto walk, full screen** does the same in full screen.
- **Record my walk** or `L` records a walk by hand with adaptive resolution
  on. Press `L` again to stop.

Close other heavy pages, plug the laptop in and leave the mouse alone during
an automatic walk. Run it twice; compare builds only on the same machine,
window size and power mode.

| Column | Meaning |
| --- | --- |
| `GPU`, `CPU` | Mean milliseconds of GPU work and JavaScript per frame. `GPU` needs `EXT_disjoint_timer_query_webgl2` and is empty without it. |
| `late` | Share of frames that missed at least one display refresh. |
| `stalls` | Intervals over 100 ms. |

At 60 Hz a frame has 16.7 ms. GPU time near or above it means that shading or
pixel count limits the frame rate; low GPU time with high CPU time points to
JavaScript. The file also holds one row per frame with its position, each
stall, and Long Animation Frames with script names where the browser reports
them. It includes the GPU name and user agent, so check it before sharing.

## Evening effects in full screen on Iris Xe

On 22 December the user ran both automatic walks of `52088c7` on the public site: Intel
Iris Xe, Chrome 159 on Windows, 60 Hz, DPR 1.5. One walk of 50 s per cell,
no stalls over 100 ms in any. [Raw report](p6/profile-iris-xe-before.json.gz).

| Time | Window, 2314 × 1243: FPS, GPU mean, late | Full screen, 2560 × 1600: FPS, GPU mean, late |
| --- | --- | --- |
| Noon | 60.0, 9.7 ms, 0% | 60.0, 10.4 ms, 0% |
| Golden | 59.4, 14.3 ms, 1.0% | 42.6, 20.9 ms, 40.9% |
| Dusk | 59.9, 13.9 ms, 0.2% | 43.7, 20.3 ms, 37.3% |

The effect chain limits the frame rate. From window to full screen its pixels
grew 1.42 times and GPU time 1.46 times. Every part of the route ran at
42–45 FPS in full screen, standing or walking, so no single place is slow on
this machine. JavaScript took about 3 ms. Adaptive resolution did not help,
because it lowers the scale only below about 36 FPS.

Frames in motion with effects now draw at most 2.9 MP
(`EFFECTS_PIXELS` in `render-scale.js`), about 2150 × 1350 on this screen.
A still view, noon and `?cinema=1` keep the full resolution. Raising the
adaptive threshold instead would make the sharpness swing: at the lower scale
the frame rate returns to 60 and the scale climbs again.

### After the limit

The user repeated both walks on the same laptop the same evening with
`4538be8`. [Raw report](p6/profile-iris-xe-after.json.gz). Full screen,
one walk of 50 s per cell:

| Time | FPS | GPU mean | Late frames | Drawing buffer |
| --- | --- | --- | --- | --- |
| Noon | 60.0 → 60.0 | 10.4 → 10.3 ms | 0% → 0% | 2560 × 1600, no limit |
| Golden | 42.6 → 59.0 | 20.9 → 14.5 ms | 40.9% → 1.7% | 2560 × 1600 → 2153 × 1346 |
| Dusk | 43.7 → 59.9 | 20.3 → 13.9 ms | 37.3% → 0.2% | 2560 × 1600 → 2153 × 1346 |

The window stays under the limit and serves as the control: golden went from
59.4 to 59.3 FPS and dusk from 59.9 to 60.0. There were no stalls over
100 ms. The longest frame in full screen fell from 50 to 34 ms. The user also
walked by hand and saw no defects.

Golden keeps the smallest reserve, 14.5 of 16.7 ms. Its late frames remain at
the opening view (3.4%) and between the fountains (2.8%). Measure any new
evening effect on this laptop first.

In the raw report the summary of dusk in the window gives a GPU mean of
331.55 ms. One frame carries an impossible timer value of 960 s; without it
the mean is 13.8 ms. The profiler now drops such values.

## Blue Fountain bounds at the opening view

Water moves only while one of its bounding spheres is in view. A single
12 m sphere missed the ends of the 28 m Blue Fountain, so in windows narrower
than 16:9 the bowl at the right edge of the opening view stood still.
Three spheres along the basin now hold all its water; a test checks this.

A larger single sphere would have cost more. Over 8,880 street views at
16:9, this is how often the water moved while out of sight:

| Bounds | Views |
| --- | ---: |
| One 12 m sphere, before | 242 |
| One 14.6 m sphere | 495 |
| Three spheres, now | 62 |

The bounds also end closer to the basin, so its water stops at about 77 m
from the centre instead of 82 m.

Standing at the opening view on the Intel UHD 620 laptop (Chrome 159, Xvfb,
1200 × 720, DPR 1, one 4 s recording per cell):

| Time | Before | After |
| --- | --- | --- |
| Noon | no frames, water frozen | 59.8 FPS, GPU 9.6 ms, 0.4% late |
| Dusk | no frames, water frozen | 59.5 FPS, GPU 10.3 ms, 0.4% late |

## Surrounding buildings in 50 m cells

On 23 December 2026 the merged mesh of the surrounding buildings was split into
54 ground cells of 50 m (`site/src/kit/split-cells.js`). The camera now skips
cells out of view, and Three.js draws the rest from near to far. Across the
38 compared views at 1280 × 656, under 0.001% of pixels differed from the
single mesh by more than 4 of 255 levels.

GPU time of `renderer.render` on the Intel UHD 620 laptop (Chrome, Xvfb,
ANGLE/OpenGL, noon): the walking route has 8 views, the street 30 random
walkable points. Each sample times four renders in one query, which steadies
the GPU clock; each view takes the median of five samples, with the builds in
rotating order. Two runs per cell:

| Mesh | Route | Street | Saved on the street | Peak calls |
| --- | ---: | ---: | ---: | ---: |
| One mesh | 9.4, 9.2 ms | 8.1, 8.1 ms | — | 71 |
| 40 m cells | 9.3, 9.4 ms | 7.5, 7.4 ms | 0.7, 0.8 ms | 130 |
| **50 m cells** | 9.1, 8.8 ms | 7.3, 7.2 ms | 0.8, 0.9 ms (± 0.2) | 114 |

The gain is about 10% on the street and small on the route, where City Hall and
the paving fill the view. Single views ranged from 3.1 ms faster to 1.0 ms
slower.

Three full walks per build with 8.5 s legs, Chrome under Xvfb at 1280 × 720:

| Build | Mean FPS | Walking p95 | Peak calls | Peak triangles |
| --- | ---: | ---: | ---: | ---: |
| One mesh | 33.8, 37.4, 40.1 | 49.9, 33.4, 33.4 ms | 60 | 241,433 |
| 50 m cells | 38.9, 38.9, 38.1 | 33.4, 33.4, 33.4 ms | 89 | 223,504 |

The first walk followed a slow cold load. Without it the mean FPS is the same,
so the split frees GPU time but does not raise the frame rate on this route.
In every run the first leg met an obstacle after 7 m, under the 10 m the
benchmark expects, so its overhead, reset and resize checks did not run.

Tried in the same scene and left out, because any gain was within the noise of
single-render samples: a diffuse material or no normal map on far cells, a depth
pre-pass, drawing the ground last, and a normal map in place of the paving's
bump map.

## Sky shading

Added 23 December 2026 as a setting, off by default: ambient light and
reflections dim where buildings hide the sky
([how it works](ARCHITECTURE.md#sky-shading)). Same laptop, views and
GPU timing as in the previous section, one run per time of day with the final
volume, evening through the bloom chain:

| Time | Route, off → on | Street, off → on |
| --- | ---: | ---: |
| Noon | 9.6 → 10.6 ms | 11.3 → 12.2 ms |
| Golden | 16.2 → 16.8 ms | 11.1 → 11.2 ms |
| Dusk | 11.8 → 12.3 ms | 9.5 → 9.8 ms |

The clock of the GPU varied between runs, so compare only within a row. At
noon the shading takes back about what the 50 m cells saved, so it stays off
until City Hall has its detail.

Three walks per cell with 5 s legs, the same build with the shading off and on,
in alternating order. Eight of the twelve walks began with a stall of 2.8 to
3.4 s, on or off, and builds from before the shading stall the same way. It
distorts the mean FPS, so the table counts drawn frames per walk:

| Time | Off | On |
| --- | ---: | ---: |
| Noon | 684, 730, 787 | 669, 717, 845 |
| Golden | 687, 778, 803 | 714, 755, 807 |

The difference is within the noise. Dusk was not walked.

- The file is 284 KB. Rounding the values to 64 levels halved it; delta
  coding before gzip saved only 5% more.
- A 2 m grid is a quarter of the size but nearly loses the effect.
- A shader branch on a uniform cost as much switched off as on, so the setting
  compiles the materials again without the shading.

## UHD 620 audit before adding detail

[26 December 2026 report and samples](performance/audits/2026-12-26-uhd620/README.md)
