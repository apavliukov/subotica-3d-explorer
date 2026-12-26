# Walking benchmark

Rows: regressions 0, alerts 19, misses 18, unknown 0

Control a0f7041d491ccff35db9694505daa286ebe541fa → candidate b2da961deabaf0c5c2346f851ba6ac32274b559d
Route classic-v1. Pairs per configuration: 1. Medians shown as control → candidate.

Watch = paired loss above 5%. Regression = repeated loss beyond control spread.
Budget applies to warm passes. First passes are diagnostic.

## window / adaptive

ANGLE (Intel, Mesa Intel(R) UHD Graphics 620 (KBL GT2), OpenGL ES 3.2)

| Pass | Light | Section | FPS | Floor | p95 ms | GPU p95 ms | CPU mean ms | >100 ms | Scale | Findings |
|---|---|---|---|---|---|---|---|---|---|---|
| first | noon | New Fountain, standing | 43.1 → 40.3 | 37.0 → 39.0 | 33.4 → 33.4 | 14.6 → 13.9 | 2.1 → 2.3 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, cpuMean |
| first | noon | New Fountain to Blue Fountain | 42.0 → 42.6 | 29.0 → 31.0 | 33.4 → 33.4 | 14.7 → 14.4 | 2.6 → 2.5 | 0.0 → 0.0 | 0.840 → 0.941 | — |
| first | noon | Blue Fountain, standing | 49.1 → 45.8 | 45.0 → 43.0 | 33.4 → 33.4 | 11.5 → 12.5 | 1.9 → 2.0 | 0.0 → 0.0 | 0.722 → 0.850 | watch fps, gpuP95 |
| first | noon | Opening view, standing | 46.0 → 43.7 | 43.0 → 42.0 | 33.4 → 33.4 | 13.2 → 14.4 | 2.4 → 2.6 | 0.0 → 0.0 | 0.722 → 0.850 | watch gpuP95, cpuMean |
| first | noon | Park to Strossmayerova | 49.6 → 49.2 | 43.0 → 46.0 | 33.4 → 33.4 | 10.7 → 11.1 | 1.8 → 1.8 | 0.0 → 0.0 | 0.758 → 0.850 | — |
| first | noon | Entire route | 46.1 → 45.3 | 29.0 → 31.0 | 33.4 → 33.4 | 13.5 → 13.5 | 2.1 → 2.1 | 0.0 → 0.0 | 0.797 → 0.891 | — |
| warm | noon | New Fountain, standing | 47.3 → 46.5 | 45.0 → 45.0 | 33.4 → 33.4 | 12.1 → 12.4 | 1.9 → 1.8 | 0.0 → 0.0 | 0.780 → 0.850 | budget p95 |
| warm | noon | New Fountain to Blue Fountain | 46.7 → 46.3 | 43.0 → 43.0 | 33.4 → 33.4 | 12.8 → 12.8 | 2.2 → 2.2 | 0.0 → 0.0 | 0.780 → 0.850 | budget p95 |
| warm | noon | Blue Fountain, standing | 47.6 → 46.1 | 45.0 → 41.0 | 33.4 → 33.4 | 12.1 → 12.5 | 2.0 → 1.9 | 0.0 → 0.0 | 0.780 → 0.850 | watch floor / budget p95 |
| warm | noon | Opening view, standing | 44.8 → 43.6 | 42.0 → 42.0 | 33.4 → 33.4 | 13.8 → 14.0 | 2.4 → 2.5 | 0.0 → 0.0 | 0.780 → 0.850 | budget p95 |
| warm | noon | Park to Strossmayerova | 49.2 → 48.9 | 43.0 → 44.0 | 33.4 → 33.4 | 10.9 → 11.1 | 1.8 → 1.8 | 0.0 → 0.0 | 0.792 → 0.850 | budget p95 |
| warm | noon | Entire route | 47.6 → 47.0 | 42.0 → 41.0 | 33.4 → 33.4 | 12.4 → 12.6 | 2.0 → 2.0 | 0.0 → 0.0 | 0.785 → 0.850 | budget p95 |
| first | golden | New Fountain, standing | 48.7 → 43.1 | 46.0 → 42.0 | 33.4 → 33.4 | 11.1 → 14.2 | 2.5 → 2.6 | 0.0 → 0.0 | 0.609 → 0.850 | watch fps, floor, gpuMean, gpuP95, cpuMean |
| first | golden | New Fountain to Blue Fountain | 49.0 → 42.9 | 46.0 → 41.0 | 33.4 → 33.4 | 11.7 → 14.5 | 2.6 → 2.9 | 0.0 → 0.0 | 0.609 → 0.850 | watch fps, floor, gpuMean, gpuP95, cpuMean |
| first | golden | Blue Fountain, standing | 49.6 → 43.8 | 46.0 → 42.0 | 33.4 → 33.4 | 11.1 → 13.7 | 2.4 → 2.6 | 0.0 → 0.0 | 0.609 → 0.850 | watch fps, floor, gpuMean, gpuP95, cpuMean |
| first | golden | Opening view, standing | 48.5 → 41.3 | 46.0 → 36.0 | 33.4 → 33.4 | 12.5 → 15.3 | 2.8 → 3.2 | 0.0 → 0.0 | 0.609 → 0.800 | watch fps, floor, gpuMean, gpuP95, cpuMean |
| first | golden | Park to Strossmayerova | 50.2 → 49.4 | 47.0 → 45.0 | 33.4 → 33.4 | 11.1 → 11.4 | 2.3 → 2.3 | 0.0 → 0.0 | 0.650 → 0.722 | — |
| first | golden | Entire route | 49.4 → 45.3 | 46.0 → 36.0 | 33.4 → 33.4 | 11.6 → 14.0 | 2.4 → 2.6 | 0.0 → 0.0 | 0.625 → 0.792 | watch fps, floor, gpuMean, gpuP95, cpuMean |
| warm | golden | New Fountain, standing | 45.5 → 48.1 | 36.0 → 47.0 | 33.4 → 33.4 | 12.8 → 12.1 | 2.5 → 2.4 | 0.0 → 0.0 | 0.710 → 0.722 | budget p95 |
| warm | golden | New Fountain to Blue Fountain | 45.7 → 46.2 | 41.0 → 41.0 | 33.4 → 33.4 | 12.9 → 13.0 | 2.7 → 2.7 | 0.0 → 0.0 | 0.710 → 0.722 | budget p95 |
| warm | golden | Blue Fountain, standing | 46.8 → 34.9 | 45.0 → 20.0 | 33.4 → 50.1 | 12.3 → 12.6 | 2.5 → 3.6 | 0.0 → 1.0 | 0.710 → 0.674 | watch fps, floor, p95, cpuMean, stalls, p99, scale, pixels / budget fps, floor, p95, stalls |
| warm | golden | Opening view, standing | 44.2 → 39.4 | 42.0 → 21.0 | 33.4 → 50.0 | 13.9 → 11.4 | 3.0 → 3.8 | 0.0 → 0.0 | 0.710 → 0.550 | watch fps, floor, p95, cpuMean, p99, scale, pixels / budget fps, floor, p95 |
| warm | golden | Park to Strossmayerova | 45.3 → 50.1 | 19.0 → 43.0 | 33.4 → 33.4 | 11.9 → 10.6 | 2.6 → 2.3 | 0.0 → 0.0 | 0.709 → 0.641 | watch scale, pixels / budget p95 |
| warm | golden | Entire route | 45.5 → 46.1 | 19.0 → 18.0 | 33.4 → 33.4 | 12.8 → 12.3 | 2.7 → 2.7 | 0.0 → 1.0 | 0.710 → 0.670 | watch floor, stalls, p99, scale, pixels / budget floor, p95, stalls |
| first | dusk | New Fountain, standing | 48.7 → 48.7 | 45.0 → 46.0 | 33.4 → 33.4 | 10.7 → 11.6 | 2.2 → 2.3 | 0.0 → 0.0 | 0.652 → 0.748 | watch gpuP95 |
| first | dusk | New Fountain to Blue Fountain | 48.0 → 48.0 | 39.0 → 43.0 | 33.4 → 33.4 | 11.6 → 12.3 | 2.5 → 2.5 | 0.0 → 0.0 | 0.652 → 0.748 | watch gpuP95 |
| first | dusk | Blue Fountain, standing | 49.6 → 48.8 | 46.0 → 45.0 | 33.4 → 33.4 | 10.7 → 11.6 | 2.3 → 2.3 | 0.0 → 0.0 | 0.652 → 0.748 | watch gpuP95 |
| first | dusk | Opening view, standing | 47.7 → 46.4 | 46.0 → 45.0 | 33.4 → 33.4 | 12.0 → 12.9 | 2.7 → 2.8 | 0.0 → 0.0 | 0.652 → 0.748 | watch gpuP95 |
| first | dusk | Park to Strossmayerova | 50.2 → 49.8 | 46.0 → 42.0 | 33.4 → 33.4 | 11.1 → 11.1 | 2.2 → 2.2 | 0.0 → 0.0 | 0.699 → 0.748 | watch floor |
| first | dusk | Entire route | 49.0 → 48.7 | 39.0 → 42.0 | 33.4 → 33.4 | 11.4 → 12.0 | 2.3 → 2.4 | 0.0 → 0.0 | 0.670 → 0.748 | — |
| warm | dusk | New Fountain, standing | 45.7 → 48.1 | 43.0 → 46.0 | 33.4 → 33.4 | 12.2 → 11.5 | 2.3 → 2.2 | 0.0 → 0.0 | 0.760 → 0.748 | budget p95 |
| warm | dusk | New Fountain to Blue Fountain | 45.6 → 48.0 | 40.0 → 45.0 | 33.4 → 33.4 | 13.0 → 12.3 | 2.6 → 2.5 | 0.0 → 0.0 | 0.760 → 0.748 | budget p95 |
| warm | dusk | Blue Fountain, standing | 45.6 → 48.5 | 40.0 → 47.0 | 33.4 → 33.4 | 12.5 → 11.6 | 2.4 → 2.3 | 0.0 → 0.0 | 0.760 → 0.748 | budget p95 |
| warm | dusk | Opening view, standing | 44.2 → 46.2 | 43.0 → 45.0 | 33.4 → 33.4 | 13.7 → 13.2 | 2.8 → 2.7 | 0.0 → 0.0 | 0.760 → 0.748 | budget p95 |
| warm | dusk | Park to Strossmayerova | 48.6 → 49.3 | 44.0 → 41.0 | 33.4 → 33.4 | 11.6 → 11.0 | 2.2 → 2.2 | 0.0 → 0.0 | 0.760 → 0.748 | watch floor / budget p95 |
| warm | dusk | Entire route | 46.6 → 48.4 | 40.0 → 41.0 | 33.4 → 33.4 | 12.6 → 12.0 | 2.4 → 2.4 | 0.0 → 0.0 | 0.760 → 0.748 | budget p95 |
