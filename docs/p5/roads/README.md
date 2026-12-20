# December 21 street walk · open repairs

Start at the south edge of Штросмајерова and walk toward City Hall. Follow
the street past the park, then return by the music school and continue
through the south garden to the library. The 13 linked captures are from
the December 21 review **after** the first curb corrections. Times identify
the original AIR screenshots. Coordinates below are search anchors in local
east/south metres, not recorded camera poses.

## 1. Штросмајерова and the turn by the lawn

- [ ] [00:20:10](00-20-10.png) · Look across both cycle tracks. Trace
  the isolated strips, wedges of bare ground and rounded tile edge across
  the near sidewalk. Give the road and each sidewalk a continuous boundary.
- [ ] [00:20:35](00-20-35.png) · Look along the street toward the map
  edge. Narrow the oversized pedestrian area and widen the visibly pinched
  carriageway near the west side of City Hall. Check both sides in plan
  against the building lines and tracks. No measured lane widths are available.
  Use consistent grey asphalt on these sidewalks, visibly distinct from the
  darker road. Keep rectangular paving on the square.
- [ ] [00:20:51](00-20-51.png) · Follow the burgundy track toward the
  last house and the lawn. The diagonal cut is visible before the junction.
  The field report says the track continues to the end and turns left
  around the partial roundabout by the lawn. Inspect way/1028186304 near
  (−85.95, 25.04) and its clip at south 26 in `west_streets`. Trace the
  continuation toward way/1028186305. Check the crossing of Петра Драпшина
  and confirm the exact bend before placement.
- [ ] [00:21:03](00-21-03.png) and [00:21:14](00-21-14.png) · Turn into
  Петра Драпшина. Wrap the sidewalk around the pink doorway and opposite
  yellow corner. Remove the pointed strips between the existing paving,
  asphalt and facades. Inspect the join at south 35 on both curbs.
- [ ] [00:21:49](00-21-49.png) · Locate the rounded track end beside
  arched shops and the map boundary. Check whether this is the same route
  or a separate endpoint. Distinguish a real end from clipping at ±150 m.
  Finish the paving right up to the wall and the boundary.

The request to continue the track above updates the earlier instruction
to preserve it **only at this missing turn**. Preserve the accepted route
by the yellow frontage at Трг републике 16 and the rest of the network.
Do not connect unrelated ends just because they appear in adjacent frames.

## 2. Music school and south garden

- [ ] [00:24:23](00-24-23.png) · Face down Албе Малагурског between
  refs 3 and 28. Inspect the spur by (9.25, 101.16), way/652826618,
  and the adjoining track. A transverse path splits the red patch and
  the road flares irregularly. Resolve crossing priority and check the
  approach in both directions without undoing the new clearances.
- [ ] [00:27:04](00-27-04.png) · At the garden corner facing the green
  building, remove the triangular paving intrusion and the bare seam at
  the opposite wall. Check the connection to the lane along ref 27.
- [ ] [00:27:21](00-27-21.png) · The music school tree row appears in
  the carriageway. Compare the six tree pits from (31.96, 46.28) to
  (46.34, 65.86) in `site/src/street-furniture.js` with way/75682227.
  Keep the entire pits on a continuous sidewalk, leave a clear walking
  route and check collisions. Review the curb before moving any trees.
- [ ] [00:28:02](00-28-02.png) · Between City Hall's south facade and
  the green office (ref 27), replace the simple path intersection with
  the reported circular pedestrian area. Check lawn edges, the yellow
  border on the paving, benches and planting against [field frame 103](20261220_131512.jpg).
  The photo shows pale plinths. Confirm the circle dimensions, monument
  count, identities and positions before modelling them. The local full
  resolution original is `build/fieldwork/photos/city-hall/20261220_131512.jpg`.

![South garden looking toward the music school, December 20](20261220_131512.jpg)

## 3. Eastern junctions

- [ ] [00:32:45](00-32-45.png) · Start at the two bollards near
  (103.21, 32) and (103.61, 34.33). Follow the wall toward the garden.
  Resolve the greenish gap, asphalt sliver and diagonal path across the
  road. Verify access past both posts.
- [ ] [00:32:57](00-32-57.png) · At the City Library entrance with the
  two figures (ref 44), trace the corner toward Браће Радића and Цара Душана.
  Resolve the crossing strips and carry the sidewalk around both walls.
- [ ] [00:33:14](00-33-14.png) · Relocate the pale blank wall and dark
  door near the study boundary before editing. Check the cut-off road,
  rounded tile ends and bare triangles from above. Confirm which edges
  meet the boundary. The capture alone does not establish a building ID.

## Verification for each section

1. In `scripts/osm_surfaces.py`, compare the source strips with the final
   partition in `build/import/scene.json`. Inspect coverage, material and
   priority separately. A visible seam can be uncovered ground or a change
   of finish even when polygon overlap is zero. Check `site/src/materials.js`
   and the minimap before changing shared colours.
2. Retain the existing west and south curb checks. Add coverage tests for
   the repaired joins, route continuity and tree pit clearance. Compare
   cycle geometry outside the confirmed repair against the pre-edit scene.
3. Run `make verify`. Review overhead and eye-level views in both directions
   with `?flight=0`. Check movement at walls, trees, posts and the map edge.
   Link matching after views before checking off the corresponding frames.
