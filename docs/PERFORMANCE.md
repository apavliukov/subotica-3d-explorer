# P0.6 walk benchmark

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
