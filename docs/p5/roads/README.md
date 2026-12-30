# December 21 street walk · completed repairs

Start at the south edge of Штросмајерова and walk toward City Hall. Follow
the street past the park, then return by the music school and continue
through the south garden to the library. The 13 linked captures are from
the December 21 review **after** the first curb corrections. Times identify
the original AIR screenshots. Coordinates below are search anchors in local
east/south metres, not recorded camera poses.

## 1. Штросмајерова and the turn by the lawn

- [x] [00:20:10](00-20-10.png) · Look across both cycle tracks. Trace
  the isolated strips, wedges of bare ground and rounded tile edge across
  the near sidewalk. Give the road and each sidewalk a continuous boundary.
- [x] [00:20:35](00-20-35.png) · Look along the street toward the map
  edge. Narrow the oversized pedestrian area and widen the visibly pinched
  carriageway near the west side of City Hall. Check both sides in plan
  against the building lines and tracks. No measured lane widths are available.
  Use consistent grey asphalt on these sidewalks, visibly distinct from the
  darker road. Keep rectangular paving on the square.
- [x] [00:20:51](00-20-51.png) · Follow the burgundy track toward the
  last house and the lawn. The diagonal cut is visible before the junction.
  The field report says the track continues to the end and turns left
  around the partial roundabout by the lawn. Inspect way/1028186304 near
  (−85.95, 25.04) and its clip at south 26 in `west_streets`. Trace the
  continuation toward way/1028186305. Check the crossing of Петра Драпшина
  and confirm the exact bend before placement.
- [x] [00:21:03](00-21-03.png) and [00:21:14](00-21-14.png) · Turn into
  Петра Драпшина. Wrap the sidewalk around the pink doorway and opposite
  yellow corner. Remove the pointed strips between the existing paving,
  asphalt and facades. Inspect the join at south 35 on both curbs.
- [x] [00:21:49](00-21-49.png) · Locate the rounded track end beside
  arched shops and the map boundary. Check whether this is the same route
  or a separate endpoint. Distinguish a real end from clipping at ±150 m.
  Finish the paving right up to the wall and the boundary.

The request to continue the track above updates the earlier instruction
to preserve it **only at this missing turn**. Preserve the accepted route
by the yellow frontage at Трг републике 16 and the rest of the network.
Do not connect unrelated ends just because they appear in adjacent frames.

### December 21 results

[West junction](after-plan.jpg) · [South overview](after-south.jpg) ·
[Across the tracks](after-across.jpg) · [Southbound](after-edge.jpg) ·
[Northbound](after-north.jpg)

The estimated 12 m carriageway now continues between both tracks to
the south boundary. Grey asphalt meets the square paving and wraps both
[the pink doorway](after-pink.jpg) and [the yellow corner](after-yellow.jpg).
Both curbs meet the earlier Петра Драпшина correction at south 35 m.

[Approach](after-approach.jpg) · [Left turn](after-bend.jpg) ·
[Reverse view](after-return.jpg) · [Separate end at the shops](after-shops.jpg)

[Roundabout from above](after-circle.jpg) · [Driver approach](after-drive.jpg)

The short approach on way 75682156 now carries the avenue width into
the ring on way 652826622. The model rounds the two curb returns and
uses the inner edge of the mapped road strip to delineate the visible
part of the island. Grass is an estimated finish. The study boundary
cuts the ring at east −150 m. The importer checks both the approach
width and island coverage.

Ways 1028186304 and 1028186305 share node 9477099715 at (−91.78, 17.73)
on the crossing. The field report supplies the left turn. Its curve near
node 9477111218 and continuation along footway 1028371879 to the west
boundary are estimates. The snapshot marks only the footway on that leg.
The rounded end in 00:21:49 belongs to way 875457899 at (−144.03, −47.03),
inside the map. The tile apron now reaches the west boundary beside ref 68.

Compared with the preceding export, cycle edges outside the repair
(east −150 to −82, south −17 to 26 m) moved less than 7 mm from splitting
the surfaces on the 1 cm grid. The walking mask is unchanged. The movement
test follows the turn both ways. Import checks cover the crossing, road
width, sidewalks, nearby tree pits and paving at the shops.

### December 30 follow-up

At the owner's direction, continue from node 6119198911 along way 652826617
to the west boundary beside the shops. Keep the coloured crossing at node
6119198910. Frame 141 shows the yellow frontage but does not establish the
markings. The branch towards it on way 652826616 remains unrendered.

## 2. Music school and south garden

- [x] [00:24:23](00-24-23.png) · Face down Албе Малагурског between
  refs 3 and 28. Inspect the spur by (9.25, 101.16), way/652826618,
  and the adjoining track. A transverse path splits the red patch and
  the road flares irregularly. Resolve crossing priority and check the
  approach in both directions without undoing the new clearances.
- [x] [00:27:04](00-27-04.png) · At the garden corner facing the green
  building, remove the triangular paving intrusion and the bare seam at
  the opposite wall. Check the connection to the lane along ref 27.
- [x] [00:27:21](00-27-21.png) · The music school tree row appears in
  the carriageway. Compare the six tree pits from (31.96, 46.28) to
  (46.34, 65.86) in `site/src/environment/street-furniture.js` with way/75682227.
  Keep the entire pits on a continuous sidewalk, leave a clear walking
  route and check collisions. Review the curb before moving any trees.
