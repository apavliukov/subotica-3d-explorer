# Xvfb keyboard and pointer smoke test

[Issue 2](https://github.com/apavliukov/subotica-3d-explorer/issues/2), step 1.1.
Can south-v2 reach four successive waypoints with pointer lock, and does
the harness still check interactions after a missed waypoint?

Production d34a547, index-DrQtt1hp.js, scene SHA-256
`38b709cf5c72c432071a156df4e410e664ae5b45dc8b3ed7f25c2a4f3fd47e09`.
Chrome 159.0.8154.112 on Linux, ANGLE Vulkan SwiftShader, Xvfb, DPR 1.
Default scene settings, three cold contexts per trial, two idle seconds
in the last context. No hardware budget verdict. The first sandbox launch
could not open sockets and produced no samples. The measurements used a
loopback server outside that sandbox.

Serve the production Vite output on 127.0.0.1:18086. Run each trial under
the benchmark lock, changing WALK_RESULT for each run. For the second
trial set VW=480, VH=400 and WALK_STEP_MS=600000.

```sh
PLAYWRIGHT_PACKAGE="$(npm root -g)/@playwright/cli/node_modules/playwright" \
WALK_RESULT=build/bench/window VW=1280 VH=720 WALK_STEP_MS=60000 \
CHROME_ARGS=--enable-unsafe-swiftshader XVFB_SESSION=1 \
flock -n -E 75 build/bench/lock xvfb-run -a -s "-screen 0 1920x1080x24" \
node site/scripts/walk-bench.cjs
```

## First trial, 1280 × 720

[Log](window.txt), [frames](window.json.gz), [street](window-street.png)
and [overhead](window-overhead.png). Exit 1. The 1201 × 650 buffer took
40 walking frames to cover 7.40 m before the 60 s timeout. All intervals
exceeded 100 ms. The simulation caps movement time at 50 ms per frame.
The script reported the missed 32 m target at its final failure assertion,
after pointer release, reset within 0.02 m per axis, map entry, resize
to 1024 × 640, map exit and the page error check all passed. No idle draws.

## Retry, 480 × 400

[Log](small.txt), [frames](small.json.gz), [street](small-street.png)
and [overhead](small-overhead.png). Exit 0. The 434 × 498 drawing buffer
extends below the viewport. All four legs retained capture and reached
their targets. At the recorded precision, x stayed at −28.26 m and z
alternated between −55.83 and −23.83 m. W/S/W/S recorded 163, 162, 164
and 162 frames. All subsequent interaction checks passed. No idle draws.

Keep south-v2 and the existing default timeout. This establishes functional
coverage on software rendering only. Both viewport and timeout changed,
so the retry cannot isolate their effects. Verify the default 15 s limit
on UHD 620. Pause and hidden-tab behavior remain untested here.

## UHD 620 under Xvfb

Production edb7b1b, index-BjUuWfG_.js, same scene hash as above. Linux,
i7-8550U on AC, Chrome 159.0.8154.112. Repeat the locked command above
with VW=1280, VH=720 and WALK_STEP_MS unset (15 s per leg). Use separate
output prefixes. Both runs used a 1201 × 650 buffer at DPR 1.

With CHROME_ARGS unset, Chrome chose Vulkan SwiftShader. One-minute load
rose from 1.75 to 5.75. Exit 1 after 3 m on leg one and the subsequent
interaction checks. Exclude this run from Intel results.
[Log](default.txt), [frames](default.json.gz), [street](default-street.png),
[overhead](default-overhead.png).

With `CHROME_ARGS="--ignore-gpu-blocklist --use-angle=gl-egl"`, ANGLE
reported Mesa Intel UHD Graphics 620 (KBL GT2), OpenGL ES 3.2. One-minute
load fell from 4.41 to 3.52. Exit 0.
[Log](uhd620.txt), [frames](uhd620.json.gz), [street](uhd620-street.png),
[overhead](uhd620-overhead.png).

All four south-v2 endpoints passed the capture check and replayed within
0.07 m of target at recorded precision. W/S/W/S drew 416, 414, 395 and
371 frames. Two idle seconds drew none. Release, reset, overhead entry,
resize, exit and page error checks passed. Keep the default timeout.

Excluding the initial 2599.9 ms idle gap, walking averaged 49.5 FPS with
a maximum gap of 100 ms. The 33.4 ms p95 exceeds the 33.3 ms target.
This single input smoke test cannot establish warm desktop performance.
