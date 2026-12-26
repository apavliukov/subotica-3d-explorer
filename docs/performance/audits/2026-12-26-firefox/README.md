# Firefox input under Xvfb

[Issue 2](https://github.com/apavliukov/subotica-3d-explorer/issues/2), step 1.4.
Does the existing Playwright input test work in Firefox with pointer lock
and zero settled idle draws?

Production c5661c0, index-DrQtt1hp.js, scene SHA-256
`38b709cf5c72c432071a156df4e410e664ae5b45dc8b3ed7f25c2a4f3fd47e09`.
Linux, Xvfb, Firefox 156.0 (Playwright revision 1553), renderer
`llvmpipe, or similar`. The system Snap reported 161.0 outside the sandbox.
The test used the matching Playwright download in a project-local cache.
Default scene, DPR 1, 480 × 400 viewport, 449 × 498 street buffer at
scale 1. The canvas extends below the viewport.

From the repository root, serve the output on loopback in a separate shell
with `python3 -m http.server 18086 --bind 127.0.0.1 -d build/bench/firefox-dist`
after building and before running the test.

```sh
(cd site && node_modules/.bin/vite build --outDir ../build/bench/firefox-dist)
export PLAYWRIGHT_PACKAGE="$(npm root -g)/@playwright/cli/node_modules/playwright"
export PLAYWRIGHT_BROWSERS_PATH="$PWD/build/bench/pw"
node "$PLAYWRIGHT_PACKAGE/cli.js" install firefox
WALK_BROWSER=firefox WALK_RESULT=build/bench/ff1 XVFB_SESSION=1 \
VW=480 VH=400 WALK_STEP_MS=600000 \
flock -n -E 75 build/bench/lock xvfb-run -a -s "-screen 0 1920x1080x24" \
node site/scripts/walk-bench.cjs
```

[Log](run.txt), [frames](run.json.gz), [street](ff1-firefox-street.png)
and [overhead](ff1-firefox-overhead.png). Exit 0. First draws in three
fresh contexts took 13,285, 3,985 and 3,990 ms. The third context recorded
zero frames in two idle seconds. All four south-v2 legs retained capture
and ended within 0.06 m of target at logged precision (161/160/160/160
frames). Release, reset, overhead, resize, return and page error checks passed.

Keep the harness. The raw 3.3 FPS summary includes a 2,712 ms initial gap
across idle because clearing samples preserves the previous draw timestamp.
Exclude that gap from walking comparisons. This functional trial provides
no desktop, UHD 620, default timeout or warm budget verdict. Power, load
and GPU timings were not recorded. Repeat on the reference desktop.

## Offline replay of walking intervals

Run `node --test site/test/walk-summary.test.js` from the repository root.
The input harness now counts intervals between walking frames. The first
frame retains its draw and triangle counts. Later leg boundaries still
count toward timing. The archived JSON and paired profiler are unchanged.

| Metric | Archived | Replayed |
| --- | ---: | ---: |
| Frames | 641 | 641 |
| Mean FPS | 3.3 | 3.4 |
| p95 (ms) | 373.6 | 373.5 |
| Maximum (ms) | 2712.3 | 1600.8 |
| Intervals over 100 ms | 640 | 639 |

The replay used 640 intervals. Peak calls remained 63 and peak triangles
185,169. Synthetic tests cover first-frame peaks, a stall at a leg boundary,
empty and single-frame walks and an initial null interval. This correction
changes reporting only and adds no hardware coverage.
