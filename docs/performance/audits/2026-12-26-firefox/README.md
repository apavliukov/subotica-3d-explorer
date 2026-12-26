# Firefox input on Xvfb and desktop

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

## Desktop Wayland

Production dc40b95, index-D_4geiva.js, same scene hash and Playwright
Firefox 156.0 as above. Linux i7-8550U on AC, active unlocked GNOME.
Build and serve as above using ff-desktop-dist and port 18186. Keep
the two Playwright exports and use the desktop session environment.

```sh
MOZ_ENABLE_WAYLAND=1 POINTER_OZONE=wayland WALK_BROWSER=firefox \
WALK_URL=http://127.0.0.1:18186/ WALK_RESULT=build/bench/ffd \
flock -n -E 75 build/bench/lock node site/scripts/walk-bench.cjs
```

[Log](ffd.txt), [frames](ffd.json.gz), [street](ffd-firefox-street.png),
[overhead](ffd-firefox-overhead.png). WebGL reported the generic
`Intel(R) HD Graphics 400, or similar`. During walking the test Firefox
processes opened renderD128 (8086:5917). Their [DRM counters](ffd-drm.txt)
showed render work on i915 at 0000:00:02.0, identified by lspci as UHD
620. Duplicate descriptors share counters. No per-frame GPU timings.

Exit 0 with default 15 s per leg. First draws took 2627, 1811 and
1928 ms. Two idle seconds drew zero frames. All waypoints, capture,
release, reset, overhead, resize, return and page error checks passed.
1280 × 720 DPR 1, 1201 × 650 buffer at scale 1 throughout walking.
Exclude only the first interval as in the replay above.

| Leg | Frames | FPS | p95 ms | Max ms | Over 100 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| W | 465 | 55.3 | 17.2 | 233.5 | 2 |
| S | 451 | 53.8 | 33.1 | 266.9 | 2 |
| W | 459 | 50.6 | 33.3 | 383.2 | 3 |
| S | 468 | 53.9 | 17.2 | 299.5 | 3 |
| All | 1843 | 53.4 | 17.3 | 383.2 | 10 |

30 of 1842 intervals exceeded 35 ms. [Chrome on Intel under Xvfb](../2026-12-26-input/README.md#uhd-620-under-xvfb)
also drew zero idle frames and had 49.5 FPS, p95 33.4 ms and no gaps
over 100 ms. Browser, display and build differ. Firefox under Xvfb
used software rendering and a smaller viewport.

**Pacing inconclusive.** One-minute load rose from 2.73 to 3.16.
Mutter idle fell from 460.909 to 1.813 s over 51 s. The last reset
around 19:31:30.5 UTC coincided with saving frames and releasing
pointer lock. The two samples cannot distinguish automation from
external input or rule out earlier resets. Keep the functional result.
Sample idle during a repeat before attributing stalls. This input test
does not establish a warm budget or a browser ranking.
