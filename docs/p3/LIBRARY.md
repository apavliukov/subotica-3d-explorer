# P3.2a — City Library

Survey ref 44, Градска библиотека, Цара Душана 2, way/79469503 v8.
The December 18 snapshot crosses the east study boundary. The walk retains
the full polygon. The square edge runs from (144.49, 16.03) to (131.92,
26.25) in local east/south metres. Its length is 16.20 m. The visible
return extends 32.30 m to (142.61, 56.73).

## Scale and evidence

The December 19 local review frames give a working scale for the street
model. All elevations are visual estimates above the entrance pavement.
The imported 9 m fallback and empty survey count remain unchanged.

- **051** shows the balcony slab and rusticated base. At 820 px image
  width the facade spans about 610 px and pavement to slab about 185 px.
  Scaling by the mapped width gives 4.9 m. Use 5 m for the floor band.
  The outer arches sit near 15% and 85% of the span, previously 28% and 72%.
- **052** shows roughly 245 px from slab to cornice over a facade tapering
  from about 620 to 520 px. The mean width gives about 7 m before allowing
  for upward tilt. The crest rises another 95 px, roughly 3 m in projection.
- **047** checks the combined silhouette. At 820 px wide, the cornice is
  about 148 px above pavement and the crest about 190 px, against roughly
  155 px of frontage. The oblique angle shortens the apparent width.
  Between the close and distant proportions, use 13 m to the cornice and
  16.5 m to the crest. The dark roof reaches nearly to the crest. Use
  a 16 m ridge with a provisional 4.5 m setback over the front 9 m.
- **053** shows two figures supporting the projecting balcony. The
  chamfered slab projects an assumed 1.05 m. The atlantes and the eagle
  now follow a later close-up, see [Entrance sculptures](#entrance-sculptures). The
  shield, niche figure and urns are simplified. Frames 047 and 052
  locate two round dormers behind the gable. Their depth is estimated. The side upper windows look rectangular in 047.
  Trees obscure the count, so the seven side bays remain provisional.

These views lack calibrated perspective and a surveyed vertical reference.
Check frontage width, pavement to cornice and ridge elevations on site.
The same wall height continues around the footprint for now. The rear
roof stays flat. Obtain views along the opposite return and above the wings
before modelling further roof breaks or assigning a shared level count.

## Narrow street return

Edge 7 runs 21.68 m toward the entrance corner. Frame 097 shows two
arched ground-floor bays with pale keystones beside the corner. Frame
059 looks along the same wall past a rectangular opening toward a
yellow arched entrance. The model places the three windows approximately
2.1, 5.2 and 8.1 m from the square and the entrance at 11.2 m. The door
finish, spacing, glazing divisions and dimensions are estimates. Only
the stone heads are modelled beyond the entrance. The steep view does
not resolve the glazing there or the extent of the upper row. Do not
transfer the seven bays on edge 0 to this shorter wall.

[Original street sheet](../p5/rear-street.jpg) · [Updated view](../p5/library-return.jpg)
from (148, 1.65, 4) toward (153.69, 7.33, 21.77).

## Entrance sculptures

Field photo `20261219_134204` shows both atlantes and the eagle from the front.
`20261219_134142` gives the scale: about 64 px per metre of frontage. Each figure
is about 2.15 m wide and 2.85 m tall, from the slab to 1.85 m above the pavement.
Depths are estimates. The photos stay in the local fieldwork folder.

- Both heads turn down and outward, away from the door, and press against the slab
  between raised shoulders.
- The outer fist rests on a rough green block. The inner hand holds cloth on the hip.
- A lion mask hangs at the belt over a matted hide that narrows downwards.
- The figures differ. The left one has a paw across the middle and a frontal mask.
  The right one is more upright, with a round knot of cloth, a swag to the outer
  arm and a smaller, turned mask.
- The gilded eagle spreads its wings behind the cloth, looks to the right and grips a
  white bracket.

[bake-sculptures.mjs](../../site/scripts/bake-sculptures.mjs) carves the figures from
the strokes in [sculpture/](../../site/scripts/sculpture/) as a distance field,
simplifies the surface and shades the folds in the vertex colors. The client loads
the packed result, `library-sculptures.data.js`, after the first frame and adds it to
the library as a second mesh ([lazy models](../ARCHITECTURE.md#lazy-models)).
After editing the strokes, run `pnpm bake-sculptures` in `site/` and commit the
file. A test compares the recorded hash of the strokes.

| | Library | Sculptures |
| --- | ---: | ---: |
| Triangles | 1,702 | 34,108 |
| Vertices | 5,106 | 17,839 |
| Download with gzip | in the main bundle | 358 KB, after the first frame |

There is no distant version. A walking frame leaves the figures out beyond 150 m,
where they are at most 10 pixels tall in a window 800 pixels high. The opening view, 183 m
away behind City Hall, then draws 34,100 fewer triangles. The effect on Iris Xe is
measured in the release 1.3 run, which decides whether the distance rule stays.

## Walk comparison

Local pairs in `build/p3.2a/` use `before-` (fe8fa1c) and `after-` with
the following names, Chrome SwiftShader, 1280 × 720 and 56° vertical FOV.

| View | Eye (x, y, z) | Target |
| --- | --- | --- |
| square | 110, 1.65, -13 | 138, 7, 21 |
| front | 123, 1.65, 3 | 138, 8, 21 |
| oblique | 103, 1.65, 20 | 138, 7, 32 |
| overhead | 146, 60, 36 | 146, 0, 35.99 |

The old triangle sat within the flat wall. The crest now clears the ridge
and the balcony and cornice bands align around the corner. The overhead
view shows the front hip within the existing plan. The square view still
lacks the neighbouring turret visible in 047. Draw calls stayed at
13/10/10/14 respectively, with 2,317 extra triangles per view. The walk
tests cover ground contact, camera access and the P0 route.


Additional detail views use the same lens. The entrance camera at
(135, 1.65, 17) looks at (138.2, 3, 21.14). The raised gable camera at
(130, 9, 11) looks at (138.2, 12, 21.14). These check the relief at
close range. Hardware frame times remain unverified.
