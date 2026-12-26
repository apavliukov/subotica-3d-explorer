# Building occlusion decision

[Issue 3](https://github.com/apavliukov/subotica-3d-explorer/issues/3),
stage 2.4, b7535cd. Defer a street occlusion trial. Keep frustum
culling and leave flight and overhead unchanged.

## What could be skipped?

The [scene builder](../../../../site/src/world.js#L167) batches surrounding
walls and relief into 50 m cells. The [splitter](../../../../site/src/kit/split-cells.js#L15)
assigns whole triangles by centroid. A wall can extend outside its cell.
Hiding a cell based on its grid corners could erase visible geometry.
Conservative rejection needs the full mesh bounds behind opaque geometry,
including at rooflines and through openings.

## Evidence on UHD 620

- [Hiding all surroundings](../../../PERFORMANCE.md) took GPU time
  from 20.1 to 12.6 ms in the older single-mesh scene. This also removed
  visible close walls and their shading. It cannot predict savings from
  rejecting fully hidden cells.
- [Noon cell trials](../../../PERFORMANCE.md#surrounding-buildings-in-50-m-cells)
  already recovered 0.8–0.9 ms on 30 street views and 0.3–0.4 ms on
  eight route views with 50 m cells. Finer 40 m cells raised peak calls
  from 114 to 130 and were slower in both route and street samples.
  These tests varied frustum granularity and draw order. Neither measured
  occlusion directly.
- The [golden hour control](../2026-12-27-frontages/report.md) peaked
  at 218,564 triangles at the opening. Warm GPU mean and p95 there
  were 15.45 and 20.16 ms, inside the 20 and 25 ms limits. Mean FPS
  was 31 and interval p95 was 50 ms, both misses. The whole-frame
  counts include visible objects and give no hidden-cell breakdown.
  Keep these Xvfb results separate from the earlier noon pose timings.

Revisit if a costly street leg repeatedly submits substantial fully
hidden batches. First count their draws and triangles against actual
mesh bounds and verify the view with those batches omitted. Time the
net effect including visibility checks before adopting any change.
No rendering change or new measurement here. Desktop savings remain
unknown.
