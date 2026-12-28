# Third device batch, 28–29 December 2026

Question: are the finds, the signs and maps, and the clouds ready for release
together? **The walk itself is. Changing the time of day on Iris Xe got worse,**
probably because of the clouds: see [Light switches](#light-switches-and-start).

## Builds

| Name | Commits |
| --- | --- |
| main (control) | b9adc76 |
| all | feature/local-finds 728049f (contains the interface 0b05118) + clouds 37e93d5, merged in a temporary clone |

The merge passed 278 of 279 tests. The loading poster check fails until the
posters are regenerated.

## Method

Production builds, adaptive scale, muted. The sky was fixed to `clouds=cumulus`, the
heaviest to paint, except in the light switch test, which used random skies.

- **Iris Xe 46A6**, native full screen 2560 × 1600, AC: two rounds of everything, order
  reversed in the second. Two more rounds at golden hour only, because one
  section stood near the limit.
- **Samsung SM-S928B**: a short check of the new build only, for the new shader and
  constant drawing. Charging, 26.5–27.3 °C.
- `classic-v1` at golden hour and dusk. `features-v2`, temporary: the band, kiosks, signs,
  cyclists, balloon, the west sky and straight up. Night with lamps, noon and golden hour.
  [patch4.py](patch4.py) adds the route and draws the finds during the automatic walk.
- [switch2.mjs](switch2.mjs): start, nine light switches, the big map, and draw calls at rest.

## Warm results on Iris Xe

Median FPS, whole route / worst second in any round. Positive loss is slower.

| Route, light | Rounds | main | all | Median paired loss |
| --- | ---: | ---: | ---: | ---: |
| Classic, golden | 4 | 50.6 / 32 | 52.8 / 32 | −5.0% |
| Classic, dusk | 2 | 50.5 / 33 | 53.9 / 33 | −6.6% |
| New places, night | 2 | 50.4 / 33 | 52.1 / 32 | −3.4% |
| New places, noon | 2 | 50.0 / 32 | 51.7 / 31 | −3.3% |
| New places, golden | 4 | 48.4 / 32 | 49.5 / 32 | −2.4% |

Mean FPS, worst second, GPU and JavaScript meet the budget in every warm section.
Gaps over 100 ms do not, in either build: 6 in main, 6 in all. They come
at adaptive resolution steps, as in the [second batch](../2026-12-28-device-batch-2/README.md#gaps-over-100-ms-on-iris-xe).

**Opening view, golden: over the 5% allowance on paper, not confirmed.** The warm
median loss is 6.1%, but the rounds give 15.9, −3.7, −11.5 and 21.2%. Single seconds swing
from 35 to 59 FPS in both builds, together with the GPU time and the adaptive
resolution. Over all eight passes, first and warm, main averages 45.5 FPS and
all 45.0. In the passes that kept full resolution, all is not slower. The
closest other section is the west sky at golden hour, 4.8%.

**First pass only: Blue Fountain at dusk is 14.5% slower** (17.4 and 11.7%),
45.3 FPS with a worst second of 33. It stays inside the absolute budget, and the
warm pass shows no loss (−2.0%).

All sections: [iris.txt](iris.txt).

## Samsung

60 FPS in every section at noon and golden hour, both passes, no gap over 17 ms.
Start is possible after 1.0 s. The first switch to each light takes 0.18–0.35 s,
later ones under 0.1 s. [Table](samsung.txt), [walk](samsung-walk.jpg), [big map](samsung-map.jpg).

## Light switches and start

| Iris Xe, two rounds | main | all |
| --- | ---: | ---: |
| First switch to each light, longest gap | 0.03–0.87 s | 0.68–1.42 s |
| Later switches, longest gap | 67 ms | 167 ms |
| Later switches over 100 ms | 0 of 12 | 5 of 12 |
| Start becomes possible after | 0.69–0.72 s | 0.91–0.95 s |

The [second batch](../2026-12-28-device-batch-2/README.md) measured the finds and interface of that day at
0.53–0.80 s and under 100 ms, so the increase probably comes from painting a new sky and
compiling its shader. It was not measured alone. The finds are also built at the start.
Preparing the skies ahead of the switch should help.

Nothing is drawn on the welcome card or on a pause, on both devices. The big map
opens in 50 to 67 ms.

## Not covered

Heat and battery over a long walk, touch, sound on a device, the classic route at noon,
skies other than cumulus in the walk, and each branch alone.

## Files

Raw profiles and conditions: [iris.tar.xz](iris.tar.xz), [samsung.tar.xz](samsung.tar.xz). Runners:
[series4.py](series4.py), [golden4.py](golden4.py), [phone4.py](phone4.py). Tables: [cmp4.py](cmp4.py).
