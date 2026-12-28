# Liberty Square preview, 28 December 2026

[Step 1](../../LIVING-SQUARE.md) at 664e01f. Four walkers cross in front
of City Hall while one flock of 12 passes the tower and wheels over the
square. The opening composition should survive a skip and a narrow viewport.
Use `/?life=1` or `/?life=1&intro=1`. Omit `life` for the control.

## Visual check

Chrome 159 on Linux under Xvfb, Intel UHD 620 through ANGLE OpenGL ES,
DPR 1, noon. Both production views used the same local build and snapshot
971e81cf, with assets fulfilled directly from site/dist by Playwright.
The viewport was 1280 × 720 with a 1201 × 650 initial canvas. Hold the
animation timestamp at entry, start walking without moving the mouse,
then advance 20 steps of 100 ms. These are composition checks only.

| View | Control | Preview |
| --- | --- | --- |
| Entry | [Still](prod-controllanding.jpg) | [Both groups](prod-lifelanding.jpg) |
| Two seconds | [Still](prod-controlcrossing.jpg) | [Crossing](prod-lifecrossing.jpg) |

The bench briefly hides legs as the groups pass. In the first development
trial the scene stayed still after pointer capture until mouse movement.
Requesting a frame on capture fixed this. The shared clock sleeps on the
welcome card, on pause and on the map in the feature tests. A replay
reuses the same instances. The route test samples two minutes of movement
against the walking polygon and furniture.

Additional development captures before smoothing the lane tangents show
the [clock pass](gpu-fulltower.jpg), [first turn after landing](gpu-fullturn.jpg)
and [390 × 844 touch viewport](gpu-phonewalk.jpg). Full flight, skip and
direct start all reached the walk. The flock stayed right of the clock
in the captured pass. Some silhouettes overlap as they turn.

## Startup and decision

One local control followed by one preview. Real navigation time to the
enabled start button was 1418 and 1110 ms respectively. The first draw
returned at 3015 and 1605 ms. These observations use DOM changes and do
not measure GPU completion or cold delivery. Cache state and load varied.
The optional production chunk is 2.51 kB gzipped.

Keep the switch experimental. Samsung and Iris Xe are both untested.
Batch sustained timing, power, warm returns, first gaps, hidden-tab
behavior, idle draws and light comparisons with the combined scene on
those devices. No performance verdict from this visual pass.
