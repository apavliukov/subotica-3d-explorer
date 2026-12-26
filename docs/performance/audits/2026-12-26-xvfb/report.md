# Walking benchmark

Rows: regressions 0, alerts 57, misses 36, unknown 0

Control a076c26f35c26e7b4bfbd3c0ca8249462d7b3826 → candidate a076c26f35c26e7b4bfbd3c0ca8249462d7b3826 + local changes
Route classic-v1. Pairs per configuration: 1. Medians shown as control → candidate.

Watch = paired loss above 5%. Regression = repeated loss beyond control spread.
Budget applies to warm passes. First passes are diagnostic.

## window / fixed

ANGLE (Intel, Mesa Intel(R) UHD Graphics 620 (KBL GT2), OpenGL ES 3.2)

| Pass | Light | Section | FPS | Floor | p95 ms | GPU p95 ms | CPU mean ms | >100 ms | Scale | Findings |
|---|---|---|---|---|---|---|---|---|---|---|
| first | noon | New Fountain, standing | 38.0 → 31.0 | 36.0 → 20.0 | 33.4 → 50.1 | 15.7 → 16.6 | 2.2 → 3.2 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, p99 |
| first | noon | New Fountain to Blue Fountain | 34.1 → 34.1 | 20.0 → 22.0 | 50.0 → 50.0 | 15.3 → 15.7 | 3.1 → 3.0 | 0.0 → 0.0 | 1.000 → 1.000 | watch gpuMean |
| first | noon | Blue Fountain, standing | 30.2 → 30.7 | 22.0 → 19.0 | 50.1 → 50.0 | 14.7 → 16.6 | 3.1 → 3.1 | 0.0 → 0.0 | 1.000 → 1.000 | watch floor, gpuMean, gpuP95 |
| first | noon | Opening view, standing | 39.6 → 33.6 | 39.0 → 31.0 | 33.4 → 33.4 | 15.4 → 16.7 | 2.4 → 2.8 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, gpuMean, gpuP95, cpuMean, p99 |
| first | noon | Park to Strossmayerova | 40.9 → 22.3 | 21.0 → 12.0 | 33.4 → 66.7 | 12.9 → 26.2 | 1.9 → 3.9 | 0.0 → 4.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, stalls, p99 |
| first | noon | Entire route | 37.3 → 28.9 | 20.0 → 12.0 | 50.0 → 50.1 | 14.6 → 22.7 | 2.4 → 3.3 | 0.0 → 4.0 | 1.000 → 1.000 | watch fps, floor, gpuMean, gpuP95, cpuMean, stalls, p99 |
| warm | noon | New Fountain, standing | 43.7 → 25.9 | 42.0 → 23.0 | 33.4 → 50.1 | 13.7 → 14.8 | 1.7 → 3.4 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, p99 / budget fps, floor, p95 |
| warm | noon | New Fountain to Blue Fountain | 42.1 → 26.3 | 40.0 → 20.0 | 33.4 → 50.1 | 14.0 → 16.0 | 2.0 → 4.2 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, p99 / budget fps, floor, p95 |
| warm | noon | Blue Fountain, standing | 42.8 → 33.4 | 41.0 → 25.0 | 33.4 → 50.0 | 13.6 → 14.6 | 1.8 → 2.4 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, p99 / budget fps, floor, p95 |
| warm | noon | Opening view, standing | 40.6 → 34.0 | 39.0 → 23.0 | 33.4 → 50.0 | 14.8 → 16.1 | 2.3 → 3.1 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, p99 / budget fps, floor, p95 |
| warm | noon | Park to Strossmayerova | 44.9 → 32.8 | 41.0 → 14.0 | 33.4 → 66.6 | 12.3 → 13.2 | 1.6 → 2.6 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, p99 / budget fps, floor, p95 |
| warm | noon | Entire route | 43.2 → 30.2 | 39.0 → 14.0 | 33.4 → 50.1 | 13.6 → 15.1 | 1.9 → 3.1 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, p99 / budget fps, floor, p95 |
| first | golden | New Fountain, standing | 21.6 → 32.8 | 15.0 → 30.0 | 83.3 → 50.0 | 17.9 → 19.4 | 5.9 → 3.2 | 2.0 → 0.0 | 1.000 → 1.000 | watch gpuP95 |
| first | golden | New Fountain to Blue Fountain | 34.8 → 30.2 | 14.0 → 21.0 | 50.0 → 50.0 | 16.8 → 21.8 | 3.3 → 4.1 | 2.0 → 0.0 | 1.000 → 1.000 | watch fps, gpuMean, gpuP95, cpuMean |
| first | golden | Blue Fountain, standing | 39.3 → 33.4 | 38.0 → 27.0 | 33.4 → 49.9 | 15.6 → 18.2 | 2.5 → 3.2 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, p99 |
| first | golden | Opening view, standing | 37.6 → 29.1 | 37.0 → 27.0 | 33.4 → 50.0 | 16.6 → 21.6 | 3.1 → 4.2 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, p99 |
| first | golden | Park to Strossmayerova | 40.3 → 35.8 | 37.0 → 23.0 | 33.4 → 50.0 | 14.6 → 16.2 | 2.4 → 2.9 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, p95, gpuMean, gpuP95, cpuMean, p99 |
| first | golden | Entire route | 36.3 → 32.8 | 14.0 → 21.0 | 49.9 → 50.0 | 16.4 → 20.0 | 3.0 → 3.4 | 4.0 → 0.0 | 1.000 → 1.000 | watch fps, gpuMean, gpuP95, cpuMean |
| warm | golden | New Fountain, standing | 37.4 → 39.9 | 34.0 → 38.0 | 33.4 → 33.4 | 15.9 → 16.0 | 2.5 → 2.3 | 0.0 → 0.0 | 1.000 → 1.000 | budget fps, p95 |
| warm | golden | New Fountain to Blue Fountain | 37.7 → 38.8 | 33.0 → 33.0 | 33.4 → 33.4 | 16.0 → 16.0 | 2.9 → 2.7 | 0.0 → 0.0 | 1.000 → 1.000 | budget fps, p95 |
| warm | golden | Blue Fountain, standing | 39.1 → 40.9 | 37.0 → 39.0 | 33.4 → 33.4 | 15.4 → 14.4 | 2.5 → 2.4 | 0.0 → 0.0 | 1.000 → 1.000 | budget p95 |
| warm | golden | Opening view, standing | 36.8 → 39.0 | 36.0 → 37.0 | 33.4 → 33.4 | 16.8 → 16.4 | 3.1 → 2.9 | 0.0 → 0.0 | 1.000 → 1.000 | budget fps, p95 |
| warm | golden | Park to Strossmayerova | 39.9 → 38.9 | 33.0 → 33.0 | 33.4 → 33.4 | 14.8 → 15.1 | 2.4 → 2.5 | 0.0 → 0.0 | 1.000 → 1.000 | watch cpuMean, p99 / budget fps, p95 |
| warm | golden | Entire route | 38.6 → 39.2 | 33.0 → 33.0 | 33.4 → 33.4 | 15.7 → 15.6 | 2.6 → 2.6 | 0.0 → 0.0 | 1.000 → 1.000 | budget fps, p95 |
| first | dusk | New Fountain, standing | 39.6 → 39.8 | 37.0 → 38.0 | 33.4 → 33.4 | 14.8 → 14.7 | 2.3 → 2.2 | 0.0 → 0.0 | 1.000 → 1.000 | watch p99 |
| first | dusk | New Fountain to Blue Fountain | 39.0 → 39.5 | 36.0 → 38.0 | 33.4 → 33.4 | 15.2 → 15.2 | 2.6 → 2.6 | 0.0 → 0.0 | 1.000 → 1.000 | — |
| first | dusk | Blue Fountain, standing | 40.2 → 40.7 | 38.0 → 38.0 | 33.4 → 33.4 | 14.8 → 14.4 | 2.3 → 2.3 | 0.0 → 0.0 | 1.000 → 1.000 | — |
| first | dusk | Opening view, standing | 34.6 → 38.9 | 33.0 → 38.0 | 33.4 → 33.4 | 19.1 → 15.3 | 3.2 → 2.8 | 0.0 → 0.0 | 1.000 → 1.000 | — |
| first | dusk | Park to Strossmayerova | 41.2 → 41.2 | 35.0 → 33.0 | 33.4 → 33.4 | 14.3 → 14.0 | 2.2 → 2.2 | 0.0 → 0.0 | 1.000 → 1.000 | watch floor |
| first | dusk | Entire route | 39.6 → 40.3 | 33.0 → 33.0 | 33.4 → 33.4 | 15.3 → 14.7 | 2.4 → 2.4 | 0.0 → 0.0 | 1.000 → 1.000 | — |
| warm | dusk | New Fountain, standing | 43.6 → 40.3 | 42.0 → 39.0 | 33.4 → 33.4 | 9.2 → 14.7 | 2.1 → 2.2 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, gpuMean, gpuP95 / budget p95 |
| warm | dusk | New Fountain to Blue Fountain | 41.2 → 39.1 | 30.0 → 36.0 | 33.4 → 33.4 | 12.9 → 15.1 | 2.5 → 2.6 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, gpuMean, gpuP95 / budget fps, p95 |
| warm | dusk | Blue Fountain, standing | 41.9 → 40.9 | 38.0 → 40.0 | 33.4 → 33.4 | 14.2 → 14.4 | 2.3 → 2.3 | 0.0 → 0.0 | 1.000 → 1.000 | watch gpuMean / budget p95 |
| warm | dusk | Opening view, standing | 41.4 → 38.7 | 40.0 → 37.0 | 33.4 → 33.4 | 10.6 → 15.7 | 2.6 → 2.9 | 0.0 → 0.0 | 1.000 → 1.000 | watch fps, floor, gpuMean, gpuP95, cpuMean, p99 / budget fps, p95 |
| warm | dusk | Park to Strossmayerova | 36.7 → 41.1 | 22.0 → 36.0 | 50.0 → 33.4 | 14.5 → 13.8 | 2.7 → 2.2 | 0.0 → 0.0 | 1.000 → 1.000 | budget p95 |
| warm | dusk | Entire route | 39.8 → 40.1 | 22.0 → 36.0 | 33.4 → 33.4 | 14.2 → 14.7 | 2.5 → 2.4 | 0.0 → 0.0 | 1.000 → 1.000 | watch gpuMean / budget p95 |

