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
and 12.24 ms GPU time. See the timing breakdown below.

Keep tracing opt-in. The warm interval budget was missed. Trace overhead
and virtual display compositing limit interpretation. No desktop
presentation claim or paired rendering decision follows from this test.

## Warm row 2349

Offline replay of the same trace uses the zero-based mark `walk:1:2349`
at 36080419816 µs as time zero. Subtract that value from event `ts`
and divide by 1000 for the offsets below. Nested and parallel spans overlap.

| Thread | Event | Start (ms) | Duration (ms) |
| --- | --- | ---: | ---: |
| Viz 245812 | Display::DrawAndSwap | -162.355 | 160.733 |
| Renderer compositor 245857 | ExternalBeginFrameSource::OnBeginFrame | -162.318 | 0.091 |
| Main 245833 | FireAnimationFrame containing row 2348 | -144.617 | 2.094 |
| Main | LayerTreeHost::DoUpdateLayers | -142.063 | 60.140 |
| Main | GLES2::ReadPixels inside layer update | -138.731 | 32.489 |
| Renderer compositor | ProxyImpl::Commit | -76.576 | 0.158 |
| Viz | SoftwareRenderer::SwapBuffers | -3.249 | 0.020 |
| Renderer compositor | Next ExternalBeginFrameSource::OnBeginFrame | -0.902 | 0.289 |
| Renderer compositor | SendBeginMainFrame (flow start) | -0.643 | — |
| Main | FireAnimationFrame containing row 2349 | -0.071 | 7.860 |

The profiler clock advanced 166.7 ms while wait fell from 35.2 to
13.0 ms. The marks were 144.539 ms apart and callback dispatches
144.546 ms apart. The earlier main frame task ended at -78.054 ms.
Only 0.572 ms elapsed from the next send to callback dispatch.

Consecutive software swaps started 163.366 ms apart. Chrome's
AnimationFrame::Presentation markers were 164.900 ms apart (-166.337
to -1.437 ms). The long Viz draw began before row 2348 and spent
158.867 ms in DirectRenderer::DrawFrame. Its two render passes took
99.852 and 58.883 ms. The enclosing DrawAndSwap recorded only 29.413 ms
of thread CPU time (`tdur`), close to the preceding draw's 31.694 ms
over 35.245 ms elapsed.

The gap coincides with delayed software drawing and a 161.416 ms
interval between external frame signals. The swap call itself was short.
The trace cannot separate scheduling delays from blocking or establish
physical scanout. Keep the miss and check the desktop compositor path
before attributing desktop stalls to scene cost.

## Offline comparison check

[Trace replay](../../../../scripts/performance/trace_gap.py) matched the
manual timeline above on trace-ha6f8fok. It selected warm row 2349,
recovered the 144.539 ms mark separation, 160.733 ms draw and 0.020 ms
software swap. An additional 0.091 ms callback began at -142.518 ms.
Use the callbacks containing the two marks for dispatch spacing.
