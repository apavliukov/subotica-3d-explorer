# Walking benchmark

Rows: regressions 0, alerts 29, misses 18, unknown 0

Control a0f7041d491ccff35db9694505daa286ebe541fa → candidate b2da961deabaf0c5c2346f851ba6ac32274b559d
Route classic-v1. Pairs per configuration: 1. Medians shown as control → candidate.

Watch = paired loss above 5%. Regression = repeated loss beyond control spread.
Budget applies to warm passes. First passes are diagnostic.

## window / adaptive

ANGLE (Intel, Mesa Intel(R) UHD Graphics 620 (KBL GT2), OpenGL ES 3.2)

| Pass | Light | Section | FPS | Floor | p95 ms | GPU p95 ms | CPU mean ms | >100 ms | Scale | Findings |
|---|---|---|---|---|---|---|---|---|---|---|
| first | noon | New Fountain, standing | 36.5 → 32.9 | 27.0 → 27.0 | 33.5 → 50.0 | 14.8 → 13.2 | 2.9 → 3.5 | 0.0 → 0.0 | 0.936 → 0.551 | watch fps, p95, cpuMean, scale, pixels |
| first | noon | New Fountain to Blue Fountain | 45.0 → 38.7 | 42.0 → 20.0 | 33.4 → 50.0 | 13.2 → 12.5 | 2.3 → 2.9 | 0.0 → 0.0 | 0.850 → 0.550 | watch fps, floor, p95, cpuMean, p99, scale, pixels |
| first | noon | Blue Fountain, standing | 46.2 → 53.0 | 44.0 → 49.0 | 33.4 → 33.4 | 12.8 → 9.5 | 2.0 → 1.8 | 0.0 → 0.0 | 0.850 → 0.574 | watch scale, pixels |
| first | noon | Opening view, standing | 41.6 → 49.2 | 36.0 → 46.0 | 33.4 → 33.4 | 14.1 → 12.2 | 2.7 → 2.2 | 0.0 → 0.0 | 0.850 → 0.691 | watch scale, pixels |
| first | noon | Park to Strossmayerova | 48.1 → 50.6 | 39.0 → 47.0 | 33.4 → 33.4 | 11.5 → 11.2 | 1.9 → 1.8 | 0.0 → 0.0 | 0.850 → 0.865 | — |
| first | noon | Entire route | 45.1 → 45.2 | 27.0 → 20.0 | 33.4 → 33.4 | 13.3 → 11.8 | 2.2 → 2.2 | 0.0 → 0.0 | 0.857 → 0.704 | watch floor, p99, scale, pixels |
| warm | noon | New Fountain, standing | 46.9 → 45.7 | 45.0 → 44.0 | 33.4 → 33.4 | 12.9 → 13.4 | 1.9 → 1.8 | 0.0 → 0.0 | 0.850 → 0.943 | budget p95 |
| warm | noon | New Fountain to Blue Fountain | 45.5 → 44.3 | 42.0 → 38.0 | 33.4 → 33.4 | 13.0 → 13.8 | 2.2 → 2.2 | 0.0 → 0.0 | 0.850 → 0.943 | watch floor, gpuP95 / budget p95 |
| warm | noon | Blue Fountain, standing | 46.4 → 46.0 | 45.0 → 44.0 | 33.4 → 33.4 | 12.7 → 13.1 | 2.0 → 1.9 | 0.0 → 0.0 | 0.850 → 0.943 | budget p95 |
| warm | noon | Opening view, standing | 42.5 → 42.6 | 40.0 → 41.0 | 33.4 → 33.4 | 14.3 → 14.8 | 2.5 → 2.4 | 0.0 → 0.0 | 0.850 → 0.943 | budget p95 |
| warm | noon | Park to Strossmayerova | 47.8 → 48.7 | 36.0 → 44.0 | 33.4 → 33.4 | 11.5 → 11.9 | 1.8 → 1.7 | 0.0 → 0.0 | 0.850 → 0.943 | budget p95 |
| warm | noon | Entire route | 46.3 → 46.1 | 36.0 → 38.0 | 33.4 → 33.4 | 12.8 → 13.4 | 2.0 → 1.9 | 0.0 → 0.0 | 0.850 → 0.943 | budget p95 |
| first | golden | New Fountain, standing | 42.7 → 27.4 | 39.0 → 15.0 | 33.4 → 83.3 | 14.3 → 12.4 | 2.8 → 6.4 | 0.0 → 1.0 | 0.850 → 0.592 | watch fps, floor, p95, cpuMean, stalls, p99, scale, pixels |
| first | golden | New Fountain to Blue Fountain | 41.8 → 50.2 | 39.0 → 45.0 | 33.4 → 33.4 | 15.0 → 11.2 | 3.1 → 2.5 | 0.0 → 0.0 | 0.850 → 0.608 | watch scale, pixels |
| first | golden | Blue Fountain, standing | 42.8 → 52.0 | 41.0 → 50.0 | 33.4 → 33.4 | 14.1 → 11.3 | 2.7 → 2.3 | 0.0 → 0.0 | 0.850 → 0.680 | watch scale, pixels |
| first | golden | Opening view, standing | 36.1 → 39.7 | 31.0 → 30.0 | 33.4 → 33.4 | 15.7 → 15.4 | 4.0 → 3.6 | 0.0 → 0.0 | 0.791 → 0.636 | watch scale, pixels |
| first | golden | Park to Strossmayerova | 44.0 → 46.1 | 18.0 → 28.0 | 33.5 → 33.4 | 9.8 → 10.1 | 2.9 → 2.5 | 0.0 → 0.0 | 0.552 → 0.596 | watch gpuMean |
| first | golden | Entire route | 42.3 → 45.5 | 18.0 → 15.0 | 33.4 → 33.4 | 14.5 → 11.8 | 3.0 → 2.8 | 0.0 → 1.0 | 0.726 → 0.613 | watch floor, stalls, scale, pixels |
| warm | golden | New Fountain, standing | 31.2 → 43.1 | 28.0 → 28.0 | 50.0 → 33.4 | 15.5 → 12.2 | 4.1 → 2.9 | 0.0 → 0.0 | 0.557 → 0.672 | watch gpuMean / budget floor, p95 |
| warm | golden | New Fountain to Blue Fountain | 48.0 → 39.5 | 42.0 → 31.0 | 33.4 → 33.4 | 12.1 → 13.8 | 2.6 → 3.2 | 0.0 → 0.0 | 0.550 → 0.550 | watch fps, floor, gpuP95, cpuMean, p99 / budget fps, p95 |
| warm | golden | Blue Fountain, standing | 46.4 → 32.6 | 43.0 → 29.0 | 33.4 → 33.5 | 11.8 → 13.7 | 2.5 → 3.9 | 0.0 → 0.0 | 0.550 → 0.550 | watch fps, floor, gpuMean, gpuP95, cpuMean, p99 / budget fps, floor, p95 |
| warm | golden | Opening view, standing | 47.8 → 31.0 | 44.0 → 27.0 | 33.4 → 50.0 | 12.4 → 13.2 | 2.7 → 5.0 | 0.0 → 0.0 | 0.550 → 0.550 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, p99 / budget fps, floor, p95, cpuMean |
| warm | golden | Park to Strossmayerova | 49.9 → 32.2 | 45.0 → 21.0 | 33.4 → 50.0 | 11.6 → 12.2 | 2.3 → 3.9 | 0.0 → 1.0 | 0.664 → 0.550 | watch fps, floor, p95, gpuP95, cpuMean, stalls, p99, scale, pixels / budget fps, floor, p95, stalls |
| warm | golden | Entire route | 46.9 → 35.5 | 28.0 → 21.0 | 33.4 → 50.0 | 12.0 → 13.0 | 2.6 → 3.6 | 0.0 → 1.0 | 0.597 → 0.565 | watch fps, floor, p95, gpuP95, cpuMean, stalls, p99, scale, pixels / budget fps, floor, p95, stalls |
| first | dusk | New Fountain, standing | 46.9 → 28.8 | 45.0 → 26.0 | 33.4 → 50.1 | 12.2 → 11.2 | 2.2 → 4.3 | 0.0 → 0.0 | 0.748 → 0.550 | watch fps, floor, p95, cpuMean, p99, scale, pixels |
| first | dusk | New Fountain to Blue Fountain | 40.2 → 43.6 | 28.0 → 26.0 | 33.4 → 33.4 | 13.3 → 11.8 | 3.0 → 2.8 | 0.0 → 0.0 | 0.614 → 0.562 | watch floor, scale, pixels |
| first | dusk | Blue Fountain, standing | 38.5 → 49.6 | 29.0 → 44.0 | 33.4 → 33.4 | 13.2 → 11.0 | 3.0 → 2.3 | 0.0 → 0.0 | 0.550 → 0.658 | watch gpuMean |
| first | dusk | Opening view, standing | 40.4 → 39.2 | 33.0 → 36.0 | 33.4 → 33.4 | 13.9 → 15.2 | 3.1 → 3.0 | 0.0 → 0.0 | 0.550 → 0.693 | watch gpuMean, gpuP95 |
| first | dusk | Park to Strossmayerova | 46.0 → 49.2 | 40.0 → 31.0 | 33.4 → 33.4 | 11.9 → 11.1 | 2.4 → 2.2 | 0.0 → 0.0 | 0.550 → 0.722 | watch floor, gpuMean |
| first | dusk | Entire route | 42.9 → 44.5 | 28.0 → 25.0 | 33.4 → 33.4 | 12.8 → 11.9 | 2.7 → 2.6 | 0.0 → 0.0 | 0.591 → 0.651 | watch floor, gpuMean, p99 |
| warm | dusk | New Fountain, standing | 23.6 → 48.5 | 19.0 → 47.0 | 66.7 → 33.4 | 15.6 → 12.1 | 5.4 → 2.1 | 0.0 → 0.0 | 0.550 → 0.801 | budget p95 |
| warm | dusk | New Fountain to Blue Fountain | 25.1 → 47.7 | 18.0 → 46.0 | 66.7 → 33.4 | 14.2 → 12.8 | 6.5 → 2.4 | 1.0 → 0.0 | 0.550 → 0.801 | watch gpuMean / budget p95 |
| warm | dusk | Blue Fountain, standing | 33.5 → 45.7 | 32.0 → 39.0 | 33.4 → 33.4 | 13.3 → 12.4 | 3.3 → 2.3 | 0.0 → 0.0 | 0.550 → 0.801 | watch gpuMean / budget p95 |
| warm | dusk | Opening view, standing | 32.7 → 46.0 | 28.0 → 44.0 | 50.0 → 33.4 | 15.0 → 13.5 | 4.0 → 2.6 | 0.0 → 0.0 | 0.550 → 0.801 | watch gpuMean / budget p95 |
| warm | dusk | Park to Strossmayerova | 31.5 → 48.9 | 20.0 → 43.0 | 50.0 → 33.4 | 12.3 → 11.7 | 3.6 → 2.2 | 1.0 → 0.0 | 0.550 → 0.802 | watch gpuMean / budget p95 |
| warm | dusk | Entire route | 29.0 → 47.9 | 18.0 → 39.0 | 50.1 → 33.4 | 13.5 → 12.6 | 4.6 → 2.3 | 2.0 → 0.0 | 0.550 → 0.801 | watch gpuMean / budget p95 |
