# Fourth device batch, 29 December 2026

Question: is the pause fixed that the clouds added to a change of light, and are
the new looks of the people ready for release? **Yes to both. The clouds cost
about 7% in one place at night,** over the 5% allowance but far inside the
absolute budget.

## Builds

| Name | Commits |
| --- | --- |
| main (control) | e3cb084, with the finds, signs and moon |
| clouds | visual/clouds 5d831c5, only for the extra rounds |
| all | clouds 5d831c5 + feature/npc-appearance e8345bd, merged in a temporary clone |

The merge passed 284 of 285 tests. The loading poster check fails until the
posters are regenerated.

## Method

Production builds, adaptive scale, muted, `clouds=cumulus&moon=full`.

- **Iris Xe 46A6**, native full screen 2560 × 1600, AC: two rounds of main and all, order
  reversed in the second. Dusk and night went over the allowance in both, so
  two more rounds recorded only those lights, with clouds alone as a third build.
- **Samsung SM-S928B**: a short check of all. Charging, 30.1–31.5 °C.
- `classic-v1` at golden hour and dusk. `features-v3`, temporary: the wedding, passers-by,
  selfie, tour group, cyclists, the west sky and straight up, at night with lamps,
  noon and golden hour. [patch5.py](patch5.py) adds it and draws the finds in the
  automatic walk of every build.
- [switch3.mjs](switch3.mjs): start, nine light switches, the big map, draw calls at
  rest, and Start or T pressed as soon as Start is possible.

## Light switches and start on Iris Xe

Longest gap, two rounds.

| | main | all | all in the [third batch](../2026-12-29-device-batch-3/README.md) |
| --- | ---: | ---: | ---: |
| First switch to each light | 0.03–0.88 s | 0.03–0.88 s | 0.68–1.42 s |
| Later switches | 117 ms | 83 ms | 167 ms |
| T at once after load | 0.90 s | 0.97–1.00 s | |
| Start at once after load | 34–50 ms | 34 ms | |
| Longest frame on the welcome card | 1.02–1.08 s | 1.05–1.12 s | |

**The pause is fixed.** The third batch used random skies, this one cumulus, the
heaviest. Start becomes possible after 1.01–1.10 s, in main 0.84–1.03 s. Nothing is
drawn on the welcome card, after a switch or on a pause.

## Warm results on Iris Xe

Median FPS, whole route / worst second in any round. Positive loss is slower.

| Route, light | Rounds | main | all | Median paired loss |
| --- | ---: | ---: | ---: | ---: |
| Classic, golden | 2 | 53.7 / 33 | 52.7 / 36 | 1.9% |
| Classic, dusk | 4 | 54.7 / 33 | 52.8 / 32 | 2.0% |
| New places, night | 4 | 50.9 / 32 | 49.9 / 32 | 1.6% |
| New places, noon | 2 | 47.7 / 32 | 47.5 / 31 | 0.3% |
| New places, golden | 2 | 49.2 / 32 | 48.3 / 36 | 1.9% |

Sections over the 5% allowance:

| Section | Loss by round | Reading |
| --- | --- | --- |
| Tour group, night | 5.4, 8.4, 5.3, 8.6% | **Confirmed**, 52.6 to 49.8 FPS. Clouds alone: 9.5 and 6.7% |
| New Fountain to Blue Fountain, dusk | 5.6, 10.7, 5.3, 3.5% | At the limit, 51.3 to 47.6 FPS. Clouds alone: 5.3 and 1.1% |
| Straight up, noon | 11.4, 4.1% | Two rounds only. 59.3 to 54.7 FPS |
| Wedding and band, noon | 8.1, 2.9% | Two rounds only. 45.8 to 43.3 FPS |
| Cyclists and musicians, golden | 2.8, 7.4% | Two rounds only. 48.5 to 46.0 FPS |

