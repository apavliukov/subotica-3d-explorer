# Release 1.2 against 1.1.1, 29 December 2026

Question: does [pull request 11](https://github.com/apavliukov/subotica-3d-explorer/pull/11) make the walk slower?

**Barely as a whole, but one ordinary view is over the 5% allowance.** Whole routes on Iris Xe lose up to 2.9%.
The opening view at golden hour loses 8.1% on the route, in every round, and 2.5% when measured alone. All FPS limits
hold and there are fewer long gaps than in 1.1.1. Samsung holds 60 FPS. The download grows by 370 kB.

## Builds and method

| Name in the files | Commit |
| --- | --- |
| main (control) | 273129e, tag v1.1.1 |
| all | 934a358, release/1.2 |

Production builds, each with its own `scene.json`, adaptive scale, muted, `clouds=cumulus&moon=full`.
[patch9.py](patch9.py) adds the routes below and draws the finds in the automatic walk of both builds.

- **Iris Xe 46A6**, native full screen 2560 × 1600, AC, order reversed every other round. Three rounds of `classic-v1` at golden
  hour and dusk and of `places-v1` at night and golden hour. Two rounds of `circle-v1` in autumn, golden hour.
- `places-v1` ([views](places.jpg)): the approach to the circle, the circle from 35 m above, Bíró, the Holy Trinity, the
  reaper and the turn to City Hall, the approach to the library, the library, the car park. `circle-v1` is its first three.
- **Samsung SM-S928B**, 1.2 alone: `places-v1`, `circle-v1` in autumn, light switches. Then three loads of each build.
  Charging, battery 28 °C at most.

## Warm results on Iris Xe

Median FPS / worst second in any round. Positive loss is slower.

| Whole route | Rounds | 1.1.1 | 1.2 | Median paired loss |
| --- | ---: | ---: | ---: | ---: |
| Classic, golden | 3 | 53.6 / 31 | 53.2 / 34 | 0.9% |
| Classic, dusk | 3 | 54.0 / 32 | 52.9 / 32 | 2.1% |
| New places, night | 3 | 55.6 / 33 | 53.9 / 34 | 2.9% |
| New places, golden | 3 | 53.6 / 30 | 52.8 / 37 | 1.4% |
| Circle in autumn, golden | 2 | 46.3 / 36 | 46.6 / 36 | −1.1% |

Sections over the allowance:

| Section | Loss by round | Reading |
| --- | --- | --- |
| Opening view, golden | 11.5, 7.7, 8.1% | **Over**, 48.6 to 43.0 FPS. See below |
| Circle from above, golden | 9.5, 9.1, 6.3% | **Over**, 50.8 to 45.9 FPS. A visitor cannot stand there |
| Blue Fountain, dusk | 9.8, −15.6, 12.1% | Not conclusive |

The library (at most 2.8%), the Holy Trinity, the reaper, Bíró and the car park stay within the allowance.
Autumn at the circle is too noisy to judge by section: −11.8 and 11.4% from above.

**First passes** over the allowance: Bíró in autumn 10.8% (two rounds, warm −8.8%), the circle from above 5.8%, the turn from the
reaper at night 5.5%, the Blue Fountain at dusk 5.1%.

**Limits.** The lowest section mean is 42.2 FPS, the worst second 31, the highest p95 33.5 ms and the GPU mean stays under 18 ms.
JavaScript reaches 5.8 ms in one section of one round, over the limit of 5. At the New Fountain at golden hour
its median is 5.1 ms, 4.3 in 1.1.1. All sections and rounds: [iris.txt](iris.txt).

## Opening view

1.2 submits about 370,000 triangles here against 310,000. The library stands behind City Hall and is still drawn: the
sculptures are 34,000 of the added triangles, the parked cars 11,600. A separate run stood in this view at golden hour, four rounds with a rotating order:

| Build | Warm FPS | Median loss | Loss by round |
| --- | ---: | ---: | --- |
| 1.1.1 | 45.3 | | |
| 1.2 | 43.8 | 2.5% | 0.1, 4.9, 6.8, −4.1% |
| 1.2 without the sculptures | 46.0 | −0.3% | −8.4, 0.5, 0.1, −0.7% |
| 1.2 without the cars | 45.4 | −1.5% | −0.2, 4.0, −2.7, −4.4% |

The first passes show no loss (−0.4%). So a loss is likely but smaller than 8%, and the spread is too wide to name the cause. Not drawing
hidden or distant sculptures is the first thing to try. [Table](iris-opening.txt).

**Accepted by the owner on 29 December 2026 for 1.2.0:** the loss in the opening view. It is to be optimized later.

## Gaps over 100 ms

1.2 does not have more of them than 1.1.1, over the same number of recordings:

| | 1.1.1 | 1.2 |
| --- | ---: | ---: |
| Classic route | 6 | 2 |
| New places | 3 | 4 |
| Autumn | 0 | 0 |

All are 100 to 117 ms. In the separate run of the opening view 1.1.1 had 2, 1.2 none. The gap that came in every round there at dusk in the
[1.1.1 run](../2026-12-29-release-1.1.1/README.md) appeared once in 1.1.1 this time and not in 1.2.

## Light switches and load

| Longest gap, one round | Iris Xe, 1.1.1 | Iris Xe, 1.2 | Samsung, 1.2 |
| --- | ---: | ---: | ---: |
| First switch to each light | 0.03–0.90 s | 0.03–0.92 s | 0.05–0.27 s |
| Later switches | 100 ms | 50 ms | 100 ms |

Nothing is drawn on the welcome card, after a switch or on a pause.

**The JavaScript of the build grew from 319 to 690 kB with gzip,** almost all of it the library sculptures, in the main bundle. On Samsung Start was
possible after 0.69–1.73 s against 0.59–0.74 s. The files came uncompressed over the debugging connection, so this shows
the direction and not real load times. The long task that parses the page takes about 0.04 s more. The estimate for 10 Mbit/s is 0.3 s more. Loading heavy models
after the start is planned for 1.3.

## Samsung

60 FPS in every section, no frame over 17 ms, the new car shader included. [Table](samsung.txt).

## Not covered

The classic route at night and noon, autumn away from the circle and at night, the reaper's jugs, touch, sound, heat over a long
walk, a real mobile network, skies other than cumulus, photo mode, the `/map` page.

## Files

Raw: [iris.tar.xz](iris.tar.xz), [iris-opening.tar.xz](iris-opening.tar.xz), [samsung.tar.xz](samsung.tar.xz). Runners: [release9.py](release9.py),
[load9.py](load9.py), [opening10.py](opening10.py) with [patch10.py](patch10.py), and
[switch3.mjs](../2026-12-29-device-batch-4/switch3.mjs) and [phone_tidy.py](../2026-12-29-device-batch-4/phone_tidy.py) beside them.
Tables: [cmp9.py](cmp9.py), [open10.py](open10.py). Switch gaps: [iris-switch.txt](iris-switch.txt).
