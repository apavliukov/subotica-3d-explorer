# Walking benchmark

Rows: regressions 0, alerts 22, misses 18, unknown 0

Control 58f6d6e48ec779394fd04db63fd809485244d467 → candidate 58f6d6e48ec779394fd04db63fd809485244d467
Route classic-v1. Pairs per configuration: 1. Medians shown as control → candidate.

Watch = paired loss above 5%. Regression = repeated loss beyond control spread.
Budget applies to warm passes. First passes are diagnostic.

## full / adaptive

ANGLE (Intel, Mesa Intel(R) UHD Graphics 620 (KBL GT2), OpenGL ES 3.2)

| Pass | Light | Section | FPS | Floor | p95 ms | GPU p95 ms | CPU mean ms | >100 ms | Scale | Findings |
|---|---|---|---|---|---|---|---|---|---|---|
| first | noon | New Fountain, standing | 39.8 → 35.9 | 28.0 → 35.0 | 33.4 → 33.4 | 12.7 → 13.0 | 1.7 → 2.1 | 0.0 → 0.0 | 0.551 → 0.550 | watch fps, cpuMean |
| first | noon | New Fountain to Blue Fountain | 40.9 → 35.5 | 24.0 → 31.0 | 33.4 → 33.4 | 13.2 → 12.9 | 1.7 → 2.1 | 0.0 → 0.0 | 0.550 → 0.550 | watch fps, cpuMean |
| first | noon | Blue Fountain, standing | 42.4 → 37.1 | 36.0 → 35.0 | 33.4 → 33.4 | 12.5 → 12.3 | 1.4 → 1.8 | 0.0 → 0.0 | 0.550 → 0.550 | watch fps, cpuMean |
| first | noon | Opening view, standing | 40.6 → 34.4 | 38.0 → 32.0 | 33.4 → 33.4 | 13.6 → 14.5 | 1.8 → 2.3 | 0.0 → 0.0 | 0.550 → 0.550 | watch fps, floor, gpuP95, cpuMean, p99 |
| first | noon | Park to Strossmayerova | 45.6 → 37.5 | 39.0 → 32.0 | 33.4 → 33.4 | 11.3 → 11.1 | 1.3 → 1.6 | 0.0 → 0.0 | 0.550 → 0.550 | watch fps, floor, cpuMean, p99 |
| first | noon | Entire route | 42.7 → 36.4 | 24.0 → 31.0 | 33.4 → 33.4 | 12.7 → 12.7 | 1.5 → 1.9 | 0.0 → 0.0 | 0.550 → 0.550 | watch fps, cpuMean |
| warm | noon | New Fountain, standing | 44.8 → 36.8 | 43.0 → 34.0 | 33.4 → 33.4 | 12.6 → 12.3 | 1.3 → 1.7 | 0.0 → 0.0 | 0.550 → 0.550 | watch fps, floor, cpuMean, p99 / budget fps, p95 |
| warm | noon | New Fountain to Blue Fountain | 39.3 → 35.1 | 33.0 → 28.0 | 33.4 → 33.4 | 13.1 → 12.9 | 1.7 → 2.0 | 0.0 → 0.0 | 0.550 → 0.550 | watch fps, floor, cpuMean / budget fps, floor, p95 |
| warm | noon | Blue Fountain, standing | 38.7 → 36.5 | 36.0 → 35.0 | 33.4 → 33.4 | 12.7 → 12.1 | 1.6 → 1.7 | 0.0 → 0.0 | 0.550 → 0.550 | watch fps / budget fps, p95 |
| warm | noon | Opening view, standing | 35.7 → 34.3 | 33.0 → 32.0 | 33.4 → 49.9 | 14.2 → 13.7 | 2.1 → 2.2 | 0.0 → 0.0 | 0.550 → 0.550 | watch p95 / budget fps, p95 |
| warm | noon | Park to Strossmayerova | 37.6 → 38.3 | 35.0 → 35.0 | 33.4 → 33.4 | 11.6 → 11.2 | 1.6 → 1.6 | 0.0 → 0.0 | 0.550 → 0.550 | budget fps, p95 |
| warm | noon | Entire route | 38.8 → 36.5 | 33.0 → 28.0 | 33.4 → 33.4 | 12.8 → 12.4 | 1.7 → 1.8 | 0.0 → 0.0 | 0.550 → 0.550 | watch fps, floor, cpuMean / budget fps, floor, p95 |
| first | golden | New Fountain, standing | 33.1 → 32.8 | 32.0 → 29.0 | 33.4 → 50.0 | 14.4 → 14.0 | 2.4 → 2.4 | 0.0 → 0.0 | 0.550 → 0.550 | watch floor, p95 |
| first | golden | New Fountain to Blue Fountain | 33.1 → 33.1 | 30.0 → 30.0 | 33.4 → 33.4 | 14.9 → 14.0 | 2.5 → 2.5 | 0.0 → 0.0 | 0.550 → 0.550 | — |
| first | golden | Blue Fountain, standing | 32.5 → 34.1 | 27.0 → 33.0 | 49.9 → 33.4 | 14.6 → 14.3 | 2.3 → 2.3 | 0.0 → 0.0 | 0.550 → 0.550 | — |
| first | golden | Opening view, standing | 32.2 → 32.5 | 31.0 → 31.0 | 50.0 → 33.5 | 15.8 → 15.3 | 2.7 → 2.7 | 0.0 → 0.0 | 0.550 → 0.550 | — |
| first | golden | Park to Strossmayerova | 34.5 → 35.3 | 28.0 → 33.0 | 33.4 → 33.4 | 13.4 → 13.2 | 2.2 → 2.1 | 0.0 → 0.0 | 0.550 → 0.550 | — |
| first | golden | Entire route | 33.5 → 33.9 | 27.0 → 29.0 | 33.4 → 33.4 | 14.6 → 13.9 | 2.4 → 2.3 | 0.0 → 0.0 | 0.550 → 0.550 | — |
| warm | golden | New Fountain, standing | 33.4 → 33.7 | 32.0 → 33.0 | 50.0 → 33.4 | 14.6 → 14.1 | 2.2 → 2.1 | 0.0 → 0.0 | 0.550 → 0.550 | budget fps, p95 |
| warm | golden | New Fountain to Blue Fountain | 32.5 → 32.1 | 29.0 → 27.0 | 33.5 → 50.0 | 14.9 → 14.3 | 2.5 → 2.6 | 0.0 → 0.0 | 0.550 → 0.550 | watch floor, p95 / budget fps, floor, p95 |
| warm | golden | Blue Fountain, standing | 33.0 → 33.6 | 32.0 → 32.0 | 33.4 → 33.4 | 14.1 → 14.0 | 2.3 → 2.3 | 0.0 → 0.0 | 0.550 → 0.550 | budget fps, p95 |
| warm | golden | Opening view, standing | 31.6 → 32.0 | 29.0 → 30.0 | 50.0 → 50.0 | 15.9 → 15.3 | 2.8 → 2.7 | 0.0 → 0.0 | 0.550 → 0.550 | budget fps, p95 |
| warm | golden | Park to Strossmayerova | 33.9 → 30.9 | 30.0 → 9.0 | 33.4 → 50.0 | 13.6 → 13.3 | 2.2 → 2.4 | 0.0 → 4.0 | 0.550 → 0.550 | watch fps, floor, p95, cpuMean, stalls, p99 / budget fps, floor, p95, stalls |
| warm | golden | Entire route | 33.1 → 31.9 | 29.0 → 9.0 | 49.9 → 50.0 | 14.7 → 14.1 | 2.3 → 2.5 | 0.0 → 4.0 | 0.550 → 0.550 | watch floor, cpuMean, stalls, p99 / budget fps, floor, p95, stalls |
| first | dusk | New Fountain, standing | 35.2 → 35.3 | 34.0 → 34.0 | 33.4 → 33.4 | 13.7 → 13.2 | 2.0 → 2.0 | 0.0 → 0.0 | 0.550 → 0.550 | — |
| first | dusk | New Fountain to Blue Fountain | 29.0 → 33.2 | 7.0 → 27.0 | 50.0 → 49.9 | 14.2 → 13.9 | 2.9 → 2.3 | 6.0 → 0.0 | 0.550 → 0.550 | — |
| first | dusk | Blue Fountain, standing | 35.5 → 35.0 | 34.0 → 33.0 | 33.4 → 33.4 | 13.5 → 12.8 | 2.0 → 2.1 | 0.0 → 0.0 | 0.550 → 0.550 | — |
| first | dusk | Opening view, standing | 32.4 → 33.1 | 30.0 → 30.0 | 50.0 → 50.0 | 14.3 → 13.9 | 2.5 → 2.5 | 0.0 → 0.0 | 0.550 → 0.550 | — |
| first | dusk | Park to Strossmayerova | 35.5 → 33.9 | 31.0 → 20.0 | 33.4 → 50.0 | 12.7 → 12.9 | 2.0 → 2.1 | 0.0 → 0.0 | 0.550 → 0.550 | watch floor, p95, cpuMean, p99 |
| first | dusk | Entire route | 33.1 → 33.9 | 7.0 → 20.0 | 50.0 → 50.0 | 13.8 → 13.6 | 2.3 → 2.2 | 6.0 → 0.0 | 0.550 → 0.550 | — |
| warm | dusk | New Fountain, standing | 34.8 → 28.7 | 34.0 → 28.0 | 33.4 → 50.0 | 13.6 → 16.2 | 2.0 → 2.3 | 0.0 → 0.0 | 0.550 → 0.550 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean / budget fps, floor, p95 |
| warm | dusk | New Fountain to Blue Fountain | 34.2 → 30.1 | 33.0 → 27.0 | 33.4 → 50.0 | 14.1 → 16.7 | 2.3 → 2.6 | 0.0 → 0.0 | 0.550 → 0.550 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean / budget fps, floor, p95 |
| warm | dusk | Blue Fountain, standing | 34.4 → 27.7 | 32.0 → 22.0 | 33.5 → 50.1 | 13.2 → 16.6 | 2.1 → 2.7 | 0.0 → 0.0 | 0.550 → 0.550 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, p99 / budget fps, floor, p95 |
| warm | dusk | Opening view, standing | 33.4 → 19.1 | 32.0 → 13.0 | 33.4 → 66.8 | 14.4 → 20.7 | 2.5 → 5.0 | 0.0 → 2.0 | 0.550 → 0.550 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, stalls, p99 / budget fps, floor, p95, cpuMean, stalls |
| warm | dusk | Park to Strossmayerova | 35.5 → 25.8 | 32.0 → 19.0 | 33.4 → 66.6 | 12.7 → 16.5 | 2.0 → 2.8 | 0.0 → 0.0 | 0.550 → 0.550 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, p99 / budget fps, floor, p95 |
| warm | dusk | Entire route | 34.7 → 26.9 | 32.0 → 13.0 | 33.4 → 50.1 | 13.6 → 17.1 | 2.1 → 2.8 | 0.0 → 2.0 | 0.550 → 0.550 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, stalls, p99 / budget fps, floor, p95, stalls |
