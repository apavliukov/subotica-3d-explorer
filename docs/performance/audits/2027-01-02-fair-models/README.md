# First ten winter fair bodies

The [boxes](../2027-01-01-fair-boxes/README.md) at a8dc434 and the new stalls from the same cameras.
The lawn row moved 0.6 m towards the houses. Goods, lights and people are still to come.

| Before | After |
| --- | --- |
| ![Noon boxes](noon-before.webp) | ![Noon stalls](noon-after.webp) |
| ![Night boxes](night-before.webp) | ![Night stalls](night-after.webp) |

## Drawing

Muted Chrome under Xvfb, ANGLE on Mesa Intel UHD 620, 1280 × 720, DPR 1.
Winter with settled snow. Look along the aisle from street coordinates
(−84, −74.5) and (−10, −74.5). Toggle the batch in the same scene, keeping
the baked cover fixed. Draw once per animation callback at full resolution.
Discard seven frames and take the median of 50 intervals and 50 GPU queries
per pass. Each column follows the order in the second column.

| View | Visible | GPU ms | Frame ms | Draws | Triangles |
| --- | --- | --- | --- | --- | --- |
| Noon west | no / yes / no / yes | 12.16 / 14.30 / 15.37 / 15.14 | 33.4 / 50 / 50 / 50 | 174 / 175 / 188 / 189 | 536380 / 555039 / 546400 / 565059 |
| Noon east | yes / no / yes / no | 12.99 / 10.58 / 11.27 / 16.53 | 50 / 66.6 / 50 / 50 | 82 / 81 / 82 / 81 | 279054 / 260395 / 279054 / 260395 |
| Night west | no / yes / no / yes | 15.81 / 14.90 / 14.98 / 14.87 | 66.6 / 50 / 50 / 50 | 180 / 181 / 180 / 181 | 515100 / 533759 / 515100 / 533759 |
| Night east | yes / no / yes / no | 11.09 / 10.66 / 9.55 / 9.93 | 50 / 50 / 33.4 / 33.4 | 89 / 88 / 89 / 88 | 273066 / 254407 / 273066 / 254407 |

Each pair adds **one draw and 18,659 triangles**. The underlying scene count
changed between the two noon west pairs. GPU differences change sign, and
frame intervals on the shared machine are noisy. No measurable FPS bound.

The batch uses 2,015,172 bytes of position, normal and colour attributes.
At the opening position, noon winter has 204 geometries with the fair and
203 without, both with 30 textures. Autumn returns to 200 in both cases.
The temporary roof batch is disposed after the single cover bake.

Production gzip level 9 gives 274,616 bytes for the entry (up 317, with 384
left) and 5,087 for the lazy fair (up 4,533). The [first ten](../../../V1_4_PLAN.md#budget)
have 51,341 triangles, seven draws and 19,913 compressed bytes left.
At the same average detail, 46 bodies alone would take about 86,000 triangles
and 9.3 MB of attributes. The mix and batching of later stretches will differ.

## First change

Fresh pages at the opening position, 3.5 seconds after lazy models finished.
Switch through the settings panel while idle. Longest animation frame interval
in the next 1.4 seconds, in ms. The control omits both fair loading and roof proxies.

| Light | Without, autumn / winter | With, autumn / winter |
| --- | --- | --- |
| Noon | 250 / 217 | 133 / 100 |
| Night | 133 / 117 | 133 / 100 |

One sequence per case cannot establish a speedup or rule out a regression.
Each stall takes a separate callback before the final merge, so time to full
visibility spans several frames. The first autumn still exceeds 100 ms here.
Iris Xe frame cost and first change, and Samsung memory and heat remain unmeasured.