- [x] [00:28:02](00-28-02.png) · Between City Hall's south facade and
  the green office (ref 27), replace the simple path intersection with
  the reported circular pedestrian area. Check lawn edges, the yellow
  border on the paving, benches and planting against [field frame 103](20261220_131512.jpg).
  The photo shows pale plinths. Confirm the circle dimensions, monument
  count, identities and positions before modelling them. The local full
  resolution original is `build/fieldwork/photos/city-hall/20261220_131512.jpg`.

### December 21 results

[School overview](after-school.jpg) · [Албе Малагурског](after-albe.jpg) ·
[Return to Штросмајерова](after-exit.jpg) · [Office corner](after-corner.jpg) ·
[Tree row](after-row.jpg) · [Walk beside the school](after-trees.jpg)

Way 652826618 runs from footway 713772228 to the service lane. Its
square-ended crossing now takes priority over both surfaces. The snapshot
does not connect it directly to the through track. The two through tracks
match the preceding export. The curb moves toward the garden along the
school, leaving all six tree pits on the sidewalk in their original
positions. The lane joins the road along ref 27 at (53.1, 67.15).

[Full garden](after-rails.jpg) · [Garden plan](after-court.jpg) · [Toward the school](after-garden.jpg) ·
[Reverse view](after-west.jpg) · [From the office](after-cross.jpg)

Four black railings follow the finished lawn boundaries. The grass reaches
the road on the school and office sides, with the sidewalks beside both
buildings retained. Yellow edging follows the four paths to their junctions.
Two benches sit along the west and east paths and a fifth bench faces
inward on the circle. The western shrub bed moved 1.5 m east. The walking
mask excludes the fenced lawns and leaves all four approaches open.

The circle is centred on node 915249995 at (60.84, 37.49). Its 13.6 m
diameter matches the Ћупови court by Жетелац at the field reviewer's
request. This is a visual estimate. Frame 103 shows yellow paving edges,
benches and four dark busts on light plinths. The retained December 18
snapshot supplies the names and locations below. Heights, facing, bench
placements and planting are approximate. The figures use a common silhouette.

| OSM node | Source name | East, south (m) |
| --- | --- | --- |
| 9386828210 | Geza Čat | 70.05, 30.85 |
| 9386828211 | Споменик Данилу Кишу | 52.30, 43.90 |
| 9386828212 | Balint Vujkov | 57.49, 32.83 |
| 9386828213 | Dr. Munk Artúr | 65.54, 42.73 |

![South garden looking toward the music school, December 20](20261220_131512.jpg)

## 3. Eastern junctions

- [x] [00:32:45](00-32-45.png) · Start at the two bollards near
  (103.21, 32) and (103.61, 34.33). Follow the wall toward the garden.
  Resolve the greenish gap, asphalt sliver and diagonal path across the
  road. Verify access past both posts.
- [x] [00:32:57](00-32-57.png) · At the City Library entrance with the
  two figures (ref 44), trace the corner toward Браће Радића and Цара Душана.
  Resolve the crossing strips and carry the sidewalk around both walls.
- [x] [00:33:14](00-33-14.png) · Relocate the pale blank wall and dark
  door near the study boundary before editing. Check the cut-off road,
  rounded tile ends and bare triangles from above. Confirm which edges
  meet the boundary. The capture alone does not establish a building ID.

### December 21 results

[Eastern junctions from above](after-east.jpg) · [Toward the garden](after-posts.jpg) ·
[Between the posts](after-outward.jpg)

The 4 m service lane on way 75683416 ends at the square by the two
bollards. The garden path meets the curb and stone paving fills the space
between the lane and ref 24. Both posts remain in their original positions.

[Library entrance](after-library.jpg) · [Back along Браће Радића](after-radica.jpg)

The 6 m road strips on ways 75683291, 77409610 and 75682727 now take
priority over crossing footways. A continuous stone sidewalk follows both
walls of the library (way 79469503) and turns toward Цара Душана. Widths
and sidewalk finishes are model estimates.

[East boundary from above](after-east-end.jpg) · [Toward the dark door](after-dusan.jpg) ·
[Back to the square](after-inward.jpg)

The wall in 00:33:14 belongs to ref 29 (way 673392489). Цара Душана
and the paving on both sides reach the east 150 m cut. Браће Радића
leaves the same boundary farther south.

Import checks cover road continuity, facade paving, the bollards, the
garden tree pit and the eastern cut. The movement test passes between
the posts, rounds the library and returns from the boundary. The exported
cycleways, walking mask and street frontage match the previous scene.

## Verification for each section

1. In `scripts/osm_surfaces.py`, compare the source strips with the final
   partition in `build/import/scene.json`. Inspect coverage, material and
   priority separately. A visible seam can be uncovered ground or a change
   of finish even when polygon overlap is zero. Check `site/src/kit/materials.js`
   and the minimap before changing shared colours.
2. Retain the existing west and south curb checks. Add coverage tests for
   the repaired joins, route continuity and tree pit clearance. Compare
   cycle geometry outside the confirmed repair against the pre-edit scene.
3. Run `make verify`. Review overhead and eye-level views in both directions
   with `?flight=0`. Check movement at walls, trees, posts and the map edge.
   Link matching after views before checking off the corresponding frames.
