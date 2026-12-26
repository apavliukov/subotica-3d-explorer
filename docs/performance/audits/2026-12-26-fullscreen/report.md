# Walking benchmark

Rows: regressions 0, alerts 33, misses 18, unknown 0

Control b502573e5f61709fddc9933638e8f20323e4a719 → candidate b502573e5f61709fddc9933638e8f20323e4a719 + local changes
Route classic-v1. Pairs per configuration: 1. Medians shown as control → candidate.

Watch = paired loss above 5%. Regression = repeated loss beyond control spread.
Budget applies to warm passes. First passes are diagnostic.

## full / fixed

ANGLE (Intel, Mesa Intel(R) UHD Graphics 620 (KBL GT2), OpenGL ES 3.2)

| Pass | Light | Section | FPS | Floor | p95 ms | GPU p95 ms | CPU mean ms | >100 ms | Scale | Findings |
|---|---|---|---|---|---|---|---|---|---|---|
| first | noon | New Fountain, standing | 25.7 → 13.4 | 24.0 → 3.0 | 50.1 → 183.3 | 21.2 → 25.0 | 2.4 → 6.0 | 0.0 → 6.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, stalls, p99 |
| first | noon | New Fountain to Blue Fountain | 26.0 → 23.4 | 23.0 → 6.0 | 50.1 → 66.6 | 20.9 → 23.5 | 2.5 → 2.9 | 0.0 → 2.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuP95, cpuMean, stalls, p99 |
| first | noon | Blue Fountain, standing | 26.9 → 26.7 | 26.0 → 25.0 | 50.0 → 50.1 | 16.2 → 20.6 | 2.2 → 2.2 | 0.0 → 0.0 | 1.000 → 1.000 | watch gpuP95 |
| first | noon | Opening view, standing | 15.3 → 20.9 | 6.0 → 13.0 | 166.7 → 66.7 | 25.8 → 27.0 | 5.0 → 3.4 | 6.0 → 2.0 | 1.000 → 1.000 | — |
| first | noon | Park to Strossmayerova | 27.2 → 26.5 | 11.0 → 23.0 | 50.0 → 50.1 | 18.1 → 19.7 | 2.1 → 2.0 | 3.0 → 0.0 | 1.000 → 1.000 | watch gpuMean, gpuP95 |
| first | noon | Entire route | 25.3 → 23.4 | 6.0 → 3.0 | 50.1 → 66.7 | 21.0 → 23.5 | 2.4 → 2.7 | 9.0 → 10.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, stalls |
| warm | noon | New Fountain, standing | 26.6 → 20.5 | 24.0 → 14.0 | 50.1 → 83.3 | 17.2 → 33.2 | 2.0 → 2.5 | 0.0 → 1.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, stalls, p99 / budget fps, floor, p95, gpuMean, gpuP95, stalls |
| warm | noon | New Fountain to Blue Fountain | 25.7 → 20.7 | 22.0 → 15.0 | 50.1 → 66.7 | 22.1 → 31.9 | 2.4 → 3.0 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, p99 / budget fps, floor, p95, gpuMean, gpuP95 |
| warm | noon | Blue Fountain, standing | 25.2 → 25.6 | 21.0 → 24.0 | 50.1 → 50.1 | 21.5 → 22.6 | 2.2 → 2.2 | 0.0 → 0.0 | 1.000 → 1.000 | watch gpuMean, gpuP95 / budget fps, floor, p95 |
| warm | noon | Opening view, standing | 24.1 → 24.2 | 20.0 → 23.0 | 50.1 → 50.1 | 24.8 → 25.1 | 2.6 → 2.6 | 0.0 → 0.0 | 1.000 → 1.000 | budget fps, floor, p95, gpuMean, gpuP95 |
| warm | noon | Park to Strossmayerova | 28.1 → 24.6 | 26.0 → 18.0 | 50.0 → 66.6 | 18.1 → 22.1 | 1.9 → 2.2 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, p99 / budget fps, floor, p95 |
| warm | noon | Entire route | 26.5 → 23.0 | 19.0 → 14.0 | 50.1 → 66.7 | 20.6 → 28.1 | 2.2 → 2.5 | 0.0 → 1.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, stalls, p99 / budget fps, floor, p95, gpuP95, stalls |
| first | golden | New Fountain, standing | 22.4 → 15.8 | 22.0 → 13.0 | 50.1 → 83.4 | 25.9 → 41.3 | 2.7 → 4.4 | 0.0 → 1.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, stalls, p99 |
| first | golden | New Fountain to Blue Fountain | 19.9 → 15.1 | 10.0 → 9.0 | 66.7 → 116.7 | 31.9 → 46.0 | 3.4 → 5.8 | 3.0 → 23.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, stalls, p99 |
| first | golden | Blue Fountain, standing | 21.4 → 18.9 | 21.0 → 11.0 | 66.6 → 100.0 | 30.9 → 31.5 | 2.9 → 3.6 | 0.0 → 3.0 | 1.000 → 1.000 | watch fps, floor, p95, cpuMean, stalls, p99 |
| first | golden | Opening view, standing | 19.9 → 19.5 | 18.0 → 19.0 | 66.7 → 66.7 | 33.6 → 33.9 | 3.4 → 3.6 | 0.0 → 0.0 | 1.000 → 1.000 | watch cpuMean, p99 |
| first | golden | Park to Strossmayerova | 23.0 → 19.3 | 20.0 → 13.0 | 50.1 → 66.7 | 27.1 → 38.2 | 2.6 → 3.2 | 0.0 → 1.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, stalls, p99 |
| first | golden | Entire route | 21.5 → 17.6 | 10.0 → 9.0 | 66.6 → 99.9 | 30.5 → 41.3 | 3.0 → 4.1 | 3.0 → 28.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, stalls, p99 |
| warm | golden | New Fountain, standing | 22.0 → 18.4 | 21.0 → 18.0 | 50.1 → 66.7 | 31.1 → 43.1 | 2.5 → 3.0 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, p99 / budget fps, floor, p95, gpuMean, gpuP95 |
| warm | golden | New Fountain to Blue Fountain | 20.3 → 18.3 | 16.0 → 15.0 | 66.7 → 66.7 | 32.8 → 39.2 | 3.2 → 3.4 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, gpuMean, gpuP95, p99 / budget fps, floor, p95, gpuMean, gpuP95 |
| warm | golden | Blue Fountain, standing | 21.9 → 19.4 | 21.0 → 19.0 | 50.1 → 66.7 | 28.8 → 36.0 | 2.7 → 2.9 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean / budget fps, floor, p95, gpuMean, gpuP95 |
| warm | golden | Opening view, standing | 19.0 → 17.9 | 17.0 → 16.0 | 66.7 → 66.7 | 34.5 → 42.2 | 3.6 → 3.7 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, gpuMean, gpuP95, p99 / budget fps, floor, p95, gpuMean, gpuP95 |
| warm | golden | Park to Strossmayerova | 20.3 → 19.8 | 16.0 → 17.0 | 66.7 → 66.7 | 30.8 → 37.5 | 3.1 → 3.0 | 1.0 → 0.0 | 1.000 → 1.000 | watch gpuMean, gpuP95 / budget fps, floor, p95, gpuMean, gpuP95 |
| warm | golden | Entire route | 20.5 → 19.0 | 16.0 → 15.0 | 66.7 → 66.7 | 32.3 → 39.0 | 3.1 → 3.2 | 1.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, gpuMean, gpuP95 / budget fps, floor, p95, gpuMean, gpuP95 |
| first | dusk | New Fountain, standing | 21.1 → 20.4 | 21.0 → 20.0 | 66.7 → 66.6 | 32.8 → 33.6 | 2.7 → 2.9 | 0.0 → 0.0 | 1.000 → 1.000 | watch gpuMean, cpuMean |
| first | dusk | New Fountain to Blue Fountain | 20.9 → 19.3 | 17.0 → 16.0 | 66.7 → 66.7 | 29.5 → 34.3 | 3.1 → 3.3 | 2.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, gpuMean, gpuP95, cpuMean |
| first | dusk | Blue Fountain, standing | 20.9 → 20.7 | 16.0 → 20.0 | 66.7 → 66.6 | 32.9 → 32.8 | 2.8 → 2.8 | 0.0 → 0.0 | 1.000 → 1.000 | watch gpuMean |
| first | dusk | Opening view, standing | 17.2 → 20.1 | 15.0 → 19.0 | 83.3 → 66.7 | 37.0 → 33.8 | 4.0 → 3.3 | 0.0 → 0.0 | 1.000 → 1.000 | — |
| first | dusk | Park to Strossmayerova | 23.1 → 21.6 | 17.0 → 20.0 | 66.6 → 66.6 | 28.4 → 30.8 | 2.6 → 2.7 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, gpuMean, gpuP95 |
| first | dusk | Entire route | 21.4 → 20.5 | 15.0 → 16.0 | 66.7 → 66.7 | 32.8 → 33.0 | 2.9 → 3.0 | 2.0 → 0.0 | 1.000 → 1.000 | watch gpuMean |
| warm | dusk | New Fountain, standing | 21.7 → 20.7 | 20.0 → 20.0 | 66.6 → 66.6 | 30.1 → 32.9 | 2.5 → 2.7 | 0.0 → 0.0 | 1.000 → 1.000 | watch gpuMean, gpuP95, cpuMean, p99 / budget fps, floor, p95, gpuMean, gpuP95 |
| warm | dusk | New Fountain to Blue Fountain | 21.4 → 19.9 | 21.0 → 17.0 | 50.1 → 66.7 | 29.2 → 34.2 | 2.9 → 3.1 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean / budget fps, floor, p95, gpuMean, gpuP95 |
| warm | dusk | Blue Fountain, standing | 22.4 → 21.3 | 22.0 → 21.0 | 50.1 → 66.6 | 28.0 → 29.8 | 2.7 → 2.7 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, p95, gpuMean, gpuP95 / budget fps, floor, p95, gpuMean, gpuP95 |
| warm | dusk | Opening view, standing | 19.0 → 19.8 | 14.0 → 19.0 | 83.3 → 66.7 | 27.6 → 36.3 | 4.2 → 3.3 | 2.0 → 0.0 | 1.000 → 1.000 | watch gpuMean, gpuP95 / budget fps, floor, p95, gpuMean, gpuP95 |
| warm | dusk | Park to Strossmayerova | 21.1 → 17.8 | 16.0 → 5.0 | 66.7 → 100.0 | 28.5 → 31.8 | 3.0 → 4.0 | 1.0 → 17.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, stalls, p99 / budget fps, floor, p95, gpuMean, gpuP95, stalls |
| warm | dusk | Entire route | 21.2 → 19.3 | 14.0 → 5.0 | 66.7 → 66.7 | 29.0 → 33.0 | 3.0 → 3.4 | 3.0 → 17.0 | 1.000 → 1.000 | watch fps, floor, gpuMean, gpuP95, cpuMean, stalls, p99 / budget fps, floor, p95, gpuMean, gpuP95, stalls |
