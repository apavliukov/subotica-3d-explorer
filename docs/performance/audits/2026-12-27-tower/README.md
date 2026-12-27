# City Hall clock marks at 51e841f

Could the tower omit the eight minor hour marks on each dial when
each entire mark fits below 0.9 px? After the [roof comparison](../2026-12-27-ceramic/README.md#flight-comparison-at-19f9d0d)
showed high contrast on narrow lines, use the full diameter for these
short rectangles. Keep quarter hours, hands and dial surrounds intact.

Run `node docs/performance/audits/2026-12-27-tower/diameters.mjs` from
the repository root with scene SHA-256
`38b709cf5c72c432071a156df4e410e664ae5b45dc8b3ed7f25c2a4f3fd47e09`.
The [probe](diameters.mjs) checks the finished mesh of relation
21304031 v1 against the 0.11 × 0.23 m rectangles around 51 m elevation
in [clockFace](../../../../site/src/buildings/city-hall-facade.js).
It finds 32 pairs of triangles. Removing them would take the tower
from 9,025 to 8,961 triangles in the same draw.

Sample classic and detail legs at 60 Hz plus the last millisecond,
and flight at 60 Hz including touchdown. Reject rectangles wholly
outside any one frustum plane. For positive depth the largest projected
corner separation bounds the entire mark. Include unclipped ends,
back faces and occluded marks. This tests a conservative group switch.
The [log](diameters.txt) reports the range of per-pose maxima at DPR 1
and the minimum of the largest projected short edge for comparison.

| Interval in seconds | Samples | Diameter at 720p (px) | Diameter at 1080p (px) |
| --- | ---: | ---: | ---: |
| Flight 0–14.600 | 877 | 0.915–4.640 | 1.373–6.960 |
| Flight 16.400–18.800 | 145 | 1.970–2.980 | 2.955–4.470 |
| Detail tower clock 35.521–40.037 | 272 | 2.469–3.553 | 3.704–5.330 |

All other samples were outside. The largest short edge fell to
0.3995 px at 720p in early flight, but no in-frame sample passed
the whole-mark test at either resolution. Keep all marks. An offscreen
switch alone would still need the full tower at flight start.
No production, collision or upload changes. Offline only, with no
UHD 620 image comparison, desktop timing or GPU savings claim.
