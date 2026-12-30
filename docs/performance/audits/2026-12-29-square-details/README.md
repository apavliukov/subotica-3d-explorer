# Liberty Square post box, kiosks and trees · 29 December 2026

Compared 8251bc1 with the working tree on visual/square-details. Local Vite,
Chrome with SwiftShader, 1100 × 560 CSS pixels, default light, flight off.
Read renderer.info.render after drawing the same view from (53, 1.65, −46)
toward (52, 6, −77). These are frame counts. Iris Xe and Samsung timing
remain unmeasured.

| Season | Calls before → after | Triangles before → after |
| --- | --- | --- |
| Winter | 63 → 69 | 154,234 → 175,288 |
| Autumn | 64 → 70 | 212,794 → 242,388 |

The rectangular post box and seven instanced trunks add two draws. The
gyros and pizza kiosks add four more (two shells and two workers). Their
signs and food are part of the shells. The right lamp joins the existing
street lamp batch. The existing autumn
batch adds seven crowns (8,540 triangles), including in views where only part
of the batch is visible. Check autumn overdraw on the approach from the circle.
No new shader, texture or animation loop.

Checked the box from (43, −73) and the leaning row from (60, −68) at 1.65 m.
The box uses OSM node 10968134967. The owner confirmed the rectangular
footprint hidden in 20261219_140119. Dimensions are estimates.
The owner's [D71 and D72](../../../DATA_SOURCES.md#liberty-square-street-furniture) place gyros on the left and pizza on the right
between two lamps. Checked from (53, −74) and at each window. The estimated
8.8 m centre spacing leaves 5.48 m between the collision circles.
Tree positions, sizes and lean are estimates from that frame, 140111 and 140157.
The closest new trunk is 19.21 m from the centre of the 16 m circle.

Pictures after merging release/1.2: [before](before.webp) and [after](after.webp)
from (53, −46), the [post box](post-box.webp) and [night](night.webp), when the
kiosks are shut. Clouds are random.
