# First device batch, 28 December 2026

Question: do the night, kiosk, season and find branches keep [budget v2](../../README.md#acceptance-budget-v2)
on Iris Xe and Samsung, alone and together? **Yes, for the commits below, except the finds up close.**

**Correction.** The profiler's automatic walk counts as a flight, and finds are
drawn only on a normal walk. They were never drawn in these recordings,
on either route. The rows for the finds branch cover its other changes
only. The next batch measures the finds with a build that draws them.

## Builds

| Name | Commit |
| --- | --- |
| main (control) | 934f001 |
| night | 344f219 |
| fair (kiosks) | e8677b8 |
| seasons (interface) | c722f28 |
| finds, built on seasons | 0a76ee9 |
| all | Trial merge of finds, night and fair in a temporary clone |

Later commits ba79271 and d8a455c are not covered. The trial merge passed
260 of 261 tests. The loading poster check fails until posters are regenerated.

## Method

Production builds, adaptive scale, three rounds, order reversed in the second.
Recordings within a round run back to back. The control is shared by all
candidates. Each light has a first and a warm pass.

- **Iris Xe 46A6**, Windows, Chrome 159, native full screen 2560 × 1600, AC, muted.
- **Samsung SM-S928B**, Adreno 750, Android 17, Chrome 159, 384 × 637 CSS pixels at
  ratio 1.5 (0.55 MP), charging, 28–31 °C, `mute=1`. No GPU timer.
- `classic-v1`, and a temporary `features-v0` route past the kiosks, musician,
  restorer, wedding, balloon and Korzo. [patch.py](patch.py) adds it to a build.
  It is not in the product.
- One profiler line reads the lights from the URL, to record night.

## Warm results, whole route

Median FPS of three rounds / worst second in any round.

| Iris, classic | Noon | Golden | Dusk | Night | Night, lens=1 |
| --- | ---: | ---: | ---: | ---: | ---: |
| main | 60.0 / 60 | 52.7 / 35 | 55.0 / 41 | — | — |
| night | 60.0 / 60 | 52.2 / 37 | 53.8 / 45 | 60.0 / 60 | 52.4 / 39 |
| fair | 60.0 / 59 | 53.0 / 40 | 55.4 / 42 | — | — |
| seasons | 60.0 / 60 | 55.5 / 46 | 56.6 / 41 | — | — |
| finds | 60.0 / 60 | 55.1 / 39 | 56.7 / 41 | — | — |
| all | 60.0 / 60 | 55.3 / 37 | 56.0 / 41 | 60.0 / 60 | 55.0 / 39 |

| Iris, new places | Golden | Dusk | Night | Night, lens=1 |
| --- | ---: | ---: | ---: | ---: |
| main | 51.6 / 39 | 55.0 / 40 | — | — |
| all | 52.8 / 34 | 54.2 / 40 | 60.0 / 59 | 54.0 / 45 |

Samsung held 60 FPS, with a worst second of at least 60 frames, on every
recording: main and all on the classic route at three lights, and all at
night with and without lens on the routes in [samsung.txt](samsung.txt).

No warm section missed the budget in any repeat. No section lost more than
5% median FPS. The classic route had no first-pass stalls.

## Findings

- **JavaScript.** Seasons, and the builds on top of it, take about 1.4 ms more at
  the New Fountain and in the park at golden hour and dusk: 3.2 ms against
  1.8 ms, limit 5. It repeats in every round. FPS is not lower. Cause unknown.
- **Night opening view, golden.** 4.5% median loss, −4.1 to 10.4 by round. Close
  to the 5% allowance and noisy.
- **Balloon viewpoint, golden** (the balloon was not drawn). One round of all had two warm gaps of 83 ms, one there
  and one entering Korzo. They did not repeat and stay below 100 ms.
- **main itself** has first-pass gaps up to 116 ms at the kiosk viewpoint.
- The paired report flags repeatable differences of 0.1–0.2 ms as regressions.
  These are at the clock precision and were not treated as costs.

## Not covered

The finds themselves, their markers and notes. See the correction above.
Idle, startup, heat over a long walk, touch, the overhead map and sound.
The new places at noon, and on Samsung by day. Each branch alone on
Samsung. Phone GPU headroom is unknown, because 60 Hz caps the result.

## Excluded runs

`nightlens-all` and `nightfeatures-all` asked for `lens=1`, but switching the
light reset it, so they count as night without lens. `lens-*` archives hold
the corrected recordings, which check the setting.

## Files

Raw profiles and conditions: `*.tar.xz`. Tables: [iris-classic.txt](iris-classic.txt),
[iris-features.txt](iris-features.txt), [iris-lens.txt](iris-lens.txt), [samsung.txt](samsung.txt).
The scripts are the ones used and contain local paths of the temporary setup.
