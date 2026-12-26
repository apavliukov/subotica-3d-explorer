# Xvfb comparison of identical bundles

[Issue 2](https://github.com/apavliukov/subotica-3d-explorer/issues/2), stage 1.3.
Can the default benchmark complete both modes and distinguish noisy pairs
from confirmed regressions? Both sides used a076c26 with the shared profiler
under development. The [manifest](manifest.json) records the dirty candidate,
scene digest, six matching JS digests, AC power and load at each boundary.

```sh
XVFB_SESSION=1 xvfb-run -a -s "-screen 0 1920x1080x24" make benchmark BASE=a076c26
```

Ubuntu 26.04.1 LTS, i7-8550U, Intel UHD 620 via ANGLE Mesa OpenGL ES 3.2,
Chrome 159, Xvfb, 16.7 ms refresh, 1280 × 720 viewport at DPR 1. Fixed
buffer 1201 × 650. Adaptive dimensions vary by frame. Classic-v1 ran
about 50.4 s per pass, first then warm for noon, golden hour and dusk.
GTAO off, lens on except at noon. Control preceded candidate in each mode.

| Mode | Control export | Candidate export |
| --- | --- | --- |
| Fixed | [Rows](window-fixed-1-control.json.gz) | [Rows](window-fixed-1-candidate.json.gz) |
| Adaptive | [Rows](window-adaptive-1-control.json.gz) | [Rows](window-adaptive-1-candidate.json.gz) |

The [section report](report.md) and [full metrics and deltas](report.json.gz)
cover five sections and the whole route for each pass. Independent checks
of frame counts, FPS, interval p95 and paired deltas matched all 72 rows.
Replaying the decompressed profiles reproduced both reports byte for byte.

**Keep the comparison workflow for diagnostics.** 57 rows triggered watch
flags. One pair cannot confirm a regression. All 36 warm candidate rows
missed budget. Whole-route p95 was 33.4 ms except for fixed noon at
50.1 ms, where FPS fell from 43.2 to 30.2 and the floor from 39 to 14.
Adaptive dusk rose from 47.1 to 48.6 FPS while mean scale fell from
0.773 to 0.603. The adaptive noon control had two gaps over 100 ms.

No rendering change or acceptance decision. Desktop presentation, input,
visual parity, idle, pause, map, startup, memory, uploads, temperature and
repeatability remain unverified here. Test the regression exit path with
controlled replay before relying on it for version comparisons.
