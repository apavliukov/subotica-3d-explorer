# Golden hour by leg

Times in ms. Fixed scale 1. All GPU samples present.

## separate / first (50.40 s)

| Leg | FPS / floor | p95 / p99 / max | >35 / >100 | CPU mean / p95 | GPU mean / p95 | Peak calls / triangles |
| --- | --- | --- | --- | --- | --- | --- |
| New Fountain, standing | 31.21 / 29 | 50 / 50.1 / 50.1 | 13 / 0 | 3.69 / 5.10 | 14.51 / 18.89 | 66 / 147323 |
| New Fountain to Blue Fountain | 31.05 / 20 | 50 / 50.1 / 116.6 | 52 / 1 | 3.91 / 6.20 | 14.36 / 19.57 | 87 / 207345 |
| Blue Fountain, standing | 34.11 / 34 | 33.4 / 50 / 50.1 | 2 / 0 | 3.05 / 4.00 | 13.18 / 17.88 | 65 / 149898 |
| Opening view, standing | 33.00 / 32 | 33.4 / 50 / 50 | 5 / 0 | 3.58 / 4.60 | 14.60 / 19.38 | 102 / 218564 |
| Park to Strossmayerova | 33.60 / 27 | 49.9 / 50 / 50.1 | 36 / 0 | 3.00 / 4.70 | 12.37 / 17.08 | 81 / 180311 |
| Entire route | 32.54 / 20 | 50 / 50.1 / 116.6 | 108 / 1 | 3.41 / 5.20 | 13.49 / 18.83 | 102 / 218564 |

## separate / warm (50.38 s)

| Leg | FPS / floor | p95 / p99 / max | >35 / >100 | CPU mean / p95 | GPU mean / p95 | Peak calls / triangles |
| --- | --- | --- | --- | --- | --- | --- |
| New Fountain, standing | 32.00 / 28 | 50 / 66.7 / 66.7 | 11 / 0 | 3.00 / 4.30 | 13.81 / 18.67 | 66 / 147323 |
| New Fountain to Blue Fountain | 33.24 / 31 | 33.4 / 50 / 50.1 | 16 / 0 | 3.32 / 4.60 | 14.06 / 19.16 | 87 / 207345 |
| Blue Fountain, standing | 34.20 / 33 | 33.4 / 50 / 50 | 3 / 0 | 2.95 / 3.90 | 13.12 / 17.71 | 65 / 149898 |
| Opening view, standing | 32.00 / 31 | 33.4 / 50 / 50 | 7 / 0 | 3.59 / 4.60 | 14.80 / 19.92 | 102 / 218564 |
| Park to Strossmayerova | 35.41 / 33 | 33.4 / 50 / 50.1 | 14 / 0 | 2.74 / 3.70 | 11.99 / 16.96 | 81 / 180311 |
| Entire route | 33.92 / 28 | 33.4 / 50 / 66.7 | 51 / 0 | 3.05 / 4.30 | 13.18 / 18.75 | 102 / 218564 |

## merged / first (50.38 s)

| Leg | FPS / floor | p95 / p99 / max | >35 / >100 | CPU mean / p95 | GPU mean / p95 | Peak calls / triangles |
| --- | --- | --- | --- | --- | --- | --- |
| New Fountain, standing | 29.50 / 23 | 50 / 83.2 / 83.4 | 22 / 0 | 3.99 / 7.50 | 14.22 / 18.92 | 65 / 147322 |
| New Fountain to Blue Fountain | 33.04 / 30 | 33.4 / 50 / 50.1 | 19 / 0 | 3.58 / 4.90 | 13.74 / 18.89 | 86 / 207344 |
| Blue Fountain, standing | 34.00 / 33 | 33.4 / 49.9 / 50 | 4 / 0 | 3.01 / 4.00 | 12.93 / 17.82 | 64 / 149897 |
| Opening view, standing | 33.91 / 33 | 33.4 / 50 / 50 | 3 / 0 | 3.46 / 4.30 | 14.35 / 19.23 | 101 / 218563 |
| Park to Strossmayerova | 35.00 / 29 | 33.4 / 50 / 66.7 | 31 / 0 | 2.83 / 3.80 | 11.90 / 16.64 | 80 / 180310 |
| Entire route | 33.62 / 23 | 33.4 / 50 / 83.4 | 79 / 0 | 3.25 / 4.70 | 13.03 / 18.33 | 101 / 218563 |

## merged / warm (50.38 s)

| Leg | FPS / floor | p95 / p99 / max | >35 / >100 | CPU mean / p95 | GPU mean / p95 | Peak calls / triangles |
| --- | --- | --- | --- | --- | --- | --- |
| New Fountain, standing | 32.40 / 29 | 50 / 50.1 / 66.7 | 12 / 0 | 3.07 / 4.80 | 13.57 / 18.10 | 65 / 147322 |
| New Fountain to Blue Fountain | 33.30 / 28 | 33.4 / 50 / 66.7 | 13 / 0 | 3.23 / 4.40 | 13.61 / 18.70 | 86 / 207689 |
| Blue Fountain, standing | 34.09 / 33 | 33.5 / 50 / 50.1 | 8 / 0 | 2.87 / 3.60 | 12.56 / 17.75 | 64 / 149897 |
| Opening view, standing | 32.60 / 31 | 50 / 50 / 50 | 10 / 0 | 3.60 / 4.70 | 14.54 / 19.30 | 101 / 218563 |
| Park to Strossmayerova | 36.32 / 33 | 33.4 / 49.9 / 50.1 | 9 / 0 | 2.66 / 3.60 | 11.53 / 16.49 | 80 / 180310 |
| Entire route | 34.38 / 28 | 33.4 / 50 / 66.7 | 52 / 0 | 2.99 / 4.20 | 12.75 / 18.15 | 101 / 218563 |
