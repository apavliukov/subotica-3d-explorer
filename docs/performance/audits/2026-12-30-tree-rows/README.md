# City Hall and Republic Square trees

Five trunks run along the front of City Hall to the cut in the lawn. Ten more
stand on the house side of Трг републике. The mature trees shade a clear aisle
in autumn. The bench and city relief stand on paving behind Bíró Károly.

| View | Winter before | Winter after | Autumn before | Autumn after |
| --- | --- | --- | --- | --- |
| Main front | [Winter](baseline-winter-hall.jpg) | [Winter](current-winter-hall.jpg) | [Autumn](baseline-autumn-hall.jpg) | [Autumn](current-autumn-hall.jpg) |
| Promenade | [Winter](baseline-winter-aisle.jpg) | [Winter](current-winter-aisle.jpg) | [Autumn](baseline-autumn-aisle.jpg) | [Autumn](current-autumn-aisle.jpg) |
| Bíró | [Winter](baseline-winter-corner.jpg) | [Winter](current-winter-corner.jpg) | [Autumn](baseline-autumn-corner.jpg) | [Autumn](current-autumn-corner.jpg) |
| City model | [Winter](baseline-winter-model.jpg) | [Winter](current-winter-model.jpg) | [Autumn](baseline-autumn-model.jpg) | [Autumn](current-autumn-model.jpg) |

## Settled snow

Local diagnostic against e5aad80 on AC power, Chrome with muted audio under
Xvfb, Intel UHD 620 (ANGLE GL-EGL). Two local Vite builds at fixed 960 × 540,
noon, clear sky and fixed people. In temporary copies, use the profiler's fixed
scale, move the camera to the same four positions and request consecutive frames.
After 12 warm-up frames, sample 60 frame intervals and WebGL timer queries.
Order AB, BA, AB. Each cell gives the median of three runs. GPU time uses the
median query per run and frame time uses the mean interval per run.
[Individual runs, camera positions, p95 and draw counts](timings.txt).

| View | GPU ms before / after | Frame ms before / after | Calls before / after | Extra triangles |
| --- | ---: | ---: | ---: | ---: |
| Main front | 10.63 / 10.94 | 16.67 / 16.67 | 140 / 140 | 19,800 |
| Promenade | 11.63 / 11.36 | 16.67 / 16.67 | 179 / 179 | 19,800 |
| Bíró | 11.60 / 9.52 | 16.66 / 16.67 | 79 / 80 | 25,168 |
| City model | 10.45 / 11.55 | 16.67 / 16.67 | 65 / 66 | 25,168 |

The trees and bench reuse existing instance batches. The relief shares the
northwest garden mesh. The enlarged batches can remain visible in more views,
including one extra draw beside Bíró. Autumn has 70 crowns instead of 55.
Switching back to winter removed the crowns. The new trunk centres clear the
sleigh, deer and theatre fir by over 16 m. The kiosk anchors did not move.

The first layout overlapped two parasols. The revised spacing leaves both
clear. Earlier adaptive runs dropped below 960 × 540, so their timings cannot
support an equal-resolution comparison. The initial GL probe reported software
rendering and stopped before loading the walk.

These short samples include scheduling noise. Iris Xe still needs a release
check for branch geometry, crown coverage and shadows. Samsung is unmeasured.
No new textures, effects or continuous draw loop.