Two other sections at dusk and night were over after two rounds and within the allowance
after four, so the last three rows are not conclusive either. The west sky at golden
hour, 4.8% in the third batch, is now −0.1% (−9.4 and 9.1%).

**Accepted by the owner on 29 December 2026 for 1.1.0:** the loss at the tour group at night.
The borderline places, the walk between the fountains at dusk and straight up at noon,
were shown in the same message. No fix and no repeat run.

**The people add no measurable cost** at dusk and night: whole routes lose 1.2 to 3.7%
with clouds alone at dusk and 0.6 to 1.6% at night, no less than with both. At noon and golden hour the clouds were
not measured alone.

Every section keeps at least 43 FPS, a worst second of 31 and a GPU mean under
17.4 ms. Two budget lines are missed, in both builds: JavaScript is 5.1 ms straight up
at noon, and gaps over 100 ms come at adaptive resolution steps, 5 in main and 7 in all, as in the
[second batch](../2026-12-28-device-batch-2/README.md#gaps-over-100-ms-on-iris-xe).

First passes are noisier. The largest losses there are passers-by at night, 11.0%
over four rounds, and the Blue Fountain at dusk, 11.1%.

All sections: [iris.txt](iris.txt). Dusk and night with clouds alone:
[iris-dusk-night.txt](iris-dusk-night.txt). Start and switches:
[iris-start-switch.txt](iris-start-switch.txt).

## Samsung

60 FPS in every section at noon and golden hour, no gap over 17 ms. The first
switch to a light takes up to 0.35 s, later ones up to 0.12 s. Start at once after load is
smooth, T at once takes 0.28 s. One frame of 0.8 s on the welcome card, where Iris shows the
same in main. [Table](samsung.txt).

## Photo mode

After 5d831c5, a change of light in photo mode left the sky without clouds. `f0c5737`
fixes that. It was measured alone, without the people, in a window: two rounds against main on
Iris Xe and one of the new build on Samsung. **It passes.**

| Longest gap | Iris Xe, main | Iris Xe, f0c5737 | Samsung, f0c5737 |
| --- | ---: | ---: | ---: |
| First change to each light | 0.03–1.05 s | 0.02–1.00 s | 0.03–0.87 s |
| Second change | 0.02–0.83 s | 0.02–0.67 s | 0.02–0.22 s |
| Save right after a change | 0.05–0.10 s | 0.07–0.23 s, once 0.83 s | 0.13–0.22 s |

The 0.83 s came after the picture was ready. Main shows the same gap on a change to that light.

- The sky is complete 1.7 to 3.6 s after a change, 80 to 84 frames. Then nothing is
  drawn. Quick changes in a row end the same way.
- A picture saved right after a change has the whole sky and is ready within 0.3 s.
  [Example](photo-saved-at-once.jpg). At golden hour it can differ from a later one along
  edges, in 2.1 to 2.5% of pixels. Main does the same.

Tables: [iris-photo.txt](iris-photo.txt), [samsung-photo.txt](samsung-photo.txt). Raw:
[iris-photo.tar.xz](iris-photo.tar.xz), [samsung-photo.tar.xz](samsung-photo.tar.xz). Runner:
[photo6.py](photo6.py) with [photo6.mjs](photo6.mjs), tables by [photosum.py](photosum.py).

## Not covered

Heat and battery over a long walk, touch, sound on a device, random colours of the people
(the profiler fixes them), skies other than cumulus.

## Files

Raw profiles and conditions: [iris.tar.xz](iris.tar.xz), [samsung.tar.xz](samsung.tar.xz). Runners:
[series5.py](series5.py), [dusk5.py](dusk5.py), [phone5.py](phone5.py), which then closes its tabs with
[phone_tidy.py](phone_tidy.py) (added after the walk, used for photo mode). Tables: [cmp5.py](cmp5.py), [three5.py](three5.py),
[first5.py](first5.py). [View](iris-walk.jpg).
