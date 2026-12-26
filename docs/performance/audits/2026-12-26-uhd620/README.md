# UHD 620 audit before adding detail

On 26 December 2026 the Vite production build of `d1de6ab` ran locally
on the Core i7-8550U, Intel UHD 620, Chrome 159, Xvfb, ANGLE/Mesa OpenGL ES,
1280 × 720 at DPR 1. The Intel renderer was verified in each run.
The drawing callbacks below are a proxy for presentation. Xvfb can add
substantial composition overhead, as shown in the [earlier traces](../../../PERFORMANCE.md#chrome-frame-preparation-and-presentation).
Background load varied considerably on this eight-thread machine.
These runs do not establish a regression or predict desktop full-screen FPS.

**Adaptive walk.** Between the two profiler runs, the existing
`walk-bench.cjs` ran four 8.5 s legs at noon. It recorded 39.1 FPS,
33.4 ms p95, one 133.3 ms gap, 89 peak calls, 223,504 peak submitted
triangles and zero idle frames in two seconds. This agrees with the
[50 m cell walks](../../../PERFORMANCE.md#surrounding-buildings-in-50-m-cells). It narrowly
missed the strict p95 target. The route assertion failed again at the
end because the first leg moved 7.2 m from (−28.26, −55.83) to
(−26.92, −48.74), below the required 10 m. Reset, map and resize checks
did not run. No render scale was recorded by this script.

**Fixed route.** The [automatic profiler](../../../PERFORMANCE.md#profile-a-real-machine)
uses a 1201 × 650 drawing buffer here, without adaptation. It covers
both fountains, the opening view and the park. Its path, instrumentation
and load differ from the input benchmark, so subtracting the two FPS
figures cannot isolate the benefit of adaptive resolution.
[First report](profile-uhd620-26-1.json.gz) and
[repeat](profile-uhd620-26-2.json.gz) contain the individual samples.
Times are milliseconds. The last column counts the fewest frames in a
trailing second ending at a recorded frame after the first second.

| Run | Light | FPS | Interval p95 | GPU mean / p95 | CPU mean / p95 | Gaps >100 ms | Worst second |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | noon | 18.8 | 83.4 | 20.35 / 39.17 | 4.91 / 11 | 16 | 11 |
| 1 | golden | 17.7 | 83.4 | 21.79 / 43.91 | 7.22 / 14.1 | 17 | 9 |
| 1 | dusk | 26.4 | 83.2 | 13.05 / 20.76 | 4.33 / 11.9 | 30 | 7 |
| 2 | noon | 26.9 | 66.6 | 12.22 / 17.75 | 3.73 / 9.1 | 5 | 12 |
| 2 | golden | 27.8 | 66.7 | 13.46 / 20.53 | 4.65 / 13 | 19 | 9 |
| 2 | dusk | 37.1 | 33.4 | 11.05 / 17.29 | 2.67 / 3.8 | 0 | 26 |

The repeat improved in every light. One-minute system load was around
17 at the end of the first run and 6 shortly after the repeat. In the
first golden opening view GPU p95 reached 59.1 ms. On the repeat it
fell to 20.7 ms. Conversely the repeat at the New Fountain at golden
hour ran at 12.6 FPS despite GPU p95 of 23.2 ms. GPU work alone cannot
explain the intervals. Check scheduling and presentation before
lowering quality. There is no demonstrated 30 FPS floor.

**Scene inventory.** Counting each mesh in `createWorld(scene.json)`
once, multiplying index or position count divided by three by instance
count, gives 261,621 triangles across 124 meshes before culling. Garden
rail posts alone account for 62,370 (693 × 90), three square tree batches
for 43,504, City Hall facade relief for 6,986, tower for 9,025, roof for
1,488 and Jovan Nenad for 5,468. These are inventory counts, not frame
costs. First test hiding posts and trees separately on identical cameras.
If GPU savings exceed repeat noise, split instances by garden segment
and use simpler distant posts and crowns. Check silhouettes, flicker,
calls and shadows. Avoid a separate draw per post.

## What changed before this audit

These are historical comparisons on the linked routes. Savings overlap.

| Change | Evidence and consequence |
| --- | --- |
| [Front-to-back relief](../../../PERFORMANCE.md#front-to-back-facade-layers) | GPU mean fell 28% across the route and 59% near City Hall. Preserve the order when adding layers. |
| [Evening effects](../../../PERFORMANCE.md#time-of-day-and-the-effect-chain) | SMAA replaced a multisampled half-float target that cost 7–9 ms on UHD 620. Keep direct noon rendering. |
| [Warm-up](../../../PERFORMANCE.md#bloom-flashes-and-first-view-stalls) | The first turn went from six texture and twenty buffer uploads to zero in the tested pass. Recheck when streaming detail. |
| [Adaptive resolution](../../../PERFORMANCE.md#changes) | Motion can fall to 55% linear scale. Record actual buffer dimensions alongside FPS. |
| [Evening pixel limit](../../../PERFORMANCE.md#after-the-limit) | At 2.9 MP in motion, golden full screen rose from 42.6 to 59 FPS on Iris Xe. The UHD test here is below the limit. |
| [Water bounds](../../../PERFORMANCE.md#blue-fountain-bounds-at-the-opening-view) | Out-of-view animations fell from 242 to 62 across 8,880 views while restoring water at the edge. |
| [50 m cells](../../../PERFORMANCE.md#surrounding-buildings-in-50-m-cells) | About 10% less street GPU time, little route FPS change. Peak walk calls rose from 60 to 89. |
| [Sky shading](../../../PERFORMANCE.md#sky-shading) | Added 0.5–1 ms on the tested route. Keep optional. |

## Reproduction and decision

Serve the walk from a local Vite production build over loopback. Use
[the Intel environment](../../../PERFORMANCE.md#client-refactor-check)
with Chrome on Xvfb, a 1920 × 1080 virtual display and 1280 × 720 viewport.
Run Auto walk in a window, then the input script with WALK_STEP_MS=8500
and XVFB_SESSION=1, then repeat Auto walk. Use fresh Chrome sessions.
The [input summary](adaptive.json) transcribes the logged WALK result.
Its cold loads used a plain local HTTP server without throttling or gzip.
No per-render samples survived for that script. Both profiler files retain
all rows. Power state and thermal conditions were unrecorded.

**Decision — baseline incomplete.** Keep Three.js/WebGL 2 and prioritize
[stage 1](../../PLAN.md). The adaptive mean misses the new 40 FPS target.
No run establishes the full [budget](../../README.md). The repeated
synthetic runs cannot certify desktop performance. No alternative engine
or new content was timed.
