# Walking benchmark

Rows: regressions 0, alerts 36, misses 18, unknown 0

Control 35b5c3eb2f35c8cc6aa66cba1a75e0edced9c90a → candidate a986ec07bf5f1a192be6420267e7af5794680115
Route classic-v1. Pairs per configuration: 1. Medians shown as control → candidate.

Watch = paired loss above 5%. Regression = repeated loss beyond control spread.
Budget applies to warm passes. First passes are diagnostic.

## window / adaptive

ANGLE (Intel, Mesa Intel(R) UHD Graphics 620 (KBL GT2), OpenGL ES 3.2)

| Pass | Light | Section | FPS | Floor | p95 ms | GPU p95 ms | CPU mean ms | >100 ms | Scale | Findings |
|---|---|---|---|---|---|---|---|---|---|---|
| first | noon | New Fountain, standing | 47.5 → 40.9 | 40.0 → 38.0 | 33.4 → 33.4 | 14.2 → 14.3 | 1.9 → 2.3 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, gpuMean, cpuMean |
| first | noon | New Fountain to Blue Fountain | 48.4 → 44.0 | 43.0 → 24.0 | 33.4 → 33.4 | 14.6 → 14.1 | 2.0 → 2.6 | 0.0 → 1.0 | 1.000 → 0.790 | watch fps, floor, gpuMean, cpuMean, stalls, p99, scale, pixels |
| first | noon | Blue Fountain, standing | 49.0 → 44.6 | 44.0 → 40.0 | 33.4 → 33.4 | 13.6 → 12.7 | 1.8 → 2.1 | 0.0 → 0.0 | 1.000 → 0.722 | watch fps, floor, cpuMean, scale, pixels |
| first | noon | Opening view, standing | 45.2 → 38.4 | 43.0 → 32.0 | 33.4 → 33.4 | 15.3 → 20.4 | 2.2 → 2.9 | 0.0 → 0.0 | 1.000 → 0.637 | watch fps, floor, gpuP95, cpuMean, p99, scale, pixels |
| first | noon | Park to Strossmayerova | 53.7 → 29.3 | 47.0 → 8.0 | 33.4 → 66.7 | 12.7 → 13.6 | 1.5 → 2.9 | 0.0 → 11.0 | 1.000 → 0.555 | watch fps, floor, p95, gpuP95, cpuMean, stalls, p99, scale, pixels |
| first | noon | Entire route | 50.1 → 37.5 | 40.0 → 8.0 | 33.4 → 50.0 | 13.9 → 14.1 | 1.8 → 2.6 | 0.0 → 12.0 | 1.000 → 0.718 | watch fps, floor, p95, cpuMean, stalls, p99, scale, pixels |
| warm | noon | New Fountain, standing | 47.7 → 28.2 | 44.0 → 14.0 | 33.4 → 66.7 | 14.0 → 15.2 | 1.6 → 2.9 | 0.0 → 3.0 | 1.000 → 0.550 | watch fps, floor, p95, gpuP95, cpuMean, stalls, p99, scale, pixels / budget fps, floor, p95, stalls |
| warm | noon | New Fountain to Blue Fountain | 40.8 → 41.2 | 17.0 → 33.0 | 50.0 → 33.4 | 15.0 → 15.2 | 2.5 → 2.3 | 0.0 → 0.0 | 0.983 → 0.550 | watch scale, pixels / budget p95 |
| warm | noon | Blue Fountain, standing | 56.2 → 36.1 | 49.0 → 33.0 | 33.3 → 33.4 | 10.8 → 15.9 | 1.6 → 2.3 | 0.0 → 0.0 | 0.629 → 0.550 | watch fps, floor, gpuP95, cpuMean, p99, scale, pixels / budget fps, p95 |
| warm | noon | Opening view, standing | 51.0 → 38.6 | 48.0 → 36.0 | 33.4 → 33.4 | 13.9 → 19.6 | 2.2 → 2.6 | 0.0 → 0.0 | 0.830 → 0.550 | watch fps, floor, gpuP95, cpuMean, p99, scale, pixels / budget fps, p95 |
| warm | noon | Park to Strossmayerova | 48.6 → 38.6 | 40.0 → 29.0 | 33.4 → 33.4 | 12.5 → 13.0 | 1.8 → 2.1 | 0.0 → 0.0 | 0.948 → 0.550 | watch fps, floor, cpuMean, p99, scale, pixels / budget fps, floor, p95 |
| warm | noon | Entire route | 47.0 → 38.2 | 17.0 → 14.0 | 33.4 → 33.4 | 13.8 → 15.0 | 2.0 → 2.3 | 0.0 → 3.0 | 0.912 → 0.550 | watch fps, floor, gpuP95, cpuMean, stalls, scale, pixels / budget fps, floor, p95, stalls |
| first | golden | New Fountain, standing | 42.9 → 34.8 | 41.0 → 29.0 | 33.4 → 50.0 | 14.4 → 15.7 | 2.7 → 3.3 | 0.0 → 0.0 | 0.850 → 0.550 | watch fps, floor, p95, gpuP95, cpuMean, p99, scale, pixels |
| first | golden | New Fountain to Blue Fountain | 43.9 → 36.4 | 33.0 → 29.0 | 33.4 → 33.4 | 14.1 → 17.1 | 3.0 → 3.3 | 0.0 → 0.0 | 0.752 → 0.550 | watch fps, floor, gpuP95, cpuMean, p99, scale, pixels |
| first | golden | Blue Fountain, standing | 45.8 → 39.6 | 40.0 → 33.0 | 33.4 → 33.4 | 12.6 → 14.7 | 2.6 → 2.7 | 0.0 → 0.0 | 0.722 → 0.550 | watch fps, floor, gpuP95, cpuMean, p99, scale, pixels |
| first | golden | Opening view, standing | 41.4 → 36.4 | 36.0 → 34.0 | 33.4 → 33.4 | 14.3 → 19.5 | 3.4 → 3.4 | 0.0 → 0.0 | 0.722 → 0.550 | watch fps, floor, gpuP95, p99, scale, pixels |
| first | golden | Park to Strossmayerova | 48.4 → 36.9 | 44.0 → 29.0 | 33.4 → 33.4 | 11.8 → 15.2 | 2.4 → 2.9 | 0.0 → 0.0 | 0.722 → 0.550 | watch fps, floor, gpuP95, cpuMean, p99, scale, pixels |
| first | golden | Entire route | 45.4 → 36.7 | 33.0 → 29.0 | 33.4 → 33.4 | 13.7 → 16.3 | 2.7 → 3.1 | 0.0 → 0.0 | 0.743 → 0.550 | watch fps, floor, gpuP95, cpuMean, p99, scale, pixels |
| warm | golden | New Fountain, standing | 38.5 → 32.0 | 24.0 → 27.0 | 50.0 → 50.0 | 12.9 → 18.5 | 3.4 → 3.3 | 0.0 → 0.0 | 0.700 → 0.550 | watch fps, gpuMean, gpuP95, scale, pixels / budget fps, floor, p95 |
| warm | golden | New Fountain to Blue Fountain | 42.9 → 30.4 | 30.0 → 26.0 | 33.4 → 50.0 | 11.7 → 22.2 | 3.1 → 3.6 | 0.0 → 0.0 | 0.576 → 0.550 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, pixels / budget fps, floor, p95 |
| warm | golden | Blue Fountain, standing | 49.0 → 30.3 | 43.0 → 26.0 | 33.4 → 50.1 | 10.4 → 18.8 | 2.5 → 3.5 | 0.0 → 0.0 | 0.594 → 0.550 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, p99, scale, pixels / budget fps, floor, p95 |
| warm | golden | Opening view, standing | 47.4 → 31.3 | 42.0 → 28.0 | 33.4 → 50.1 | 12.2 → 21.7 | 2.9 → 3.7 | 0.0 → 0.0 | 0.594 → 0.550 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, p99, scale, pixels / budget fps, floor, p95 |
| warm | golden | Park to Strossmayerova | 50.6 → 35.0 | 45.0 → 22.0 | 33.4 → 50.0 | 10.9 → 16.5 | 2.3 → 3.0 | 0.0 → 1.0 | 0.663 → 0.550 | watch fps, floor, p95, gpuP95, cpuMean, stalls, p99, scale, pixels / budget fps, floor, p95, stalls |
| warm | golden | Entire route | 46.5 → 32.4 | 24.0 → 22.0 | 33.4 → 50.0 | 11.7 → 19.7 | 2.7 → 3.3 | 0.0 → 1.0 | 0.626 → 0.550 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, stalls, scale, pixels / budget fps, floor, p95, stalls |
| first | dusk | New Fountain, standing | 48.1 → 33.9 | 46.0 → 33.0 | 33.4 → 33.5 | 11.7 → 16.6 | 2.3 → 2.9 | 0.0 → 0.0 | 0.748 → 0.550 | watch fps, floor, gpuP95, cpuMean, p99, scale, pixels |
| first | dusk | New Fountain to Blue Fountain | 48.0 → 33.5 | 45.0 → 23.0 | 33.4 → 50.0 | 12.3 → 18.6 | 2.6 → 3.4 | 0.0 → 0.0 | 0.748 → 0.550 | watch fps, floor, p95, gpuP95, cpuMean, p99, scale, pixels |
| first | dusk | Blue Fountain, standing | 49.0 → 42.8 | 47.0 → 41.0 | 33.4 → 33.4 | 11.8 → 13.5 | 2.4 → 2.4 | 0.0 → 0.0 | 0.748 → 0.550 | watch fps, floor, gpuP95, scale, pixels |
| first | dusk | Opening view, standing | 45.8 → 39.8 | 42.0 → 34.0 | 33.4 → 33.4 | 13.3 → 14.4 | 2.8 → 3.0 | 0.0 → 0.0 | 0.748 → 0.550 | watch fps, floor, gpuP95, cpuMean, scale, pixels |
| first | dusk | Park to Strossmayerova | 49.3 → 36.8 | 42.0 → 27.0 | 33.4 → 33.5 | 11.1 → 12.8 | 2.3 → 2.9 | 0.0 → 0.0 | 0.748 → 0.550 | watch fps, floor, gpuP95, cpuMean, p99, scale, pixels |
| first | dusk | Entire route | 48.4 → 36.4 | 42.0 → 23.0 | 33.4 → 33.5 | 12.1 → 15.9 | 2.4 → 3.0 | 0.0 → 0.0 | 0.748 → 0.550 | watch fps, floor, gpuP95, cpuMean, p99, scale, pixels |
| warm | dusk | New Fountain, standing | 47.7 → 42.9 | 45.0 → 41.0 | 33.4 → 33.4 | 11.8 → 14.5 | 2.3 → 2.3 | 0.0 → 0.0 | 0.748 → 0.550 | watch fps, floor, gpuP95, scale, pixels / budget p95 |
| warm | dusk | New Fountain to Blue Fountain | 47.2 → 38.3 | 43.0 → 28.0 | 33.4 → 33.4 | 12.3 → 15.1 | 2.6 → 3.0 | 0.0 → 0.0 | 0.748 → 0.550 | watch fps, floor, gpuP95, cpuMean, p99, scale, pixels / budget fps, floor, p95 |
| warm | dusk | Blue Fountain, standing | 49.0 → 34.6 | 46.0 → 30.0 | 33.4 → 33.5 | 11.8 → 15.5 | 2.3 → 2.9 | 0.0 → 0.0 | 0.748 → 0.550 | watch fps, floor, gpuP95, cpuMean, p99, scale, pixels / budget fps, p95 |
| warm | dusk | Opening view, standing | 46.1 → 38.8 | 43.0 → 30.0 | 33.4 → 33.4 | 13.3 → 15.7 | 2.8 → 3.1 | 0.0 → 0.0 | 0.748 → 0.550 | watch fps, floor, gpuP95, cpuMean, p99, scale, pixels / budget fps, p95 |
| warm | dusk | Park to Strossmayerova | 48.6 → 47.9 | 43.0 → 31.0 | 33.4 → 33.4 | 11.2 → 10.4 | 2.3 → 2.3 | 0.0 → 0.0 | 0.748 → 0.646 | watch floor, scale, pixels / budget p95 |
| warm | dusk | Entire route | 47.9 → 42.1 | 43.0 → 25.0 | 33.4 → 33.4 | 12.2 → 13.9 | 2.5 → 2.6 | 0.0 → 0.0 | 0.748 → 0.592 | watch fps, floor, gpuP95, cpuMean, p99, scale, pixels / budget floor, p95 |
