# Golden hour by leg

Times in ms. Fixed scale 1. All GPU samples present.

## control / first (53.23 s)

Time-weighted mean using each frame until the next sample: 72.22 calls, 159,335 triangles.

| Leg | FPS / floor | p95 / p99 / max | >35 / >100 | CPU mean / p95 | GPU mean / p95 | Peak calls / triangles |
| --- | --- | --- | --- | --- | --- | --- |
| New Fountain, standing | 24.36 / 22 | 66.6 / 66.8 / 83.4 | 45 / 0 | 6.00 / 13.20 | 16.28 / 20.39 | 66 / 147323 |
| New Fountain to Blue Fountain | 19.98 / 3 | 116.7 / 300 / 500 | 145 / 21 | 8.13 / 18.50 | 16.08 / 20.76 | 87 / 207690 |
| Blue Fountain, standing | 27.20 / 23 | 50.1 / 83.3 / 83.4 | 33 / 0 | 4.50 / 9.70 | 15.05 / 18.86 | 65 / 149898 |
| Opening view, standing | 24.16 / 14 | 66.7 / 150.1 / 166.7 | 44 / 3 | 6.25 / 12.40 | 16.72 / 22.21 | 102 / 218564 |
| Park to Strossmayerova | 30.82 / 10 | 50 / 66.7 / 283.4 | 52 / 3 | 3.38 / 5.80 | 12.97 / 17.66 | 81 / 180311 |
| Entire route | 25.45 / 3 | 66.7 / 166.6 / 500 | 319 / 27 | 5.29 / 12.70 | 14.67 / 19.92 | 102 / 218564 |

## control / warm (50.40 s)

Time-weighted mean using each frame until the next sample: 71.87 calls, 158,560 triangles.

| Leg | FPS / floor | p95 / p99 / max | >35 / >100 | CPU mean / p95 | GPU mean / p95 | Peak calls / triangles |
| --- | --- | --- | --- | --- | --- | --- |
| New Fountain, standing | 32.91 / 29 | 50 / 66.7 / 99.9 | 10 / 0 | 2.98 / 4.20 | 13.41 / 17.68 | 66 / 147323 |
| New Fountain to Blue Fountain | 31.37 / 24 | 50 / 50.1 / 66.7 | 49 / 0 | 3.58 / 5.80 | 14.56 / 19.29 | 87 / 207345 |
| Blue Fountain, standing | 33.51 / 32 | 33.4 / 50 / 50 | 5 / 0 | 2.99 / 4.30 | 13.15 / 17.90 | 65 / 149898 |
| Opening view, standing | 31.00 / 25 | 50 / 50.1 / 66.7 | 15 / 0 | 3.90 / 6.00 | 15.45 / 20.16 | 102 / 218564 |
| Park to Strossmayerova | 34.45 / 28 | 33.4 / 50 / 50.1 | 19 / 0 | 2.76 / 4.00 | 12.13 / 17.08 | 81 / 180311 |
| Entire route | 32.88 / 24 | 49.9 / 50.1 / 99.9 | 98 / 0 | 3.16 / 4.80 | 13.41 / 18.84 | 102 / 218564 |

## split / first (50.43 s)

Time-weighted mean using each frame until the next sample: 76.06 calls, 155,436 triangles.

| Leg | FPS / floor | p95 / p99 / max | >35 / >100 | CPU mean / p95 | GPU mean / p95 | Peak calls / triangles |
| --- | --- | --- | --- | --- | --- | --- |
| New Fountain, standing | 29.00 / 22 | 50.1 / 83.3 / 83.3 | 20 / 0 | 4.45 / 10.20 | 14.70 / 18.72 | 66 / 147323 |
| New Fountain to Blue Fountain | 26.52 / 15 | 66.7 / 83.4 / 133.4 | 114 / 1 | 5.05 / 10.40 | 15.77 / 20.89 | 98 / 206531 |
| Blue Fountain, standing | 28.91 / 26 | 50 / 50.1 / 66.7 | 24 / 0 | 3.66 / 5.70 | 15.08 / 19.24 | 64 / 142912 |
| Opening view, standing | 27.40 / 23 | 66.7 / 83.4 / 99.9 | 22 / 0 | 4.77 / 8.90 | 16.83 / 20.86 | 115 / 218324 |
| Park to Strossmayerova | 33.03 / 29 | 33.4 / 50 / 66.6 | 21 / 0 | 3.11 / 4.40 | 12.96 / 17.70 | 89 / 177632 |
| Entire route | 29.58 / 15 | 50 / 83.3 / 133.4 | 201 / 1 | 4.00 / 7.80 | 14.50 / 19.72 | 115 / 218324 |

## split / warm (50.40 s)

Time-weighted mean using each frame until the next sample: 76.05 calls, 155,400 triangles.

| Leg | FPS / floor | p95 / p99 / max | >35 / >100 | CPU mean / p95 | GPU mean / p95 | Peak calls / triangles |
| --- | --- | --- | --- | --- | --- | --- |
| New Fountain, standing | 30.70 / 28 | 50 / 50.1 / 66.7 | 17 / 0 | 3.24 / 4.30 | 14.34 / 19.10 | 66 / 147323 |
| New Fountain to Blue Fountain | 31.37 / 26 | 49.9 / 50 / 66.8 | 26 / 0 | 3.64 / 4.90 | 14.83 / 19.60 | 98 / 206531 |
| Blue Fountain, standing | 32.11 / 30 | 33.4 / 50 / 50.1 | 8 / 0 | 3.23 / 5.40 | 13.96 / 18.55 | 63 / 142843 |
| Opening view, standing | 29.30 / 25 | 50 / 50.1 / 66.7 | 15 / 0 | 4.13 / 5.80 | 16.70 / 21.63 | 115 / 218324 |
| Park to Strossmayerova | 33.86 / 28 | 33.5 / 50 / 50.1 | 31 / 0 | 2.95 / 4.50 | 12.62 / 17.28 | 89 / 177632 |
| Entire route | 32.12 / 25 | 50 / 50.1 / 66.8 | 97 / 0 | 3.32 / 5.00 | 13.98 / 19.45 | 115 / 218324 |
