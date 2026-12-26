# Fixed noon thermal loop under Xvfb

For [issue 2](https://github.com/apavliukov/subotica-3d-explorer/issues/2),
step 1.5, did sustained walking slow down over ten minutes?
One production build at 00d11c1 (index-CZIrONGs.js), scene SHA-256
38b709cf5c72c432071a156df4e410e664ae5b45dc8b3ed7f25c2a4f3fd47e09.
Desktop idle was only 74 s before launch. Use this as diagnostic evidence.

```sh
XVFB_SESSION=1 xvfb-run -a -s "-screen 0 1920x1080x24" make benchmark-thermal
```

Ubuntu 26.04.1, i7-8550U, Chrome 159, Mesa Intel UHD 620 via ANGLE
OpenGL ES 3.2. Xvfb :107, 16.7 ms refresh estimate, browser 1280 × 720,
DPR 1, fixed scale 1, walk buffer 1201 × 650, GTAO and lens off.
Classic-v1 recorded 607.559 s across 12 laps excluding timer drains.
All 62 [samples](conditions.jsonl) showed AC power. One-minute load
ranged from 1.87 to 5.48. Package temperature was 68–71 °C, with
medians of 68.5 and 71 °C for the first and last six samples.

## Results

Medians across complete warm laps, times in ms. No missing GPU timers.

| Laps | FPS | Worst second FPS | Interval p95 | GPU mean / p95 | CPU mean |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2–4 | 45.39 | 35 | 33.4 | 8.46 / 12.99 | 1.76 |
| 10–12 | 45.29 | 40 | 33.4 | 8.50 / 13.26 | 1.75 |

No sustained late slowdown is apparent. One run cannot rule out throttling.
Every lap missed the 33.3 ms p95 budget. Warm FPS ranged from 41.67 to
45.83. Laps 6 and 7 fell below the 30 FPS floor (22 and 6). All 15 warm
gaps over 100 ms occurred on lap 7 at Blue Fountain, 23.17–26.05 s,
peaking at 283.4 ms. First entry had 15 such gaps at the opening view,
27.45–31.33 s, peaking at 400.1 ms. The clusters began roughly five
minutes apart on different legs. Their cause remains unknown.

Keep desktop acceptance open. This single build did not compare visuals,
startup, memory, uploads, idle, pause or map behavior.

## Replay

The initial command saved the [profile](profile.json.gz) and
[manifest](manifest.json) in build/bench/thermal-svpficys then failed
with "Expected 1280 × 720 at DPR 1". Replay now checks the emulated screen
and separately requires a stable walk viewport with matching buffers.
The original rows replayed unchanged. Gzip integrity passed and replay
from the archive reproduced [thermal.json](thermal.json) byte for byte.
See [each lap and leg](laps.md).

```sh
dir=$(mktemp -d)
audit=docs/performance/audits/2026-12-26-thermal
gzip -dc "$audit/profile.json.gz" > "$dir/profile.json"
python3 scripts/performance/thermal.py "$dir"
cmp "$dir/thermal.json" "$audit/thermal.json"
```
