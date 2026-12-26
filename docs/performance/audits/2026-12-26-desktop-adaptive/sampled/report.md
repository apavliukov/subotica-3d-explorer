# Walking benchmark

Rows: regressions 0, alerts 21, misses 18, unknown 0

Control dc40b95eac3fa893b397a6bc496786c5cd832194 → candidate 6cc0b4845c29ab5149cc4934f812dc03abfa545a
Route classic-v1. Pairs per configuration: 1. Medians shown as control → candidate.

Watch = paired loss above 5%. Regression = repeated loss beyond control spread.
Budget applies to warm passes. First passes are diagnostic.

## window / adaptive

ANGLE (Intel, Mesa Intel(R) UHD Graphics 620 (KBL GT2), OpenGL ES 3.2)

| Pass | Light | Section | FPS | Floor | p95 ms | GPU p95 ms | CPU mean ms | >100 ms | Scale | Findings |
|---|---|---|---|---|---|---|---|---|---|---|
| first | noon | New Fountain, standing | 49.5 → 40.6 | 47.0 → 39.0 | 33.4 → 33.4 | 14.2 → 14.7 | 1.8 → 2.3 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, gpuMean, cpuMean |
| first | noon | New Fountain to Blue Fountain | 41.4 → 34.2 | 37.0 → 17.0 | 33.4 → 50.1 | 14.9 → 14.0 | 2.4 → 3.5 | 0.0 → 1.0 | 1.000 → 0.683 | watch fps, floor, p95, cpuMean, stalls, p99, scale, pixels |
| first | noon | Blue Fountain, standing | 41.8 → 46.0 | 37.0 → 33.0 | 33.4 → 33.4 | 14.0 → 9.5 | 2.1 → 2.1 | 0.0 → 0.0 | 1.000 → 0.550 | watch floor, p99, scale, pixels |
| first | noon | Opening view, standing | 39.4 → 48.6 | 38.0 → 44.0 | 33.4 → 33.4 | 15.5 → 11.7 | 2.7 → 2.4 | 0.0 → 0.0 | 1.000 → 0.593 | watch scale, pixels |
| first | noon | Park to Strossmayerova | 41.9 → 51.1 | 19.0 → 46.0 | 50.0 → 33.4 | 11.9 → 10.4 | 2.4 → 1.8 | 0.0 → 0.0 | 0.727 → 0.744 | — |
| first | noon | Entire route | 42.2 → 43.9 | 19.0 → 17.0 | 33.4 → 33.4 | 14.4 → 12.8 | 2.3 → 2.3 | 0.0 → 1.0 | 0.896 → 0.715 | watch floor, stalls, scale, pixels |
| warm | noon | New Fountain, standing | 44.1 → 47.9 | 36.0 → 46.0 | 33.4 → 33.4 | 12.5 → 12.1 | 2.0 → 1.8 | 0.0 → 0.0 | 0.808 → 0.808 | budget p95 |
| warm | noon | New Fountain to Blue Fountain | 46.5 → 47.4 | 40.0 → 42.0 | 33.4 → 33.4 | 13.0 → 12.3 | 2.2 → 2.2 | 0.0 → 0.0 | 0.808 → 0.808 | budget p95 |
| warm | noon | Blue Fountain, standing | 47.8 → 47.2 | 45.0 → 42.0 | 33.4 → 33.4 | 12.3 → 12.0 | 1.9 → 2.0 | 0.0 → 0.0 | 0.808 → 0.808 | watch floor / budget p95 |
| warm | noon | Opening view, standing | 44.9 → 42.4 | 44.0 → 36.0 | 33.4 → 33.4 | 13.9 → 14.1 | 2.4 → 2.6 | 0.0 → 0.0 | 0.808 → 0.808 | watch fps, floor, cpuMean / budget p95 |
| warm | noon | Park to Strossmayerova | 49.8 → 49.9 | 40.0 → 46.0 | 33.4 → 33.4 | 11.1 → 10.7 | 1.7 → 1.8 | 0.0 → 0.0 | 0.808 → 0.808 | budget p95 |
| warm | noon | Entire route | 47.5 → 47.9 | 36.0 → 36.0 | 33.4 → 33.4 | 12.6 → 12.3 | 2.0 → 2.0 | 0.0 → 0.0 | 0.808 → 0.808 | budget p95 |
| first | golden | New Fountain, standing | 44.3 → 42.9 | 43.0 → 38.0 | 33.4 → 33.4 | 13.7 → 13.7 | 2.7 → 2.8 | 0.0 → 0.0 | 0.808 → 0.808 | watch floor |
| first | golden | New Fountain to Blue Fountain | 43.4 → 43.6 | 40.0 → 40.0 | 33.4 → 33.4 | 14.3 → 14.2 | 3.0 → 3.0 | 0.0 → 0.0 | 0.808 → 0.808 | — |
| first | golden | Blue Fountain, standing | 44.8 → 45.1 | 43.0 → 42.0 | 33.4 → 33.4 | 13.3 → 13.5 | 2.6 → 2.6 | 0.0 → 0.0 | 0.808 → 0.808 | — |
| first | golden | Opening view, standing | 41.6 → 40.4 | 40.0 → 36.0 | 33.4 → 33.4 | 15.4 → 14.7 | 3.1 → 3.3 | 0.0 → 0.0 | 0.808 → 0.808 | watch floor, cpuMean |
| first | golden | Park to Strossmayerova | 46.2 → 45.6 | 43.0 → 38.0 | 33.4 → 33.4 | 12.9 → 12.7 | 2.4 → 2.5 | 0.0 → 0.0 | 0.808 → 0.808 | watch floor |
| first | golden | Entire route | 44.5 → 44.1 | 40.0 → 36.0 | 33.4 → 33.4 | 14.0 → 13.8 | 2.7 → 2.8 | 0.0 → 0.0 | 0.808 → 0.808 | watch floor |
| warm | golden | New Fountain, standing | 43.1 → 45.5 | 37.0 → 43.0 | 33.4 → 33.4 | 14.0 → 13.6 | 2.5 → 2.5 | 0.0 → 0.0 | 0.808 → 0.808 | budget p95 |
| warm | golden | New Fountain to Blue Fountain | 42.3 → 43.1 | 37.0 → 38.0 | 33.4 → 33.4 | 14.6 → 14.2 | 2.9 → 2.9 | 0.0 → 0.0 | 0.808 → 0.808 | budget p95 |
| warm | golden | Blue Fountain, standing | 43.6 → 41.4 | 41.0 → 33.0 | 33.4 → 33.4 | 14.1 → 13.4 | 2.6 → 3.1 | 0.0 → 0.0 | 0.808 → 0.725 | watch fps, floor, cpuMean, scale, pixels / budget p95 |
| warm | golden | Opening view, standing | 41.7 → 48.2 | 39.0 → 40.0 | 33.4 → 33.4 | 15.3 → 11.9 | 3.2 → 2.9 | 0.0 → 0.0 | 0.808 → 0.584 | watch scale, pixels / budget p95 |
| warm | golden | Park to Strossmayerova | 38.7 → 50.0 | 24.0 → 43.0 | 33.5 → 33.4 | 11.7 → 11.3 | 3.2 → 2.3 | 0.0 → 0.0 | 0.576 → 0.668 | budget p95 |
| warm | golden | Entire route | 41.1 → 46.3 | 24.0 → 33.0 | 33.4 → 33.4 | 14.3 → 13.4 | 3.0 → 2.6 | 0.0 → 0.0 | 0.724 → 0.720 | budget p95 |
| first | dusk | New Fountain, standing | 52.1 → 45.9 | 50.0 → 44.0 | 33.4 → 33.4 | 10.0 → 12.8 | 2.1 → 2.4 | 0.0 → 0.0 | 0.593 → 0.794 | watch fps, floor, gpuMean, gpuP95, cpuMean |
| first | dusk | New Fountain to Blue Fountain | 49.2 → 46.5 | 42.0 → 43.0 | 33.4 → 33.4 | 11.4 → 12.9 | 2.5 → 2.6 | 0.0 → 0.0 | 0.648 → 0.794 | watch fps, gpuMean, gpuP95, cpuMean |
| first | dusk | Blue Fountain, standing | 50.0 → 48.0 | 49.0 → 46.0 | 33.4 → 33.4 | 11.2 → 12.0 | 2.2 → 2.4 | 0.0 → 0.0 | 0.693 → 0.794 | watch floor, gpuP95, cpuMean |
| first | dusk | Opening view, standing | 47.0 → 44.3 | 45.0 → 43.0 | 33.4 → 33.4 | 13.0 → 13.7 | 2.7 → 2.9 | 0.0 → 0.0 | 0.693 → 0.794 | watch fps, gpuMean, gpuP95, cpuMean |
| first | dusk | Park to Strossmayerova | 50.7 → 47.6 | 48.0 → 41.0 | 33.4 → 33.4 | 10.8 → 11.6 | 2.1 → 2.3 | 0.0 → 0.0 | 0.702 → 0.794 | watch fps, floor, gpuP95, cpuMean |
| first | dusk | Entire route | 49.9 → 46.8 | 42.0 → 41.0 | 33.4 → 33.4 | 11.5 → 12.7 | 2.3 → 2.5 | 0.0 → 0.0 | 0.672 → 0.794 | watch fps, gpuP95, cpuMean |
| warm | dusk | New Fountain, standing | 48.5 → 47.9 | 47.0 → 46.0 | 33.4 → 33.4 | 12.0 → 12.2 | 2.2 → 2.4 | 0.0 → 0.0 | 0.748 → 0.794 | budget p95 |
| warm | dusk | New Fountain to Blue Fountain | 46.3 → 46.2 | 40.0 → 43.0 | 33.4 → 33.4 | 12.7 → 13.0 | 2.6 → 2.6 | 0.0 → 0.0 | 0.748 → 0.794 | budget p95 |
| warm | dusk | Blue Fountain, standing | 46.3 → 47.6 | 43.0 → 46.0 | 33.4 → 33.4 | 12.1 → 12.1 | 2.4 → 2.4 | 0.0 → 0.0 | 0.748 → 0.794 | budget p95 |
| warm | dusk | Opening view, standing | 46.2 → 44.6 | 44.0 → 43.0 | 33.4 → 33.4 | 13.3 → 13.5 | 2.8 → 2.9 | 0.0 → 0.0 | 0.748 → 0.794 | budget p95 |
| warm | dusk | Park to Strossmayerova | 48.5 → 46.9 | 45.0 → 35.0 | 33.4 → 33.4 | 11.5 → 11.6 | 2.2 → 2.4 | 0.0 → 0.0 | 0.756 → 0.791 | watch floor, cpuMean / budget p95 |
| warm | dusk | Entire route | 47.4 → 46.6 | 40.0 → 35.0 | 33.4 → 33.4 | 12.4 → 12.8 | 2.4 → 2.5 | 0.0 → 0.0 | 0.751 → 0.793 | watch floor, cpuMean / budget p95 |
