# Release 1.1.1 against 1.0.0, 29 December 2026

The owner released 1.1.0 without its final run. This run pays that debt on `main` after
the release. Question: did 1.1 as a whole make the walk slower?

**No, except in one place at dusk.** On Iris Xe the whole classic route is as fast as in 1.0.0 or
faster. The walk between the fountains at dusk loses 7.2%, over the 5% allowance and far inside
the FPS budget. Samsung holds 60 FPS.

## Builds and method

| Name in the files | Commit |
| --- | --- |
| main (control) | 934f001, tag v1.0.0 |
| all | 273129e, tag v1.1.1 |

Production builds, adaptive scale, muted, `clouds=cumulus&moon=full`. 1.0.0 has neither clouds nor night.

- **Iris Xe 46A6**, native full screen 2560 × 1600, AC. `classic-v1`: three rounds at golden hour and dusk,
  one at noon, order reversed in the second. Three warm sections at dusk went over the allowance with a wide
  spread, so two more rounds recorded dusk only.
- 1.1.1 alone, one round: the classic route at night, and the temporary `features-v3` route of the
  [fourth batch](../2026-12-29-device-batch-4/README.md) at night and golden hour, with the finds drawn.
- **Samsung SM-S928B**, 1.1.1 alone: the classic route at dusk and night, `features-v3` at night, light switches.
  Charging, battery 32 °C at most.

## Warm results on Iris Xe

Median FPS / worst second in any round. Positive loss is slower.

| Whole classic route | Rounds | 1.0.0 | 1.1.1 | Median paired loss |
| --- | ---: | ---: | ---: | ---: |
| Noon | 1 | 60.0 / 60 | 60.0 / 60 | 0.0% |
| Golden hour | 3 | 51.4 / 33 | 53.7 / 32 | −5.5% |
| Dusk | 5 | 51.6 / 32 | 53.5 / 31 | −4.3% |

Sections at dusk that were over the allowance after three rounds:

| Section | Loss by round | Median | Reading |
| --- | --- | ---: | --- |
| New Fountain to Blue Fountain | −5.5, 10.6, 8.8, 2.8, 7.2% | 7.2% | **Over**, 51.5 to 47.8 FPS. Slower in four rounds of five, 5.4% in the fourth batch against a later main |
| Blue Fountain, standing | −12.5, 7.1, 14.0, 2.1, −5.4% | 2.1% | Within the allowance, noisy |
| Opening view, standing | 5.1, 23.5, 1.2, −6.1, −0.9% | 1.2% | Within the allowance, noisy |

**Accepted by the owner on 29 December 2026:** the 7.2% between the fountains at dusk. The gap at a
resolution step becomes a separate task.

The gain comes from standing at the New Fountain and the park to Strossmayerova, 7 to 10% faster at golden
hour and dusk. The cause was not looked for.

Every section keeps at least 45 FPS and a worst second of 31, the GPU mean stays under 17 ms.

**On first passes** one section is over: the Blue Fountain at dusk, 5.7% (10.7, 18.2, 1.8, 5.7, −12.3%).

**Budget lines missed by 1.1.1:**

- Gaps over 100 ms: 8 in 1.1.1 and 4 in 1.0.0, all 100 to 117 ms. Five of the eight are one
  place: the warm opening view at dusk, once in every round. The resolution goes down there each time, in
  1.0.0 only once in five rounds and without such a gap. The cost of a resolution step is
  [known](../2026-12-28-device-batch-2/README.md#gaps-over-100-ms-on-iris-xe).
- JavaScript in the busiest section is 5.3 ms, the limit is 5. At noon the whole route takes 3.7 ms, 3.1 in 1.0.0.

All sections and rounds: [iris.txt](iris.txt).

## Night and new places on Iris Xe

1.1.1 alone, one round, so no comparison. The lowest section means are 48.8 FPS on the classic
route at night, 46.0 on the new places at night and 41.7 at golden hour, at the wedding. No gap over
100 ms. [Table](iris-new-only.txt).

## Light switches

Longest gap, one round.

| | Iris Xe, 1.0.0 | Iris Xe, 1.1.1 | Samsung, 1.1.1 |
| --- | ---: | ---: | ---: |
| First switch to each light | 0.03–0.83 s | 0.02–0.88 s | 0.05–0.35 s |
| Later switches | 83 ms | 100 ms | 117 ms |

Nothing is drawn on the welcome card, after a switch or on a pause. Tables: [iris-switch.txt](iris-switch.txt),
[samsung.txt](samsung.txt).

## Samsung

60 FPS in every section, no frame over 17 ms.

## Not covered

New places against 1.0.0, noon on the phone, touch, sound, heat over a long walk, skies other than cumulus,
photo mode (measured in the fourth batch), the `/map` page.

## Files

Raw profiles and conditions: [iris.tar.xz](iris.tar.xz), [samsung.tar.xz](samsung.tar.xz). Build patch:
[patch8.py](patch8.py). Runners: [release8.py](release8.py), [dusk8.py](dusk8.py), with
[switch3.mjs](../2026-12-29-device-batch-4/switch3.mjs) and
[phone_tidy.py](../2026-12-29-device-batch-4/phone_tidy.py) beside them. Table: [cmp8.py](cmp8.py).
