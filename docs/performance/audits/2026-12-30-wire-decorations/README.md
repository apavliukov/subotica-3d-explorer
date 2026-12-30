# Wire and diode decorations

Deer at [night](deer-night.webp), at [noon](deer-noon.webp), the same place [before](deer-noon-before.webp)
and in [autumn](deer-autumn.webp). "2027" at [night](year-night.webp) and [before](year-night-before.webp).
[Stars](stars-night.webp) and a [snowflake](snowflake-night.webp). Local Chrome on Intel UHD 620.

| Mesh | Triangles |
| --- | ---: |
| Wire deer | 45,012 |
| Wire deer plates | 320 |
| Lamp snowflakes | 876 |
| Lamp stars | 3,744 |
| Hanging year | 912 |

All use the glowing material of the winter fountain or the shared one of the benches, so they add no
shader. They join the scene at the start and are hidden in autumn, with their GPU buffers freed.
Building them took 60–140 ms in Node on a busy laptop.

In the main bundle they took the code that the start waits for to 276.8 KB with gzip, above the limit of
275 KB. They now load in a chunk of their own, in parallel with the scene data, and it is 273.5 KB.

## Season switch

Muted headless Chrome on Intel UHD 620, Vite, 1280 × 800, golden hour, fixed people and mixed clouds.
Start in winter, press G four times. Largest gap between animation frames in the 1.5 seconds after
each press, in ms. The rows without decorations block the download of their module.

| Build | Run | 1st | 2nd | 3rd | 4th |
| --- | --- | ---: | ---: | ---: | ---: |
| With decorations | 1 | 267 | 50 | 100 | 50 |
| Without | 1 | 200 | 83 | 83 | 50 |
| Without | 2 | 233 | 50 | 100 | 50 |
| With decorations | 2 | 250 | 67 | 100 | 33 |

The number of shader programs built at each switch is the same with and without them.

## Shimmer

Night views 12 cm apart, at one pixel per CSS pixel. From 28 m the diodes of the deer twinkle from step to
step while its outline holds. "2027" from 32 m shows small moving gaps in the slanted strokes. Stars
22 m away hold, and 58 m away they break into dots.

Iris Xe and Samsung are unmeasured. Check on both whether the deer and the far stars shimmer too much
while walking, and the first season switch. On Iris Xe also check the view along the main front with the
deer.
