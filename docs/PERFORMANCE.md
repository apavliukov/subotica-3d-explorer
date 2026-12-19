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
