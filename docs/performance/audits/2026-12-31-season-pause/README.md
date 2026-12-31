# First season change

The first autumn had one shader left to compile. The falling leaves use a
double-sided, instanced material with instance colours. Winter builds no leaves,
so its warm-up missed that combination. Returning to winter disposed the
material and released the program. Each autumn linked it again.

On a quiet diagnostic pass on c6a6578 the first G took 150 ms between frames.
Capturing the old frame took 31 ms, switching the parts 11 ms and checking
collisions 1 ms. The full redraw took 68 ms, **including** 44 ms waiting in
WebGL's program log query after linking. That query can also wait for queued GPU
work. It took 10 ms on the next autumn. Both winters linked nothing and took
67 ms between frames. A direct autumn start already compiled the program.
Its first winter took 100 ms and the next 83 ms. The two autumn returns
took 117 and 67 ms. These are separate clocks, not additive costs.

After a winter warm-up, a separate task asks the renderer to compile the leaf
material for the walk's render target. It adds no draw and does not hold up
the start button. The program survives winter while the instance buffers
are freed. G still changes all parts together, refreshes sun shadows and
fades from the previous image. It no longer draws the whole city with culling
off or uploads the hidden season just to throw it away.

In three diagnostic pairs on the widened street, a switch to autumn went from
one new program to zero and 87 buffer uploads to 43. Winter went from 76
uploads to 48. The first winter-to-autumn gaps were 217–617 ms before and
83–283 ms after. These trials overlapped other work including builds and
image capture. Even ordinary frames sometimes exceeded 100 ms. We repeated
the comparison separately.

## Production comparison

7f57744 against both changes, same imported scene. Muted Chrome under Xvfb,
ANGLE on Mesa Intel UHD Graphics 620, AC, 1280 × 720, DPR 1, adaptive scale.
Opening position at golden hour with cumulus and full moon. Each build got a
fresh browser. The second page reused that browser with the other season.
We waited for the lazy models, entered the walk and pressed G four times.
The table gives start button availability and the longest animation frame
interval in the second after each key, in ms. Odd pairs started with winter
and the control, even pairs with autumn and the candidate. Pair 3 resumed
between builds after the runner stopped. Other sessions shared this machine.

| Pair | Build | Start | Ready | G1 | G2 | G3 | G4 |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1 | before | winter | 10518 | 283 | 117 | 283 | 100 |
| 1 | before | autumn | 4923 | 233 | 350 | 167 | 167 |
| 1 | after | winter | 7415 | 167 | 133 | 217 | 83 |
| 1 | after | autumn | 3773 | 150 | 100 | 67 | 117 |
| 2 | after | autumn | 9121 | 150 | 117 | 250 | 83 |
| 2 | after | winter | 4326 | 183 | 233 | 217 | 100 |
| 2 | before | autumn | 8503 | 200 | 133 | 67 | 83 |
| 2 | before | winter | 2615 | 183 | 167 | 117 | 67 |
| 3 | before | winter | 5195 | 233 | 100 | 117 | 67 |
| 3 | before | autumn | 2413 | 100 | 117 | 100 | 83 |
| 3 | after | winter | 3874 | 83 | 83 | 67 | 67 |
| 3 | after | autumn | 1966 | 67 | 83 | 100 | 100 |
| 4 | after | autumn | 4384 | 83 | 83 | 100 | 83 |
| 4 | after | winter | 2406 | 100 | 83 | 67 | 83 |
| 4 | before | autumn | 4363 | 100 | 117 | 83 | 83 |
| 4 | before | winter | 3226 | 117 | 117 | 100 | 67 |
| 5 | before | winter | 4666 | 200 | 100 | 100 | 67 |
| 5 | before | autumn | 2514 | 100 | 117 | 83 | 100 |
| 5 | after | winter | 5453 | 117 | 133 | 83 | 83 |
| 5 | after | autumn | 3091 | 100 | 117 | 83 | 67 |

The first switch out of winter fell from a median 200 ms (117–283) to
117 ms (83–183). The first switch out of autumn stayed at 100 ms
(100–233 before, 67–150 after). No program was created on any of the 40
candidate switches. The first two pairs were particularly busy. Even in
pair 5 copying the old frame took 18–41 ms on the candidate. Cold and warm
start times vary too much to resolve a small change.

The entry went from 274,511 to 274,404 bytes at gzip level 9. The original
branch point measured 274,245 before the street and tree changes.
The library sculptures still load after the first frame and now draw at all
distances, following the [eight-round result](../2026-12-30-release-1.3/README.md#library-figures-issue-25).

Eight screenshot pairs covered both starts, both round trips and the library
door from near and far. No visible change. The close view and all three views
from a winter start matched exactly. Remaining differences were in the sky.

Keep the change for the release comparison. The local GPU still exceeds
100 ms. The target on Iris Xe, the cost with the fair and phone behaviour
remain unverified. No device run was requested.
