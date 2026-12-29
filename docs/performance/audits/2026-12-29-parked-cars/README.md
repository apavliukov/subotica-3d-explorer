# Parked cars · 29 December 2026

The marked bays between City Hall and the music school should hold a few cars.
Hypothesis: instancing makes ten cars cost about as much as one, so the draw
calls decide and the count hardly matters. Visible feature on
`feature/parked-cars`, working tree on top of `8251bc1`.

![Ten cars at eye level, golden hour and noon](views.jpg)

One hatchback of 1,124 triangles, three instanced meshes: tinted paint, fittings
with their own colours, and a soft dark footprint on the ground. The meshes never
move, so the cached sun shadow covers them and only a light change redraws it.
Three cars came first. After that measurement the owner asked for eight to ten,
and ten now stand in bays 3, 5, 8, 13, 17, 24, 30, 31, 33 and 34. The profiler
route crosses bays 18 to 23 and 26 to 28, so they stay empty.

## Measurement

| Setting | Value |
| --- | --- |
| Machine | Development laptop, Intel UHD 620, Mesa, AC power, load average 5 to 15 from other work |
| Browser | Chrome 159, own window, `--mute-audio`, Vite dev server, `?life=0` |
| View | [Eye (50, 8) → (34, 23)](measured-view.jpg), 1280 × 720 buffer, DPR 1 |
| Variants | 0, 1, 3 and 10 cars, with and without casting sun shadows |
| Order | The variant changes on every frame and the order reverses every cycle |
| Repeats | Two runs per light, 160 cycles with a cached shadow map, 80 with a redraw on every frame |

A temporary hook set the count and is not in the code. Five earlier runs that
held each variant for 40 frames are left out: background load moved the same
variant by several milliseconds, more than the cars cost.

Extra GPU time against the empty car park in the same cycle, in ms. Each cell
gives the median of a run, then the range of five consecutive blocks.

| Cars, cached shadow | Golden 1 | Golden 2 | Noon 1 | Noon 2 |
| --- | --- | --- | --- | --- |
| 1, casting | 0.02 (−0.07…0.09) | 0.04 (0.00…0.06) | 0.04 (0.02…0.07) | 0.05 (0.03…0.20) |
| 1, not casting | 0.02 (−0.01…0.11) | 0.03 (−0.02…0.05) | 0.04 (0.01…0.06) | 0.03 (0.01…0.04) |
| 3, casting | 0.05 (−0.05…0.15) | 0.11 (0.07…0.15) | 0.09 (0.06…0.17) | 0.07 (−0.27…0.12) |
| 3, not casting | 0.12 (0.02…0.16) | 0.10 (0.03…0.13) | 0.08 (0.04…0.11) | 0.09 (0.06…0.10) |
| 10, casting | 0.12 (0.01…0.35) | 0.21 (0.19…0.25) | 0.29 (0.25…0.45) | 0.24 (−0.06…0.40) |
| 10, not casting | 0.18 (0.09…0.28) | 0.19 (0.09…0.25) | 0.28 (0.26…0.32) | 0.26 (0.25…0.28) |

| Cars, shadow map redrawn | Golden 1 | Golden 2 | Noon 1 | Noon 2 |
| --- | --- | --- | --- | --- |
| 1, casting | 0.02 (−0.06…0.18) | 0.08 (0.01…0.18) | 0.06 (0.01…0.11) | 0.08 (0.02…0.36) |
| 1, not casting | −0.02 (−0.09…0.09) | 0.09 (0.01…0.15) | 0.03 (−0.03…0.10) | 0.06 (0.01…0.57) |
| 3, casting | 0.12 (0.07…0.23) | 0.14 (0.10…0.29) | 0.16 (0.06…0.27) | 0.14 (0.08…0.19) |
| 3, not casting | 0.04 (−0.05…0.12) | 0.07 (0.05…0.20) | 0.11 (−0.05…0.15) | 0.07 (0.03…0.16) |
| 10, casting | 0.28 (−0.03…0.39) | 0.37 (0.30…0.48) | 0.43 (0.14…0.49) | 0.42 (0.28…0.54) |
| 10, not casting | 0.11 (0.03…0.18) | 0.15 (0.11…0.21) | 0.32 (0.13…0.40) | 0.33 (0.22…0.72) |

Whole frame, golden hour. Noon has 18 calls and 18 triangles fewer.

| Cars | Calls | Triangles | Calls on a redraw, casting | Triangles on a redraw, casting |
| ---: | ---: | ---: | ---: | ---: |
| 0 | 86 | 203,592 | 184 | 495,154 |
| 1 | 89 | 204,750 | 189 | 497,436 |
| 3 | 89 | 207,066 | 189 | 502,000 |
| 10 | 89 | 215,172 | 189 | 517,974 |

The empty frame took a median of 9.2 to 15.7 ms of GPU time depending on the
load. JavaScript changed by −0.5 to 1.3 ms per frame, without a trend by count.

Raw rows: [golden 1](golden-1.json.gz), [golden 2](golden-2.json.gz),
[noon 1](noon-1.json.gz), [noon 2](noon-2.json.gz). The first layout, with six of
ten cars in other bays, gave −0.03 to 0.32 ms for ten cars:
[golden 1](first-layout-golden-1.json.gz), [golden 2](first-layout-golden-2.json.gz),
[noon 1](first-layout-noon-1.json.gz), [noon 2](first-layout-noon-2.json.gz).

## Findings

- Any number of cars adds three draw calls, and two more when the sun shadow is
  redrawn. Three cars cost about 0.1 ms, near the resolution of this method. Ten
  cost 0.1 to 0.3 ms.
- Casting costs nothing measurable between light changes. On a redraw ten casting
  cars cost 0.3 to 0.4 ms against 0.1 to 0.3 ms without. They keep their shadow.
- The floor box first showed through the bonnet and was shortened after the
  first layout was measured. Its triangle count did not change.

## Missing checks

UHD 620 is not an acceptance device. Iris Xe and Samsung are pending, as are frame
pacing on the route, the first upload and memory. Phone risk: one new shader
variant, a Lambert material with instance colours. No textures, animation or
constant drawing. Return to zero cars by emptying `parkedCars`.
