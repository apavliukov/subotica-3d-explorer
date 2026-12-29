# Clouds, 28 December 2026

Candidate: bdd4879 plus the cloud work. Soft clouds replace the smooth
gradient in all four light presets ([clouds.js](../../../../site/src/render/clouds.js)).

- Five skies: `mixed`, `cirrus`, `cumulus`, `mackerel` and `broken`. Each load and
  each change of the time of day picks another one at random. `?clouds=cumulus`
  fixes one, which every comparison of builds should do.
- The GPU paints the clouds into a 2048 × 512 texture. There are two of them,
  8 MB in all, reused by every preset. A dome shows them.
- The clouds drift and slowly change shape. One texture slides with the wind for
  12 s while the other gets the next clouds, one or two rows per frame, and then
  fades in.
- Reflections keep the 512 × 256 gradient. The 256-pixel cube that Three.js made
  from it for the background is no longer needed.
- The dome draws after the opaque city, so hidden sky is not shaded. It skips
  the overhead map.
- On the welcome card and on pause the clouds stand still and nothing draws.

While the visitor plays, `createCloudMotion` keeps frames coming. A view with no
water, people, birds or trees used to rest there and now does not.

## Visual evidence

![The five skies: the west, and the tower from the spawn](skies.jpg)

![All presets with the mixed sky](presets.jpg)

Chrome under Xvfb on UHD 620, Vite, `?time=night&lens=1` for night. Also checked:
the opening views, noon with `lens=1`, night without effects, dusk with `gtao=1`,
the overhead map, a noon to dusk switch in one session, and the opening flight at
noon and golden hour beside bdd4879. No shader or page errors appeared.
The flight mostly shows its own haze ring, so clouds hardly appear there.

With drift, at a wind of 0.012:
no frames in 2 s on the welcome card and 109 frames in 2 s while playing and
looking almost straight up. The mean change between samples about 0.5 s apart stayed at
0.47 to 0.59 of 255 levels over 11 s, so the hand-over of the textures does not
show. The wind was then raised to 0.016
and the period from 8 to 12 s. A 25 s clip of `cumulus` in the final state changed
evenly, without a jump. The sky was also checked 2, 5, 10 and 30
minutes in. Cloud cover varies, and some minutes are clearer than the first.

## Cost

The first eight rows are with still clouds, the last eight with drift. The rows
of one build are not consecutive, and other work ran on the machine.

Standing at the spawn and looking west with the sky filling half of the view.
UHD 620 under Xvfb, Vite dev servers, 1280 × 720, 6 s per row, in this order.

| Build | Query | GPU mean / p95 | FPS | Draws |
| --- | --- | ---: | ---: | ---: |
| bdd4879 | `noon` | 9.24 / 13.34 ms | 56.3 | 60 |
| Candidate | `noon` | 8.95 / 13.71 ms | 57.2 | 60 |
| Candidate | `noon` | 9 / 13.44 ms | 57.2 | 60 |
| bdd4879 | `noon` | 8.79 / 13.02 ms | 58.2 | 60 |
| bdd4879 | `golden` | 9.57 / 14.97 ms | 56.2 | 78 |
| Candidate | `golden` | 9.62 / 15.01 ms | 55.8 | 78 |
| Candidate | `golden` | 10.42 / 16.09 ms | 51.2 | 78 |
| bdd4879 | `golden` | 9.9 / 15.34 ms | 57.7 | 78 |
| bdd4879 | `noon` | 9.47 / 13.59 ms at 0.67 MP | 49 | 60 |
| Drift | `noon` | 9.06 / 14.14 ms | 58 | 60 |
| Drift | `golden` | 11.99 / 15.13 ms | 56.2 | 78 |
| bdd4879 | `golden` | 11.81 / 14.65 ms | 51.5 | 78 |
| bdd4879 | `noon` | 11.27 / 18.59 ms | 47.4 | 60 |
| Drift | `noon` | 9.15 / 14.1 ms | 56.9 | 60 |
| bdd4879 | `noon` | 8.86 / 13.3 ms | 55.2 | 60 |
| bdd4879 | `golden` | 9.61 / 14.71 ms | 57.5 | 78 |

Neighbouring rows differ by 0.2 to 0.4 ms, less than the same build varies between
runs. A small loss cannot be ruled out. Two further rows timed out.

The five skies came last. Same method, final build, in this order:

| Build | Query | GPU mean / p95 | FPS | Draws |
| --- | --- | ---: | ---: | ---: |
| bdd4879 | `noon` | 8.98 / 13.67 ms | 58.5 | 60 |
| Candidate | `noon&clouds=cumulus` | 9.49 / 15 ms | 57.3 | 61 |
| Candidate | `noon&clouds=mixed` | 9.18 / 14.54 ms | 56.5 | 61 |
| Candidate | `noon&clouds=cumulus` | 9.24 / 14.58 ms | 58.3 | 61 |
| bdd4879 | `noon` | 8.94 / 13.81 ms | 58.3 | 60 |

The candidate costs 0.2 to 0.5 ms more per frame. `cumulus` is the heaviest to
paint. A change of the light took 0.05 to 0.12 s for the flat skies and 0.21 to
0.27 s for `cumulus`, gradient and painting together. The first use of a kind of
sky also compiles its program: 0.4 to 1 s in all on this machine.

## Pause at a change of the light

The device run of 37e93d5 found longer pauses on Iris Xe when the time of day
changes. The fix, on 29 December:

- The programs for all kinds of sky compile in the background, from half a second
  after the first frame.
- A new light paints its clouds 16 rows per frame while the sky stays clear, then
  fades them in within 0.8 s. The first sky of a visit is still painted at once.
- The gradient of each light is computed once and kept, about 1 MB of memory each.

Longest gap between animation frames after pressing T, in ms. UHD 620, Vite dev
servers, 1280 × 720, no shader disk cache, a new browser per row, in this order.

| Build | First golden, dusk, noon | Six repeats |
| --- | --- | --- |
| bdd4879 | 2817, 1833, 150 | 1033, 700, 100, 167, 117, 117 |
| 37e93d5 `cumulus` | 6266, 4633, 483 | 6433, 3000, 500, 383, 350, 383 |
| 37e93d5 `mixed` | 3033, 1583, 133 | 2283, 133, 133, 150, 117, 150 |
| bdd4879 | 1517, 783, 117 | 100, 83, 117, 83, 83, 100 |
| Fixed `cumulus` | 3450, 1400, 83 | 1983, 67, 83, 117, 83, 83 |
| Fixed `cumulus` | 1683, 1400, 100 | 83, 83, 83, 183, 117, 133 |
| bdd4879 | 1833, 1283, 150 | 1633, 167, 217, 183, 167, 167 |

Other work ran on the machine, and the rows taken while it was busiest are left
out. Most repeats fell from about 0.35 s to the level of bdd4879. The first use of a
light still compiles the city materials and effects, as before the clouds, and its
time varies too much here to compare.

## Photo mode

Photo mode draws only on request, so with gradual painting a new light left its
sky clear: 1 to 3 frames were drawn. Photo mode now asks for frames until the sky
is ready, 61 to 82 per change here, and then rests again. People, finds and water
stay still. Saving completes the sky first: a file saved right after a change
matches one saved later, within 0.01% of pixels. Checked on UHD 620 in all four
lights, with bloom at noon and night, after quick changes and when photo mode
opens while a sky appears.

## Not covered

Both fixes on Iris Xe and Samsung, shader compile time on Windows, battery use of a view that used to rest,
walking sections, heat and a 4K screen. The loading posters are out of date; the owner will retake them later.
