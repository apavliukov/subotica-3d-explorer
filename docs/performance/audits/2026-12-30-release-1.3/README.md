# Release 1.3 against 1.2.0, 30 December 2026

Question: does [pull request 41](https://github.com/apavliukov/subotica-3d-explorer/pull/41) make the walk slower?

**Yes, in places. Accepted by the owner.** Whole routes on Iris Xe lose at most 4.0%, inside the 5% allowance, but six
sections are over it. The clearest is the walk along the main front at night: 12.2%, over the limit in every round.
Two sections fall just below 40 FPS in one round of three. The gaps over 100 ms of 1.2.0 are gone. Samsung holds 60 FPS.

## Builds and method

| Name in the files | Commit |
| --- | --- |
| main (control) | 5403621, v1.2.0 |
| all | ca25066, release/1.3 |
| allfar, nofigures | ca25066 with the library figures always drawn, and without them |

Production builds, each with its own `scene.json`, adaptive scale, muted, `clouds=cumulus&moon=full`. [patch13.py](patch13.py) adds
the routes below, draws the finds in the automatic walk and uses the new point between the fountains in both builds.

- **Iris Xe 46A6**, native full screen 2560 × 1600, AC, order reversed every other round. Three rounds of `classic-v1` at golden hour, dusk and
  noon and of `winter-v1` at golden hour and night, the second also with falling snow. Two rounds of `winter-v1` in autumn, golden hour.
- `winter-v1` goes past the new things: the main front with its trees and deer, the trees of Republic Square, the city model and Bíró,
  the theatre fir, "2027" and the library.
- **Samsung SM-S928B**, 1.3 alone: `classic-v1`, `winter-v1` with falling snow, switches and loads. Charging, battery 25.5 to 32.1 °C.

## Warm results on Iris Xe

Median FPS / worst second in any round. Positive loss is slower.

| Whole route | Rounds | 1.2.0 | 1.3 | Median paired loss |
| --- | ---: | ---: | ---: | ---: |
| Classic, golden | 3 | 52.1 / 33 | 51.1 / 32 | 2.9% |
| Classic, dusk | 3 | 52.9 / 35 | 52.5 / 34 | 0.2% |
| Classic, noon | 3 | 60.0 / 59 | 60.0 / 59 | 0.0% |
| Winter, golden | 3 | 48.4 / 31 | 46.8 / 32 | 3.6% |
| Winter, night | 3 | 49.9 / 29 | 48.0 / 33 | 4.0% |
| Autumn, golden | 2 | 45.7 / 33 | 46.9 / 30 | −2.6% |

Sections over the allowance:

| Section | FPS | Loss by round | Reading |
| --- | --- | --- | --- |
| Along the main front, night | 49.7 → 44.3 | 6.7, 12.2, 12.5% | **Over**, GPU 15.5 → 17.3 ms. First passes at golden hour lose 10.4% too |
| New Fountain, dusk | 59.6 → 55.8 | 7.7, 6.1, 6.4% | **Over** |
| New Fountain, golden | 59.2 → 56.2 | 5.1, 7.7, 3.7% | **Just over** |
| Republic Square trees, golden | 44.1 → 42.3 | 10.2, 5.7, 4.1% | **Over** |
| City model and Bíró, night | 45.8 → 43.0 | 8.3, 2.3, 6.7% | **Over** |
| Blue Fountain, golden | 49.6 → 45.4 | 0.0, 7.7, 11.9% | Likely over, wide spread |

The opening view at golden hour, a debt of 1.2.0, does not lose more when warm (0.1%). Its first pass loses 8.5% (12.4, −2.2, 8.5%) and dusk 4.4%.

**Limits.** Two warm sections miss 40 FPS in the second round at golden hour: the Republic Square trees (39.3) and the walk under them (39.5). Their medians
are 42.3 and 46.1. With falling snow the lowest is 38.4. JavaScript passes 5 ms in single rounds, 5.5 at most. The worst second is 30, the highest p95 33.5 ms,
the GPU mean stays under 20 ms. All sections and rounds: [iris.txt](iris.txt).

**Cause: not measured.** All sections over the allowance show the new snow; the main front also has the deer, five trees and the lamp decorations.
Autumn loses nothing on the same route, which points at winter things and not at the trees. Builds without the snow shader and without the wire decorations,
on this section at night, would tell.

**Accepted by the owner on 30 December 2026 for 1.3.0:** the losses above. The cause is to be studied and optimized in release 1.5, after the fair.

**Not measured: the sleigh fix.** After the run the trim of the sleigh was changed to stop it from flickering
([pull request 43](https://github.com/apavliukov/subotica-3d-explorer/pull/43), 3240714), and the pictures it changes were retaken (4a09a63).
The owner waived a new run on both devices for this fix only, on 30 December 2026. Nothing else in `site`, `scripts`, `docs/survey` or
the `Dockerfile` differs from the measured ca25066.

**Falling snow** costs 1.0% at golden hour and 0.4% at night over the whole route, less than the spread between rounds.

## Gaps

| | 1.2.0 | 1.3 |
| --- | ---: | ---: |
| Intervals of 95 ms or more, all routes and lights | 36 | 0 |
| Longest interval on any route | 117 ms | 84 ms |
| Longest gap near a resolution step, median (classic route) | 67 ms | 50 ms |

The fix of the resolution pause works. What remains comes at the third frame after a step, as in its
[audit](../2026-12-30-resolution-stall/README.md). The mean scale is the same in both
builds (0.83), and the GPU mean of the classic route goes from 15.2 to 15.6 ms at golden hour and from 15.1 to 15.2 ms at dusk.

| Longest gap, ms | Iris Xe, 1.2.0 | Iris Xe, 1.3 | Samsung, 1.3 |
| --- | ---: | ---: | ---: |
| First season change, four lights, two rounds | 34 | 83–100 | 33–66 |
| Later season changes | 33–166 | 17–116 | 17–33 |
| First switch to golden hour / dusk, one round | 983 / 716 | 1300 / 1000 | 300 / 233 |

Turning on the snow shows 66–116 ms on Iris, but 1.2.0, which has no such key, shows up to 83 ms at the same moment, so the
snow itself is not separated. Nothing is drawn on the welcome card, after a switch or on a pause. [All switches and loads](iris-switch.txt).

**Load.** Start is possible 0.3 s later on Iris (1.40 against 1.10 s) and the long first frame takes 1.5 s against 1.1 s, in each of three rounds.
The files came uncompressed over the debugging connection, so the smaller download does not show. The main bundle is 273 kB with gzip against 615 kB,
plus 358 kB of figures after the first frame.

## Library figures, issue 25

Opening view, golden hour, fixed scale, eight rounds, rotating order. GPU mean of the warm pass:

| Build | GPU | FPS | Lower than always drawn |
| --- | ---: | ---: | --- |
| Always drawn | 17.68 ms | 41.1 | |
| 150 m rule | 17.73 ms | 40.8 | 4 of 8 rounds |
| No figures | 17.71 ms | 40.6 | 3 of 8 rounds |

The rule needed seven of eight, so by the plan in the [audit](../2026-12-30-lazy-models/README.md#for-the-release-run) the range goes to `Infinity`.
The owner agreed on 30 December 2026 to remove the rule. The measured build still has it. The figures cost nothing measurable
here. Lazy loading stays. No interval of 95 ms or more appears when the figures arrive after an immediate start or
when the classic route crosses 150 m, on either device. [Table](iris-opening.txt).

## Samsung

60 FPS in every section, falling snow included, and no interval over 50 ms on the routes. After an immediate start the figures arrive within 0.1 s
with a longest gap of 33 ms. [Table](samsung.txt).

## Not covered

- Shimmer of the wire decorations at night in motion: nobody has looked at it on either device.
- Real touches on the season and light panel and the snowflake button: the script presses them.
- The classic route at night, dusk on the winter route, autumn on the classic route and at other lights, battery use, heat over a long walk, a real network, photo mode, `/map`.

## Files

Raw: [iris.tar.xz](iris.tar.xz), [iris-opening.tar.xz](iris-opening.tar.xz), [samsung.tar.xz](samsung.tar.xz). Runner: [release13.py](release13.py) with [season13.mjs](season13.mjs),
[load13.mjs](load13.mjs) and, beside them, [switch3.mjs](../2026-12-29-device-batch-4/switch3.mjs) and [phone_tidy.py](../2026-12-29-device-batch-4/phone_tidy.py).
Tables: [cmp13.py](cmp13.py), [opening13.py](opening13.py), [short13.py](short13.py).
