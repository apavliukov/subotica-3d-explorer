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