## window / adaptive

ANGLE (Intel, Mesa Intel(R) UHD Graphics 620 (KBL GT2), OpenGL ES 3.2)

| Pass | Light | Section | FPS | Floor | p95 ms | GPU p95 ms | CPU mean ms | >100 ms | Scale | Findings |
|---|---|---|---|---|---|---|---|---|---|---|
| first | noon | New Fountain, standing | 43.8 → 37.7 | 31.0 → 34.0 | 33.4 → 33.4 | 12.2 → 14.4 | 2.4 → 2.2 | 0.0 → 0.0 | 0.740 → 1.000 | watch fps, gpuMean, gpuP95 |
| first | noon | New Fountain to Blue Fountain | 48.1 → 45.0 | 44.0 → 35.0 | 33.4 → 33.4 | 11.9 → 12.6 | 2.0 → 2.1 | 0.0 → 0.0 | 0.776 → 0.851 | watch fps, floor, gpuMean, gpuP95, cpuMean |
| first | noon | Blue Fountain, standing | 48.8 → 44.8 | 45.0 → 41.0 | 33.4 → 33.4 | 11.3 → 12.3 | 1.8 → 1.8 | 0.0 → 0.0 | 0.780 → 0.850 | watch fps, floor, gpuP95 |
| first | noon | Opening view, standing | 44.9 → 43.2 | 43.0 → 41.0 | 33.4 → 33.4 | 13.1 → 13.3 | 2.2 → 2.2 | 0.0 → 0.0 | 0.780 → 0.850 | — |
| first | noon | Park to Strossmayerova | 48.8 → 43.1 | 41.0 → 17.0 | 33.4 → 50.0 | 10.8 → 10.6 | 1.7 → 2.2 | 0.0 → 1.0 | 0.844 → 0.730 | watch fps, floor, p95, cpuMean, stalls, p99, scale, pixels |
| first | noon | Entire route | 47.7 → 43.4 | 31.0 → 17.0 | 33.4 → 33.4 | 11.7 → 12.6 | 1.9 → 2.1 | 0.0 → 1.0 | 0.800 → 0.818 | watch fps, floor, gpuP95, cpuMean, stalls, p99 |
| warm | noon | New Fountain, standing | 43.3 → 45.4 | 38.0 → 44.0 | 33.4 → 33.4 | 13.3 → 12.6 | 1.8 → 1.7 | 0.0 → 0.0 | 0.910 → 0.873 | watch pixels / budget p95 |
| warm | noon | New Fountain to Blue Fountain | 39.8 → 45.6 | 13.0 → 40.0 | 50.0 → 33.4 | 12.4 → 13.0 | 2.7 → 1.9 | 2.0 → 0.0 | 0.665 → 0.873 | budget p95 |
| warm | noon | Blue Fountain, standing | 50.6 → 46.4 | 47.0 → 43.0 | 33.4 → 33.4 | 10.9 → 12.2 | 1.7 → 1.7 | 0.0 → 0.0 | 0.727 → 0.873 | watch fps, floor, gpuMean, gpuP95 / budget p95 |
| warm | noon | Opening view, standing | 46.0 → 42.5 | 44.0 → 41.0 | 33.4 → 33.4 | 12.6 → 14.2 | 2.2 → 2.2 | 0.0 → 0.0 | 0.760 → 0.873 | watch fps, floor, gpuMean, gpuP95 / budget p95 |
| warm | noon | Park to Strossmayerova | 48.9 → 48.3 | 44.0 → 44.0 | 33.4 → 33.4 | 11.2 → 11.0 | 1.6 → 1.6 | 0.0 → 0.0 | 0.866 → 0.885 | budget p95 |
| warm | noon | Entire route | 45.3 → 46.4 | 13.0 → 40.0 | 33.4 → 33.4 | 12.1 → 12.5 | 2.0 → 1.8 | 2.0 → 0.0 | 0.788 → 0.878 | budget p95 |
| first | golden | New Fountain, standing | 41.5 → 40.2 | 34.0 → 38.0 | 33.4 → 33.4 | 14.3 → 14.7 | 2.7 → 2.6 | 0.0 → 0.0 | 0.806 → 0.943 | — |
| first | golden | New Fountain to Blue Fountain | 44.9 → 39.3 | 38.0 → 34.0 | 33.4 → 33.4 | 12.9 → 15.1 | 2.5 → 2.8 | 0.0 → 0.0 | 0.754 → 0.943 | watch fps, floor, gpuMean, gpuP95, cpuMean |
| first | golden | Blue Fountain, standing | 46.2 → 44.1 | 35.0 → 38.0 | 33.4 → 33.4 | 11.5 → 13.1 | 2.4 → 2.5 | 0.0 → 0.0 | 0.664 → 0.812 | watch gpuMean, gpuP95 |
| first | golden | Opening view, standing | 47.0 → 42.1 | 45.0 → 41.0 | 33.4 → 33.4 | 12.9 → 14.3 | 2.6 → 2.9 | 0.0 → 0.0 | 0.692 → 0.801 | watch fps, floor, gpuMean, gpuP95, cpuMean |
| first | golden | Park to Strossmayerova | 45.7 → 44.9 | 28.0 → 38.0 | 33.4 → 33.4 | 10.6 → 12.7 | 2.5 → 2.2 | 0.0 → 0.0 | 0.649 → 0.801 | watch gpuMean, gpuP95 |
| first | golden | Entire route | 45.2 → 42.3 | 28.0 → 32.0 | 33.4 → 33.4 | 12.6 → 14.2 | 2.5 → 2.5 | 0.0 → 0.0 | 0.703 → 0.858 | watch fps, gpuMean, gpuP95 |
| warm | golden | New Fountain, standing | 47.2 → 42.4 | 44.0 → 40.0 | 33.4 → 33.4 | 12.3 → 14.6 | 2.1 → 2.2 | 0.0 → 0.0 | 0.748 → 0.801 | watch fps, floor, gpuMean, gpuP95, cpuMean / budget p95 |
| warm | golden | New Fountain to Blue Fountain | 44.6 → 42.7 | 39.0 → 37.0 | 33.4 → 33.4 | 12.8 → 13.7 | 2.5 → 2.6 | 0.0 → 0.0 | 0.748 → 0.801 | watch floor, gpuP95 / budget p95 |
| warm | golden | Blue Fountain, standing | 46.0 → 44.9 | 43.0 → 42.0 | 33.4 → 33.4 | 12.2 → 12.8 | 2.2 → 2.2 | 0.0 → 0.0 | 0.748 → 0.801 | watch gpuP95 / budget p95 |
| warm | golden | Opening view, standing | 44.2 → 42.4 | 43.0 → 40.0 | 33.4 → 33.4 | 13.6 → 13.9 | 2.7 → 2.8 | 0.0 → 0.0 | 0.748 → 0.801 | watch floor / budget p95 |
| warm | golden | Park to Strossmayerova | 48.1 → 46.4 | 44.0 → 36.0 | 33.4 → 33.4 | 11.6 → 12.2 | 2.1 → 2.2 | 0.0 → 0.0 | 0.757 → 0.801 | watch floor / budget p95 |
| warm | golden | Entire route | 46.3 → 44.3 | 39.0 → 36.0 | 33.4 → 33.4 | 12.5 → 13.2 | 2.3 → 2.4 | 0.0 → 0.0 | 0.752 → 0.801 | watch floor, gpuP95 / budget p95 |
| first | dusk | New Fountain, standing | 47.4 → 30.3 | 44.0 → 22.0 | 33.4 → 66.7 | 12.0 → 11.3 | 2.0 → 4.8 | 0.0 → 1.0 | 0.808 → 0.598 | watch fps, floor, p95, gpuMean, cpuMean, stalls, p99, scale, pixels |
| first | dusk | New Fountain to Blue Fountain | 44.5 → 44.0 | 40.0 → 26.0 | 33.4 → 33.4 | 12.8 → 11.2 | 2.4 → 2.6 | 0.0 → 0.0 | 0.808 → 0.598 | watch floor, cpuMean, p99, scale, pixels |
| first | dusk | Blue Fountain, standing | 47.2 → 47.4 | 44.0 → 45.0 | 33.4 → 33.4 | 12.1 → 10.5 | 2.1 → 2.1 | 0.0 → 0.0 | 0.808 → 0.550 | watch scale, pixels |
| first | dusk | Opening view, standing | 44.6 → 48.2 | 42.0 → 46.0 | 33.4 → 33.4 | 13.4 → 11.4 | 2.5 → 2.4 | 0.0 → 0.0 | 0.808 → 0.550 | watch scale, pixels |
| first | dusk | Park to Strossmayerova | 48.1 → 49.3 | 44.0 → 46.0 | 33.4 → 33.4 | 11.3 → 9.8 | 2.0 → 2.0 | 0.0 → 0.0 | 0.808 → 0.553 | watch scale, pixels |
| first | dusk | Entire route | 46.4 → 45.4 | 40.0 → 22.0 | 33.4 → 33.4 | 12.4 → 10.7 | 2.2 → 2.4 | 0.0 → 1.0 | 0.808 → 0.569 | watch floor, cpuMean, stalls, p99, scale, pixels |
| warm | dusk | New Fountain, standing | 46.8 → 46.2 | 44.0 → 42.0 | 33.4 → 33.4 | 12.4 → 11.1 | 2.1 → 2.1 | 0.0 → 0.0 | 0.808 → 0.594 | watch scale, pixels / budget p95 |
| warm | dusk | New Fountain to Blue Fountain | 45.5 → 48.3 | 42.0 → 45.0 | 33.4 → 33.4 | 12.9 → 11.3 | 2.4 → 2.3 | 0.0 → 0.0 | 0.808 → 0.594 | watch scale, pixels / budget p95 |
| warm | dusk | Blue Fountain, standing | 42.9 → 50.0 | 33.0 → 49.0 | 33.4 → 33.4 | 12.2 → 10.5 | 2.4 → 2.1 | 0.0 → 0.0 | 0.807 → 0.594 | watch scale, pixels / budget p95 |
| warm | dusk | Opening view, standing | 46.0 → 46.8 | 41.0 → 45.0 | 33.4 → 33.4 | 11.9 → 11.8 | 2.5 → 2.4 | 0.0 → 0.0 | 0.687 → 0.594 | watch scale, pixels / budget p95 |
| warm | dusk | Park to Strossmayerova | 49.9 → 49.7 | 47.0 → 46.0 | 33.4 → 33.4 | 11.0 → 10.6 | 2.0 → 2.0 | 0.0 → 0.0 | 0.751 → 0.616 | watch scale, pixels / budget p95 |
| warm | dusk | Entire route | 47.1 → 48.6 | 32.0 → 42.0 | 33.4 → 33.4 | 12.2 → 11.0 | 2.2 → 2.1 | 0.0 → 0.0 | 0.773 → 0.603 | watch scale, pixels / budget p95 |
