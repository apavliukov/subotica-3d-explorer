# Strings of light at the winter fair

Eight of the ten stalls carry warm bulbs along an eave, down a post or both. Stalls 13 and 14
stay dark. Four strings cross the aisle between crowns, two of them with stars, and four link
neighbouring trees. All come and go with the fair. Before is 61eb447 from the same cameras.

| Before | After |
| --- | --- |
| ![Aisle without strings](night-before.webp) | ![Aisle with strings](night-after.webp) |
| ![Row without strings](crossing-before.webp) | ![Crossing with stars](crossing-after.webp) |

| Noon | Dusk | Post at a log stall |
| --- | --- | --- |
| ![Unlit by day](noon.webp) | ![Lit at dusk](dusk.webp) | ![Bulbs down a post](stall.webp) |

Which trees carry a string, and every link along a row, is a guess from two night photographs.
The low lawn crowns between x −36 and −20 carry none.

## Drawing

Muted Chrome under Xvfb, ANGLE on Mesa Intel UHD 620, 1280 × 720, DPR 1, winter night.
Production build, scene pass only, without bloom and the other effects. Each of 60 animation
callbacks draws the scene with and without the strings in alternating order, each in its own
GPU query. Six callbacks are discarded first.

| View | GPU ms without / with | Median of pairs | Middle half of pairs | Draws | Triangles |
| --- | --- | --- | --- | --- | --- |
| West end | 10.38 / 10.42 | +0.04 | −0.07 to 0.20 | 169 / 170 | 537,597 / 544,449 |
| East end | 7.33 / 7.49 | +0.24 | −0.15 to 0.51 | 74 / 75 | 273,756 / 280,608 |
| Under a crossing | 5.15 / 5.11 | +0.06 | −0.31 to 0.58 | 63 / 64 | 300,362 / 307,214 |

**One draw and 6,852 triangles**, 4,350 of them overhead. No shadow pass, texture, light or work
per frame. The middle half of the pairs spans zero in every view, so the cost is below what this
machine resolves. An earlier run gave 0.03, 0.22 and 0.03 ms.

Gzip level 9 against a build with an empty garland module: the lazy fair grows from 5,137 to
6,489 bytes. The entry grows by about 10 bytes, because the lazy chunk imports two more of its
names, and stays under the limit in `make test`.

## Distance and glow

Turn the camera in 24 steps of 0.02° (about a third of a pixel) and sum the brightness the strings add to the picture.
It varies by 0.8% (west), 1.4% (east) and 0.2% (under), standard deviation.
The bulbs do not shimmer as a whole. Single far bulbs still change with the pixel grid.
In the pictures with all effects bloom stays around each bulb.

## First change

Fresh page per row, 3.5 seconds after the fair is up. Longest animation frame interval in the
1.6 seconds after each choice in the panel, in ms. Pages in the order measured.

| Start | Strings | Autumn | Winter | Other light | Back |
| --- | --- | --- | --- | --- | --- |
| Noon | no | 50 | 50 | 1233 | 50 |
| Noon | yes | 183 | 33 | 250 | 50 |
| Noon | no | 50 | 33 | 267 | 183 |
| Noon | yes | 33 | 167 | 250 | 183 |
| Night | yes | 33 | 33 | 1333 | 100 |
| Night | no | 167 | 33 | 283 | 1166 |
| Night | yes | 133 | 33 | 300 | 83 |
| Night | no | 50 | 33 | 300 | 217 |

Season changes link no program in any row. The first light change links 67 programs from noon and
16 from night, with and without the strings. Intervals over a second fall in either build, twice on
the first page of a browser. The scatter hides a difference under about 150 ms. Building the strings
takes 9–19 ms in Node and has an animation frame of its own before the final merge.

Iris Xe frame cost and first change, and Samsung shimmer, memory and heat remain unmeasured.
