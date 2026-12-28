# Second device batch, 28 December 2026

Question: do the finds, the new interface and the night kiosks keep
[budget v2](../../README.md#acceptance-budget-v2) on Iris Xe and Samsung?
**They add no regression.** Samsung meets the budget. Iris Xe misses one
limit, the 100 ms gap, both with and without them: see
[gaps](#gaps-over-100-ms-on-iris-xe).

## Builds

| Name | Commits |
| --- | --- |
| main (control) | e512409, night included |
| all | e512409 + finds and interface 025e7b4 + kiosks f8915d9, merged in a temporary clone |

The merge passed 261 of 262 tests. The loading poster check fails until the
posters are regenerated.

## Method

Production builds, adaptive scale, order reversed in the second round.
Iris Xe 46A6: three rounds, native full screen 2560 × 1600, AC. Samsung
SM-S928B: two rounds, 384 × 637 CSS pixels at ratio 1.5, charging, 26–28 °C.
The owner agreed to stop after two rounds if the result was clear. It was
on the phone. On Iris one section stood over 5%, so the third round was kept.
The phone was in use for about 25 minutes between its rounds.

- `classic-v1` at noon, golden hour and dusk.
- `features-v1`, temporary, at night with lamps and at golden hour. It adds the cat
  and the glove to the first batch's route.
- Nine light switches with T and photo mode, on the welcome view.

The product hides finds, markers and captions during the profiler's walk.
[patch3.py](patch3.py) draws them in the measured build. This closes the gap of the
[first batch](../2026-12-28-device-batch/README.md).

## Warm results on Iris Xe

Median FPS, whole route / worst second in any round. Positive loss is slower.

| Route, light | main | all | Median paired loss |
| --- | ---: | ---: | ---: |
| Classic, noon | 60.0 / 60 | 60.0 / 60 | 0% |
| Classic, golden | 49.1 / 31 | 53.4 / 33 | −8.2% |
| Classic, dusk | 50.7 / 32 | 54.4 / 33 | −6.7% |
| New places, night | 51.7 / 34 | 54.5 / 33 | −5.5% |
| New places, golden | 49.4 / 34 | 52.0 / 36 | −5.0% |

No section loses more than the 5% allowance. The closest are at golden hour:
the opening view with 4.7% (4.7, 7.8, −8.5) and New Fountain to Blue Fountain
with 4.2% (4.4, −3.9, 4.2). GPU, p95 and JavaScript stay within limits. All sections: [iris.txt](iris.txt).

The combined build draws about 30,000 to 60,000 fewer triangles than main in most
sections. This probably explains the higher FPS. The source was not traced.

**Samsung** held 60 FPS with a worst second of 60 frames in every section, light,
pass and round, with no gap over 100 ms: [samsung.txt](samsung.txt). It has no GPU timer, so the headroom
is unknown.

## Gaps over 100 ms on Iris Xe

| Warm gaps of 116–117 ms, three rounds | main | all |
| --- | ---: | ---: |
| Classic | 4 | 2 |
| New places | 0 | 1 |

The budget allows none, so main misses it already. All but one of the
gaps over 60 ms, in both builds and passes, come one frame after
the adaptive scale changed the resolution. That frame spends 60–115 ms in
JavaScript. The combined build changed the scale 44 times, main 94 times.
Making this step cheaper is separate work. The first batch had no such
warm gaps on the classic route, so they depend on the laptop's state too.

## Other findings

- **JavaScript on Iris** is up to 2.4 ms higher in some sections, 4.6 ms at worst,
  limit 5. Seconds that hold 60 FPS cost more in main as well (3.2 against
  2.3 ms), so part of the difference probably comes from the steadier frame rate.
- **First switch to each light** freezes Iris for 0.53–0.80 s in the combined build and
  up to 0.87 s in main. On Samsung 0.13–0.18 s and up to 0.28 s. Later switches
  stay under 100 ms. The cross-fade adds no long gap.
- **Photo mode** opens on both devices without page errors: [phone](samsung-photo.jpg).

## Not covered

Idle, startup, heat over a long walk, touch and sound. New places at noon
and dusk. The minimap and captions on the phone were drawn but not judged by eye.
Each branch alone, because the combined build did not regress.

## Files

Raw profiles and conditions: [iris.tar.xz](iris.tar.xz), [samsung.tar.xz](samsung.tar.xz). Runner:
[series3.py](series3.py), [switch.mjs](switch.mjs). Tables: [cmp.py](cmp.py).
