# Chrome trace smoke test under Xvfb

On 2026-12-26, `xvfb-run -a make benchmark-trace` captured a classic
fixed noon walk on 60645c4 with the diagnostic changes. The initial
sandbox attempt failed to bind loopback (trace-19pi7ls9). The retry
ran from 19:16:21 to 19:19:07 UTC on AC. One-minute load went from
2.42 to 2.69. Chrome 159.0.8154.112 reported Mesa Intel UHD Graphics
620 via ANGLE OpenGL ES 3.2. The browser viewport was 1280 × 720,
with a 1201 × 650 walk buffer. Display :107 was Xvfb.

Local evidence in `build/bench/trace-ha6f8fok` includes manifest.json,
profile.json and trace.json (482 MiB). The [alignment check](../../../../scripts/performance/trace_noon.py)
replayed every mark exactly once in order. For each pass the offset
is trace timestamp in ms minus the profiler's t and wait. The range
is the largest offset minus the smallest within that pass.

| Pass | Rows | Offset range (ms) | Mean FPS | p95 (ms) | Max (ms) | Over 100 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First | 2671 | 0.530 | 53.0 | 33.4 | 83.4 | 0 |
| Warm | 2549 | 0.811 | 50.5 | 33.4 | 166.7 | 1 |

The last first-pass mark preceded the first warm mark by 191.386 ms.
The trace contains FireAnimationFrame, Display::DrawAndSwap,
SoftwareRenderer::SwapBuffers and AnimationFrame::Presentation events.
Warm row 2349 at t = 46214.9 ms had 13 ms wait, 7.7 ms callback work
and 12.24 ms GPU time. The cause of the gap remains open.

Keep tracing opt-in. The warm interval budget was missed. Trace overhead
and virtual display compositing limit interpretation. No desktop
presentation claim or paired rendering decision follows from this test.
