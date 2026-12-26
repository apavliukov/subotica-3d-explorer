# Fixed window on the UHD 620 desktop

[Issue 2](https://github.com/apavliukov/subotica-3d-explorer/issues/2), step 1.4.
Does the walk sustain the [quiet blank canvas](../2026-12-26-blank/README.md#intel-uhd-620-on-the-desktop)
cadence? Run `make benchmark MODES=fixed` on the XWayland desktop with
Chrome 159, ANGLE Mesa Intel UHD 620 OpenGL ES 3.2, DPR 1, 1280 × 720,
16.7 ms refresh. Classic-v1, first and warm per light, GTAO off, lens
except at noon. The [manifest](manifest.json) confirms identical bundles
and scene, AC throughout and one-minute load 2.74 → 4.50 → 4.46.
Mutter idle advanced from 207.975 to 864.977 s in 657 s.

All 11,903 [control](window-fixed-1-control.json.gz) and 11,944
[candidate](window-fixed-1-candidate.json.gz) frames used scale 1 and
1201 × 650. Offline replay reproduced the [report](report.md) and
[metrics](report.json.gz) byte for byte. Independent checks of frame count,
FPS, p95, gaps over 100 ms and worst trailing second using binary search
matched both sides of all 36 rows.

| Warm pass | FPS | Worst second | p95 ms | >35 ms | >100 ms | GPU p95 ms | CPU mean ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Blank reference | 59.81 | 52 | 16.8 | 3 | 0 | unknown | 0.025 |
| Noon control | 39.81 | 14 | 33.4 | 64 | 1 | 15.21 | 2.29 |
| Noon candidate | 40.97 | 15 | 33.4 | 36 | 1 | 14.16 | 2.25 |
| Golden control | 37.58 | 32 | 33.4 | 19 | 0 | 17.15 | 2.89 |
| Golden candidate | 38.34 | 31 | 33.4 | 15 | 0 | 16.66 | 2.90 |
| Dusk control | 39.50 | 32 | 33.4 | 10 | 0 | 16.02 | 2.68 |
| Dusk candidate | 40.02 | 34 | 33.4 | 6 | 0 | 15.34 | 2.68 |

The noon control gap ended at 24.5471 s at Blue Fountain (116.8 ms).
The candidate gap ended at 0.1001 s at New Fountain (100.1 ms).
All six warm walks exceeded the 33.3 ms p95 ceiling despite low aggregate
CPU and GPU times. The blank control had a lighter background load.
Trace presentation separately before attributing these gaps to a cause.

Keep as a desktop reference. All 18 warm candidate rows missed budget.
Twelve rows raised watches across both phases. One identical-bundle pair
cannot establish regression. No rendering change, visual comparison,
cold startup, memory, upload, interaction, idle or thermal test here.

## Warm noon gaps

Offline check of the two recordings above, using zero-based rows from
`runs[1]`. [Render](../../../../site/src/main.js#L855) measures the interval
between animation frame timestamps ending at the current row.
[Profiler](../../../../site/src/profile/profiler.js#L333) records elapsed
callback work on that row. The [GPU timer](../../../../site/src/profile/gpu-timer.js)
writes a delayed result back to the originating draw. Neither measures
presentation. Approximate callback start in milliseconds relative to
the first timestamp is `t + wait`. Subtract consecutive starts for Δ start.
All times below are in ms.

| Side | Row | t | Interval | Wait | CPU | GPU | Start | Δ start |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Control | 962 | 24330.3 | 66.8 | 7.5 | 11.0 | 15.56 | 24337.8 | 57.0 |
| Control | 963 | 24430.3 | 100.0 | 14.9 | 9.4 | 12.97 | 24445.2 | 107.4 |
| Control | 964 | 24547.1 | 116.8 | 15.9 | 10.9 | 12.89 | 24563.0 | 117.8 |
| Control | 965 | 24613.7 | 66.6 | 13.4 | 5.0 | 17.02 | 24627.1 | 64.1 |
| Candidate | 0 | 0 | — | 81.6 | 4.5 | 13.35 | 81.6 | — |
| Candidate | 1 | 100.1 | 100.1 | 14.7 | 7.3 | 8.63 | 114.8 | 33.2 |
| Candidate | 2 | 166.8 | 66.7 | 9.0 | 7.9 | 12.77 | 175.8 | 61.0 |
| Candidate | 3 | 216.8 | 50.0 | 13.4 | 8.6 | 13.75 | 230.2 | 54.4 |

At Blue Fountain, row 963 finished measured CPU work about 108.4 ms
before row 964 began. Row 964's own CPU time falls after that gap.
Two Long Animation Frame entries began at 24401.3 and 24499.7 and lasted
56.3 and 74.4 ms with zero reported blocking time. Draw counts stayed
at 46 calls and 147,244 triangles across these four rows.

At New Fountain, wait fell by 66.9 ms after the first sample. The largest
callback start separation in the entire candidate warm noon pass was
92.9 ms at row 7. The four rows shown held at 48 calls and 147,305
triangles. No long frames were saved. The [recorder](../../../../site/src/profile/recorder.js#L134)
excludes entries starting before the first timestamp.

Keep both interval misses. To test for visible stalls, capture a separate
Chrome trace starting before the warm pass. Align callback dispatch and
main-thread tasks with compositor frame requests, GPU submissions, swaps
and presentation feedback where available. Check the first callback delay
separately from mid-pass gaps. These profiles alone cannot establish
display timing or distinguish scheduling delays from pipeline backpressure.
