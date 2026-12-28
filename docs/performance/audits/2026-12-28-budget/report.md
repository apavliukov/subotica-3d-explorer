# Walking benchmark

Rows: regressions 0, alerts 12, misses 12, compatibilityMisses 2, firstStalls 0, unknown 0

Control 0ef62bd7c5dcaab1b39516fe4934421fae8ec94b → candidate a0f7041d491ccff35db9694505daa286ebe541fa
Route classic-v1. Pairs per configuration: 1. Medians shown as control → candidate.

Watch = paired loss above 5%. Regression = repeated loss beyond control spread.
Budget v2 checks every warm candidate. Standard 40 FPS, compatibility 30 FPS. Both require floor 30 and p95 ≤ 33.5 ms. First stalls require review.

## window / fixed

ANGLE (Intel, Mesa Intel(R) UHD Graphics 620 (KBL GT2), OpenGL ES 3.2)

| Pass | Light | Section | FPS | FPS loss % | Floor | p95 ms | GPU p95 ms | CPU mean ms | >100 ms | Scale | Findings |
|---|---|---|---|---|---|---|---|---|---|---|---|
| first | noon | New Fountain, standing | 48.7 → 29.3 | 39.92 | 46.0 → 26.0 | 33.40 → 50.10 | 13.9 → 16.4 | 1.9 → 3.5 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, p99 |
| first | noon | New Fountain to Blue Fountain | 38.3 → 38.7 | -0.97 | 26.0 → 28.0 | 33.40 → 33.40 | 15.3 → 15.4 | 2.7 → 2.7 | 0.0 → 0.0 | 1.000 → 1.000 | — |
| first | noon | Blue Fountain, standing | 40.4 → 42.1 | -4.31 | 39.0 → 39.0 | 33.40 → 33.40 | 14.6 → 13.5 | 2.2 → 2.2 | 0.0 → 0.0 | 1.000 → 1.000 | — |
| first | noon | Opening view, standing | 38.1 → 39.0 | -2.47 | 34.0 → 37.0 | 33.50 → 33.40 | 16.0 → 15.5 | 2.7 → 2.7 | 0.0 → 0.0 | 1.000 → 1.000 | — |
| first | noon | Park to Strossmayerova | 44.6 → 43.0 | 3.63 | 40.0 → 29.0 | 33.40 → 33.40 | 13.0 → 12.6 | 1.9 → 2.0 | 0.0 → 0.0 | 1.000 → 1.000 | watch floor, cpuMean |
| first | noon | Entire route | 42.0 → 39.8 | 5.16 | 26.0 → 26.0 | 33.40 → 33.40 | 14.8 → 15.0 | 2.2 → 2.4 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, cpuMean |
| warm | noon | New Fountain, standing | 41.9 → 28.2 | 32.79 | 40.0 → 15.0 | 33.40 → 66.80 | 14.6 → 15.5 | 2.0 → 3.2 | 0.0 → 1.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, stalls, p99 / standard fps [1], floor [1], p95 [1], stalls [1] / compatibility floor [1], p95 [1], stalls [1], fps [1] / FPS cost over 5% |
| warm | noon | New Fountain to Blue Fountain | 40.6 → 41.0 | -0.97 | 36.0 → 35.0 | 33.40 → 33.40 | 15.2 → 14.4 | 2.4 → 2.4 | 0.0 → 0.0 | 1.000 → 1.000 | — |
| warm | noon | Blue Fountain, standing | 25.6 → 39.8 | -55.47 | 14.0 → 36.0 | 66.80 → 33.40 | 17.0 → 13.8 | 3.4 → 2.2 | 1.0 → 0.0 | 1.000 → 1.000 | standard fps [1] |
| warm | noon | Opening view, standing | 33.5 → 39.9 | -19.24 | 20.0 → 38.0 | 50.00 → 33.40 | 16.6 → 15.5 | 3.3 → 2.7 | 0.0 → 0.0 | 1.000 → 1.000 | standard fps [1] |
| warm | noon | Park to Strossmayerova | 44.0 → 44.8 | -2.03 | 36.0 → 39.0 | 33.40 → 33.40 | 13.2 → 12.6 | 1.9 → 1.9 | 0.0 → 0.0 | 1.000 → 1.000 | — |
| warm | noon | Entire route | 39.8 → 41.0 | -2.93 | 14.0 → 15.0 | 33.40 → 33.40 | 15.2 → 14.2 | 2.3 → 2.3 | 1.0 → 1.0 | 1.000 → 1.000 | standard floor [1], stalls [1] / compatibility floor [1], stalls [1] |
| first | golden | New Fountain, standing | 37.3 → 38.3 | -2.69 | 35.0 → 36.0 | 33.40 → 33.40 | 17.0 → 16.5 | 2.9 → 2.9 | 0.0 → 0.0 | 1.000 → 1.000 | — |
| first | golden | New Fountain to Blue Fountain | 37.2 → 37.3 | -0.17 | 36.0 → 32.0 | 33.40 → 33.40 | 17.2 → 17.0 | 3.1 → 3.2 | 0.0 → 0.0 | 1.000 → 1.000 | watch floor, p99 |
| first | golden | Blue Fountain, standing | 38.4 → 38.8 | -1.04 | 37.0 → 38.0 | 33.40 → 33.40 | 16.7 → 16.2 | 2.7 → 2.8 | 0.0 → 0.0 | 1.000 → 1.000 | — |
| first | golden | Opening view, standing | 36.4 → 36.1 | 0.77 | 35.0 → 34.0 | 33.40 → 33.40 | 17.9 → 18.2 | 3.3 → 3.4 | 0.0 → 0.0 | 1.000 → 1.000 | — |
| first | golden | Park to Strossmayerova | 39.0 → 40.0 | -2.39 | 34.0 → 37.0 | 33.40 → 33.40 | 15.8 → 15.1 | 2.7 → 2.6 | 0.0 → 0.0 | 1.000 → 1.000 | — |
| first | golden | Entire route | 38.0 → 38.4 | -1.29 | 34.0 → 32.0 | 33.40 → 33.40 | 17.0 → 16.7 | 2.9 → 2.9 | 0.0 → 0.0 | 1.000 → 1.000 | watch floor |
| warm | golden | New Fountain, standing | 36.3 → 38.7 | -6.63 | 32.0 → 37.0 | 33.40 → 33.40 | 17.1 → 16.2 | 2.7 → 2.6 | 0.0 → 0.0 | 1.000 → 1.000 | standard fps [1] |
| warm | golden | New Fountain to Blue Fountain | 36.7 → 37.2 | -1.42 | 32.0 → 33.0 | 33.40 → 33.40 | 17.5 → 16.8 | 3.1 → 3.1 | 0.0 → 0.0 | 1.000 → 1.000 | standard fps [1] |
| warm | golden | Blue Fountain, standing | 37.3 → 38.8 | -4.09 | 35.0 → 38.0 | 33.40 → 33.40 | 16.6 → 16.0 | 2.9 → 2.9 | 0.0 → 0.0 | 1.000 → 1.000 | standard fps [1] |
| warm | golden | Opening view, standing | 35.8 → 35.8 | 0.00 | 34.0 → 31.0 | 33.40 → 33.40 | 18.7 → 18.2 | 3.4 → 3.5 | 0.0 → 0.0 | 1.000 → 1.000 | watch floor / standard fps [1] |
| warm | golden | Park to Strossmayerova | 39.2 → 39.7 | -1.32 | 36.0 → 36.0 | 33.40 → 33.40 | 16.0 → 15.3 | 2.6 → 2.7 | 0.0 → 0.0 | 1.000 → 1.000 | standard fps [1] |
| warm | golden | Entire route | 37.6 → 38.3 | -2.01 | 32.0 → 31.0 | 33.40 → 33.40 | 17.1 → 16.7 | 2.9 → 2.9 | 0.0 → 0.0 | 1.000 → 1.000 | standard fps [1] |
| first | dusk | New Fountain, standing | 38.1 → 39.6 | -4.03 | 36.0 → 37.0 | 33.40 → 33.40 | 15.7 → 15.1 | 2.6 → 2.6 | 0.0 → 0.0 | 1.000 → 1.000 | — |
| first | dusk | New Fountain to Blue Fountain | 38.5 → 38.8 | -0.81 | 36.0 → 33.0 | 33.40 → 33.40 | 16.3 → 15.8 | 2.8 → 2.9 | 0.0 → 0.0 | 1.000 → 1.000 | watch floor |
| first | dusk | Blue Fountain, standing | 38.9 → 37.5 | 3.74 | 37.0 → 31.0 | 33.40 → 33.40 | 15.1 → 15.2 | 2.6 → 2.8 | 0.0 → 0.0 | 1.000 → 1.000 | watch floor, cpuMean |
| first | dusk | Opening view, standing | 37.4 → 36.7 | 1.81 | 36.0 → 34.0 | 33.40 → 33.40 | 16.6 → 16.7 | 3.1 → 3.3 | 0.0 → 0.0 | 1.000 → 1.000 | watch floor, cpuMean, p99 |
| first | dusk | Park to Strossmayerova | 40.9 → 41.0 | -0.25 | 37.0 → 36.0 | 33.40 → 33.40 | 14.8 → 14.2 | 2.5 → 2.5 | 0.0 → 0.0 | 1.000 → 1.000 | — |
| first | dusk | Entire route | 39.3 → 39.4 | -0.20 | 36.0 → 31.0 | 33.40 → 33.40 | 15.9 → 15.4 | 2.7 → 2.7 | 0.0 → 0.0 | 1.000 → 1.000 | watch floor |
| warm | dusk | New Fountain, standing | 39.9 → 40.3 | -1.01 | 38.0 → 39.0 | 33.40 → 33.40 | 15.5 → 14.8 | 2.5 → 2.5 | 0.0 → 0.0 | 1.000 → 1.000 | — |
| warm | dusk | New Fountain to Blue Fountain | 38.1 → 39.4 | -3.43 | 32.0 → 37.0 | 33.40 → 33.40 | 16.4 → 15.8 | 2.9 → 2.9 | 0.0 → 0.0 | 1.000 → 1.000 | standard fps [1] |
| warm | dusk | Blue Fountain, standing | 40.0 → 40.4 | -1.00 | 39.0 → 39.0 | 33.40 → 33.40 | 15.4 → 14.7 | 2.6 → 2.6 | 0.0 → 0.0 | 1.000 → 1.000 | — |
| warm | dusk | Opening view, standing | 37.4 → 38.0 | -1.60 | 36.0 → 37.0 | 33.40 → 33.40 | 16.9 → 16.4 | 3.1 → 3.1 | 0.0 → 0.0 | 1.000 → 1.000 | standard fps [1] |
| warm | dusk | Park to Strossmayerova | 41.0 → 40.9 | 0.25 | 38.0 → 34.0 | 33.40 → 33.40 | 14.8 → 14.3 | 2.5 → 2.5 | 0.0 → 0.0 | 1.000 → 1.000 | watch floor |
| warm | dusk | Entire route | 39.5 → 40.0 | -1.31 | 32.0 → 34.0 | 33.40 → 33.40 | 16.0 → 15.3 | 2.7 → 2.7 | 0.0 → 0.0 | 1.000 → 1.000 | — |
