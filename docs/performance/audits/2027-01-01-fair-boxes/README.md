# First ten winter fair footprints

Compared with 6e7e80e on the widened promenade. Muted Chrome under Xvfb,
ANGLE on Mesa Intel UHD Graphics 620, 1280 × 720, DPR 1. No Iris Xe or
Samsung measurements. The [first-ten budget](../../../V1_4_PLAN.md#budget)
applies to the finished stalls and the release comparison against 1.3.

## Drawing cost

Winter at noon looking east from street coordinates (-84, -74), with snow.
Alternate the visibility of the merged mesh in the same scene after loading.
Draw one frame per animation callback, discard five frames, then take the
median of 50 intervals and the available GPU timer queries (48 per pass).
Counts below exclude the extra transition draw.

| Pass | Boxes | Calls | Triangles | Frame ms | GPU ms |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | Off | 188 | 546400 | 33.3 | 16.59 |
| 2 | On | 189 | 546520 | 16.7 | 13.83 |
| 3 | Off | 188 | 546400 | 33.3 | 17.08 |
| 4 | On | 189 | 546520 | 33.3 | 17.22 |

The variation exceeds the difference we can resolve. No FPS claim.
Across the day and night views the batch adds one call of eight allowed
and 120 triangles of 70,000. It uses 12,960 bytes of position, normal and
colour attributes. The matched west view has 208 geometries instead of
207 and 30 textures either way. Autumn returns both builds to 204
geometries. At 46 plain boxes the same batching would give 552 triangles
and 59,616 attribute bytes in one draw. Goods, roofs and lights need their
own measurement.

The snow bake draws ten temporary planes into the existing roof target.
It adds no persistent texture or extra bake on a season change. The shared
layout is in the entry. The body builder and season subscription load later.

Production gzip level 9: the entry grew from 273,617 to 274,299 bytes
(limit 275,000). The separate fair chunk is 554 bytes (budget 25 KB).
The ten boxes leave 701 bytes in the entry. Keep future detail lazy.

## Season change

At the opening position, winter noon, wait for lazy models, take pointer
lock, wait 3.5 seconds, press G four times. Each cell is the longest
animation frame interval around a press in milliseconds (80 ms before
to 1.1 s after). Each sequence starts on a fresh page. The initial pair
compares the base with the boxes. The remaining two groups compare the
same boxes with and without copying an already scheduled walk frame for
the fade. The first page in each browser often runs slower.

| Browser | Build | Autumn | Winter | Autumn | Winter |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | Base | 267 | 167 | 83 | 67 |
| 1 | Boxes | 117 | 83 | 100 | 67 |
| 2 | Reuse | 233 | 133 | 133 | 83 |
| 2 | Boxes | 117 | 117 | 200 | 133 |
| 2 | Reuse | 83 | 67 | 50 | 50 |
| 3 | Boxes | 300 | 150 | 67 | 67 |
| 3 | Reuse | 100 | 67 | 50 | 67 |
| 3 | Reuse | 83 | 83 | 50 | 50 |
| 3 | Boxes | 183 | 117 | 117 | 67 |

Keep reuse: it saves one full draw on an active walk. The last two
sequences with reuse had no interval over 100 ms. The first exceeded it.
The target remains unconfirmed. The local machine was shared and this
sample cannot establish a worst-case bound. At rest, capture still needs
a redraw. From the west end, the first idle autumn took 167 ms with the
fair module disabled and 150 and 500 ms with boxes in separate sessions.
Winter returns there stayed at or below 50 ms. Check the first change on
Iris Xe with the completed stalls.
