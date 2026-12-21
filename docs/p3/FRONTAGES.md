# P3.2b — Liberty Square and Blue Fountain frontages

Start with the **red turret and rounded corner on Корзо**. Frames 060,
065–072 and 081 connect the two buildings and show where the roof breaks.
Check the outline from the New Fountain in 049 before working on shopfronts.

![North-up plan of ranked frontages and the possible corner in frame 047](frontages.svg)

Numbers are [survey references](../survey/buildings.csv). Grey footprints
provide context. The plan is cropped north and south. The dashed line
marks the study limit where visible. [Source and license](../survey/README.md).

## Ranked queue

Read down within each group. Heights are the flat tops in the walk at
`20abcd7`, in metres. An asterisk marks the 9 m fallback. All others
use OSM levels × 3.3 m. Neither method establishes a cornice or ridge.
Frame numbers refer to the private 2026-12-19 contact sheets. Matches
use street order, turns and adjacent footprints. A single view cannot
resolve the depth of a roof or the exact division between properties.

### 1. Skyline

| Ref | OSM object | Top | Evidence and next check |
|---|---|---:|---|
| 37 | relation/1180038 v4 | 9.9 | Vojnich palace, Корзо 1. Between the rounded corner and green arcade in 060. The red projecting bay carries a pointed roof above the long eaves in 066 and 069. Check its peak, projection and both roof slopes first. Use 067 for the balcony and arches later. |
| 13 | way/77810122 v8 | 13.2 | Трг слободе 2. Follow the rounded turn from the square into Корзо in 081. See the [roof comparison](#korzo-corner-roof) for the caps, crest and dormers. |
| 4 | way/77765203 v3 | 13.2 | Hungarian General Credit Bank palace. The yellow corner across the opening west of 13 in 049 appears to carry a high roof and finial. The curved plan fits, but the monument hides the base. Obtain a reverse view from 13 tying the crown to the curve and the low row toward the Blue Fountain. |

### 2. Roofs and facade divisions

| Ref | OSM object | Top | Evidence and next check |
|---|---|---:|---|
| 35 | way/77765210 v3 | 6.6 | [Hausbrandt entrance](#hausbrandt-entrance) on the right in 092–093, opposite 63. Check the roof join toward 18 above the stalls. |
| 24 | way/79401086 v3 | 9* | First frontage across the street from 44 toward the park. The white building in 045, 047 and 073 has a low hip, raised centre and projecting bay. Trace its right edge against 27 through the trees before assigning the entire white elevation to 24. |
| 61 | way/77810099 v5 | 6.6 | Golden Lamb hotel, Корзо 3. The green end of 060–064 has a stepped parapet, deep arcade and short return. Separate the taller roof visible behind it from the front wall. Check the opening widths against 063. |
| 65 | way/77685062 v3 | 9* | Likely yellow corner on the left of the street in 090. The narrow chamfer and two long runs of arches in 088–089 give a better reference than the generic three window rows. Confirm the join with 64. |
| 63 | way/77685130 v2 | 9* | Likely pale green corner opposite 65 in 090–091 and left of the market lane in 092. Check the two visible bands and corner entrance from across the junction. Trees hide the roof and the continuation toward 69. |

### 3. Resolve visibility and evidence gaps

| Ref | OSM object | Top | Evidence and next check |
|---|---|---:|---|
| 18, 11, 5 | way/77765200 v6, way/77765205 v3, way/77765202 v2 | 9* each | West to east between 35 and 4. Stalls obscure the row in 093. Each register entry says two levels but lacks a date and source. The importer leaves all three at the fallback, which gives three generic rows where windows are drawn. Photograph the run from opposite 11 with both corners in frame and verify each count separately. |
| 27 | way/77810159 v8 | 13.2 | Park edge beyond 24 in 045 and 073. Flags and branches obscure the transition. Check the roof step from both ends of the park. |
| 29 | way/673392489 v4 | 9* | Adjoins the theatre on its southeast side. Check the diagonal wall and roof against 046–047 from the library entrance. The pale theatre volume obscures the join. Keep the pointed corner separate. |
| 31 | way/77810148 v5 | 19.8 | Tall setback behind 13. Check whether it clears the corner roof from the monument. No distinct roof match in 049. |
| 64 | way/77685048 v2 | 9* | Continuation southwest of 65. The receding windows in 088–089 give no reliable break. Capture the junction with 65 square on. |
| 19 | way/77691071 v3 | 9* | Western approach across the open space from City Hall. No secure match in the fountain series. Check from the west end of the basin before detailing the street return. |

## The pointed corner in 047

The green spire left of the library also appears beside the pale theatre
wall in 046. The best plan match is **Town tenement palace,
way/77810087 v8**. Its short west face runs between (156.90, 7.29)
and (156.85, 10.60) in local east/south metres. The walls diverge to
the northeast and southeast along the two streets visible around the
corner. A view along each street would confirm the match.

All referenced nodes resolve in the [December 18 extract](../survey/subotica-2026-12-18.osm.gz).
The closed, valid polygon lies **6.85 m beyond** the east limit at
+150 m in EPSG:32634. It falls outside the 97 intersecting buildings,
so it has no survey ref and is absent from the 19 exclusions too.
Keep the gap in the current scope. Do not attach the spire to 29 or 44.

## Handoff

The snapshot hash matches the walk data. All 78 selected parents matched
unique register keys by OSM type and ID with unchanged versions. This
queue covers 16 targets in addition to City Hall, the [theatre](THEATRE.md)
and the [library](LIBRARY.md). P3.3a still needs a disposition and street
batch for every selected parent, including the grey context, and a check
of all 19 exclusions. No observations or geometry changed.

## Vojnich palace

P3.3b, ref 37, Корзо 1. The left column shows the original walk at
`02d4fbf`. The right column shows the first silhouette pass.

![Korzo front, oblique view and approach from the square, before and after](vojnich.jpg)

Chromium, 800 × 500, vertical FOV 65°, eye height 1.65 m. Camera positions
(east, south) in metres are (116, −64), (101, −62) and (74, −56).
All three pass the walkable area check. Aim at (115, −78) at heights
8, 8 and 7 m respectively. The peak remains visible from the square.

Frames 070 and 081 suggest similar cornice heights for 13 and 37.
Use 13's estimated 13.2 m eaves for the rendered walls of 37. The
2026-12-18 snapshot still gives relation/1180038 v4 three levels and
the import still estimates 9.9 m. The footprint, courtyard and collision
boundary are unchanged.

Frames 066 and 069 guide the two projecting faces, paired and single
window rhythm and long roof slopes. The street wing roof is 9 m deep
with a 17 m ridge. The bay projects 1.85 m starting at 4.83 m and peaks
at 18.5 m. These are visual estimates. The rear roof remains flat.
The arches are simplified. The finial and individual shop signs
remain open for a later pass.

## Korzo corner roof

The Blender caps add a thin horizontal seam near each tip. The right
column amplifies absolute RGB differences fourfold. The almost black
centre shows how little the roof changed in this trial.

![Procedural and Blender cap seams seen from the square](korzo-detail.png)

[Full comparison from the square and Korzo](korzo-roof.jpg) · Procedural
caps on the left, Blender caps on the right.

Way/77810122 v8, Трг слободе 2. Frame 081 places similar copper-coloured
caps on either side of the rounded turn. Frame 072 shows three dormers
on the Корзо side. Frame 070 supports retaining the same 13.2 m eaves as
the rendered Vojnich palace. The four OSM levels and estimated height,
footprint and collision checks are unchanged.

The cap centres (east, south) are (70, −77.9) and (74.7, −72.5), about
7.2 m apart. The 16 m ridge, 17 m tips and simplified crest are visual
estimates. The rear slopes are inferred. The original roof comparison
used generic windows. See the later street review below.

Chrome at 800 × 500, eye height 1.65 m. Both positions passed the collision
check. Aim from (55, −54) at (74, 9, −74) and from (94, −60) at (78, 9, −74).

| View | Procedural calls / triangles | Blender calls / triangles |
| --- | ---: | ---: |
| Square | 13 / 20,827 | 15 / 21,159 |
| Корзо | 25 / 50,727 | 27 / 51,059 |

**Keep the procedural caps.** The extra horizontal seams barely register
at street scale. The entire roof adds 278 triangles to the existing context
batch. Production JS grew from 161.81 to 162.54 kB gzip. The trial GLB
alone was 11,880 bytes (about 2.65 kB gzip), before loader code.

Rebuild the trial from the repository root with a fresh output path.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 \
  --python assets/korzo/cap.py \
  --python .agents/skills/blender-architecture/scripts/export_glb.py \
  -- build/cap.glb Cap
```

GLTFLoader reported one Cap mesh with the Patina material, 204 triangles,
local X/Z ±1.18 m and Y 0–1.5 m. The trial used the same Lambert colour
for both variants and placed two copies at Y 15.5 m before drawing the
first frame. On success they replaced 76 procedural triangles. Blocking
the request reproduced both procedural PNGs byte for byte. The shipped
walk has no GLB dependency.

A local Chrome SwiftShader replay sampled every 3 s of the four P0 legs
at 1280 × 720, with a synchronous pixel read after each draw. The middle
sample (11th of 20 sorted times) was 195.9 ms procedural and 200.4 ms
with GLB. Both peaked at 30 calls, with 60,146 and 60,070 triangles
respectively. The separate GLB meshes could be culled on this route.
These timings include readback and cannot establish an FPS difference.
The full Chrome and Firefox run on Intel UHD 620 remains pending.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.

### Ref 13 dormers

![Straight gable replaced by a curved cornice and divided window](dormer-detail.png)

[Full comparison from Korzo and the square](korzo-dormers.jpg) · Original
gables on the left, Blender dormers on the right. The detail above uses
the same fourfold difference scale as the cap trial.

Frame 072 shows three curved cornices, divided glazing and splayed bases.
081 shows the returns at an angle. The square wing repeats the same unit
as an estimate where trees obscure the details. The 2.43 m rise above
the sill, 0.18 m projection and 3 m depth are estimates. The two caps
and central crest retain their previous profiles.

Regenerate the committed face list in `site/src/buildings/korzo-dormer.json` from
the repository root with Blender 4.5 LTS.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 \
  --python assets/korzo/dormer.py
```

The origin is the sill centre. Blender X follows the facade and negative Y
faces the street. GLTFLoader confirmed 86 triangles across five materials
in the 7,892-byte trial GLB. Baking the same faces into the existing
facade batch adds 0.59 kB gzip to the comparison build and requires
no asset request. Both 800 × 500 Chrome views went from 38,275 to 38,683
triangles at 13 calls. The crops above use eye height 1.65 m at (87, −59)
looking at (87, 10, −73) and (55, −54) looking at (74, 10, −74).
Both camera positions passed the collision check.

## Hausbrandt entrance

The supplied entrance photo shows three upper windows around a corner,
a shell over the doorway, an iron canopy and a silver cap. Local frames
092–093 place this corner opposite ref 63. In the December 18 extract,
[Hausbrandt node 9370614512](https://www.openstreetmap.org/node/9370614512)
falls inside way 77765210 v3 (ref 35) and outside way 77765208 v6 (ref 38).
The three short edges from (−52.30, −108.36) to (−51.19, −104.09) face
the junction. Ref 38 shares its end walls with 35 and 48. The café's
listed address alone cannot locate the entrance. Both survey records
retain their original addresses and counts.

The [five paired views](hausbrandt.jpg) show the entrance, a closer view,
the lane, the square and the unchanged ref 38 frontage. Camera positions
in east/south metres and bearings from east toward south are (−62, −103)
at −19°, (−60, −104) at −17°, (−56, −119) at 49°, (−42, −92) at 246°
and (−46, −136) at 35°. All cleared the walk and furniture checks in
Chrome with SwiftShader. The merged geometry adds 1,352 triangles and no
draw calls in these views.

The two OSM levels remain intact. The model estimates the cornice at
8.6 m, the tiled ridge at 10.45 m and the cap at 13.45 m above pavement.
The imported 6.6 m estimate and collision outline are unchanged. The
roof behind the cap, side openings and canopy extent are provisional.
The first comparison predates the sign and seating.

### Hausbrandt terrace

The [four paired views](terrace.jpg) show the canopy sign, the entrance
and the seating along the square. The supplied photo guides the gold
lettering, bentwood chairs and light parasols. The layout is estimated.
Five tables sit under the canopy and two under parasols. Each table has
two chairs. Movement checks cover the seats and tabletops while leaving
the doorway approach and the aisle between the rows clear.

The two instanced sets add two draw calls. With the lettering, the four
Chrome SwiftShader views each gained 8,114 triangles. The terrace blocks
three of the previous screen positions, leaving 5,659 walkable samples.
The P0 route test still passes.

### Golden Lamb hotel · ref 61

Way 77810099 v5 at Корзо 3 adjoins the Vojnich palace. Frames 061–064
show two narrow arches, a wider entrance, a raised side opening and eight
upper windows. The 10.9 m cornice is a visual estimate against the palace.
The survey retains two levels and the 6.6 m estimate. The arcade uses
shallow returns and dark glazing. The passages remain closed and the
rear roof profile is unresolved.

[Street comparisons](golden-lamb.jpg) from (144, −70) and (131, −67)
in Chrome with SwiftShader show 1,127 additional triangles and 11 draw
calls in both versions. Both camera positions cleared collisions.

### Ref 13 · shopfronts and corner

[Street comparison](ref-13.jpg) from (87, −59) and (55, −54). Frames
071–072 and 081 show shop glazing, a glazed mezzanine, two upper rows,
three projecting balconies on Корзо and a balustrade around the corner.
The square wing repeats the rhythm by approximation. Trees obscure its
shop divisions and the exact spacing of the dormers. Fascia colors stand
in for signs. The survey and walking boundary are unchanged. Both views
add 1,500 triangles with no extra draw calls in Chrome with SwiftShader.

### Ref 37 · Vojnich palace balcony

[Street comparison](ref-37.jpg) from (116, −64) and (100, −63).
Frame 068 shows the stone balustrade wrapping the pointed bay, alternating
paired and single windows, curved pediments and a corbelled cornice.
The slab projects an estimated 2.36 m at 4.83 m above pavement. Its
brackets clear the walking route. Both Chrome views add 791 triangles
and retain 12 draw calls with SwiftShader.

### Ref 31 · apartment frontage north of the corner

[Street comparison](ref-31.jpg) from (54, −115) and (54, −89).
Way 77810148 v5 shares the end of ref 13's square wing at (66.9, −103.34).
Frames 079–081 show pale piers, projecting upper floors, horizontal glazing
and slender supports under a dark roof edge immediately beyond that wing.
The 0.94 m projection, opening spacing and shaded ground floor are estimates.
Trees obscure the northern continuation. The model retains the six mapped
levels and 19.8 m estimated height. The roof behind the edge and the other
elevations remain generic. Both Chrome views add 154 triangles with no
additional draw calls using SwiftShader.

### Ref 3 · music school

Relation 1180037 v10 retains both rings and two surveyed OSM levels.
Frames 023–024, 028–029 and 035 show a central gable along the garden,
paired end gables, tall divided windows, light trim and dark shop openings.
The opposite elevations repeat those patterns by inference. The 11 m eaves,
14.2 m ridge and 14.5 m gables are visual estimates. The roof slopes back
to the courtyard without closing it.

### Refs 24 and 27 · east garden

Frames 034, 036–037, 045, 047 and 073 place the white hip nearest the
library. Way 79401086 v3 turns toward way 77810159 v8 at (89.10, 45.19).
The projecting corner and balcony spans are estimates. Ref 24 uses 10.5 m
eaves and a 13.65 m hip in place of the 9 m fallback for rendering only.
The first 10 m of ref 27 repeats the lighter balcony wing before the green
four-storey office grid. The roof step behind the trees is uncertain, so
the underlying 13.2 m block remains continuous. Rear elevations are generic.

### City Hall gardens · walking review

[Six comparisons](gardens.jpg) show the previous scene on the left and
the revised scene on the right. Camera positions in east/south metres
are (−2, 36), (54.5, 54), (98, 14), (52, 38), (−12, 43) and (85, 35).
All six cleared collisions in Chrome with SwiftShader. The three facades
and both gardens together added 24,303 triangles and four draw calls
in each view.

Frames 028–029, 035, 037 and 045 guide the lawns, low planting, benches
and lamps. Their positions and the tree groups are estimates. The six
trees along the school end follow OSM nodes 9480986189–9480986194 with
a visual offset of about 1.1 m toward the road to keep the path clear.
The imported paths and walking boundary are unchanged. The walking tests
cover the school perimeter, cross-garden path and diagonal in both directions.

### Ref 4 · Hungarian General Credit Bank palace

Frame 079 guides the brighter yellow plaster. In the [paired view](bank-color.jpg),
compare the ochre between the upper windows. The right side shows the
revision under the same preview A lighting.

Frames 079–080 place the crown in 049 above the entrance facing the
monument, opposite ref 13. The entrance straddles (34.04, −85.70) on
way 77765203 v3. The wings follow the mapped bends. The balcony spacing,
15 m eaves, 23.9 m finial and roof depth are visual estimates. The four
OSM levels remain intact. The rear roof is simplified. The procedural
relief shares the existing building batch and adds no model download.

### Ref 18 · east of Hausbrandt

Way 77765200 v6 lies between numbers 10 and 6. This makes it a likely
match for [number 8](https://www.heritage-su.org.rs/en/building-trg-republike-8/).
The conservation institute describes six upper windows with six panes
each, paired central pilasters, shops and a tiled pitched roof. Frame
093 shows the join through trees. The 8.9 m eaves, 12.1 m ridge, colours
and shop divisions are estimates. The address remains absent from OSM.

### Ref 11 · Трг републике 6

Way 77765205 v3 joins refs 18 and 5. Frames 079 and 093 show a pale
upper storey behind trees. Five bays, corner blocks, 8.6 m eaves and
an 11.65 m ridge interpolate the obscured run. As on ref 18 the two
levels are a rendering assumption. The undated register entry and the
9 m import fallback stay unchanged.

### Ref 5 · west of the bank

The two gables, dark balcony and coloured sill panels just west of the
bank in 079 are assigned provisionally to way 77765202 v2. The extent
of this elevation behind the trees is uncertain. The five bays, balcony
depth, 9.15 m eaves and 12.45 m ridge are estimates. The register lacks
a date and source here too. The three low roofs cover the street wings
only. The shops share a neutral glazing pattern pending clearer views.

[Six street comparisons](republic.jpg) show the previous scene on the left
and refs 4, 18, 11 and 5 on the right. Cameras in east/south metres were
(53, −56), (22, −57), (−30, −64), (−9, −82), (7, −57) and (−9, −45).
All six positions cleared collisions in Chrome with SwiftShader. Each
view gained 1,306 triangles with no extra draw calls. The instrumented
JavaScript bundle grew by 1.81 kB compressed with gzip.

## West junction

### Ref 63

Frames 090–092 place the sage lower wall and pedimented door across
Димитрија Туцовића from the yellow arcade. The balcony faces the market
lane toward 35. The mapped corner has no chamfer, so the door occupies the
last bay on the street side. The 9.6 m parapet, 12.6 m hip and window
spacing behind the trees are estimates. The glazed terrace is omitted.
All three frontages use the December 18 outlines and leave survey counts,
source heights and collision geometry unchanged.

### Ref 65

The 4.34 m chamfer at Димитрија Туцовића 1 anchors the dark double door
and short balcony in 089–090. Arched glazing turns onto both streets.
Alternating triangular and curved window heads simplify the upper pairs
in 088–089. The 1.72 m strip between arches stays solid. The 10.4 m
cornice and 13.7 m ridge are visual estimates. The rear wing stays flat.

### Ref 64

Frames 088–089 do not resolve a change of property. Continue the cornice
and ridge of 65 across the shared 13.59 m wall at Трг републике 16.
Nine arches follow five mapped edges toward 68. Their spacing, the paler
plaster and simpler lintels are inferred. Check the division and actual
shop openings with a frontal photo from the opposite pavement.

[Before and after at eye height](west-junction.jpg) in Chrome, 640 × 360.
From top to bottom the cameras (east, south in metres) are (−94, −85),
(−76, −97), (−90, −77), (−99, −97), (−115, −64) and (−123, −54).
All six passed collision checks. The fifth pair shows the join with 65
and the continuous bands over the narrow pier. Against cba3d8d the three
frontages add 2,251 triangles in each view, no draw calls and about
1.68 kB of gzipped JavaScript in the comparison builds.

### Štrosmajerova approach

[Six eye-height pairs](drapsina.jpg) from (−148, −10), (−116, −12),
(−99, 1), (−93, 18), (−78, 20) and (−72, 30) in east/south metres.
All positions clear in Chrome, 640 × 360. The three models add 2,397
triangles and no calls over 5610669.

Frames 013–017 look across the junction of Петра Драпшина. The turn
from the long arched pink frontage to the projecting entrance fits
way/77894282 v3 (7). Across the gap, the brick corner with stacked
balconies and dark display windows fits way/77691084 v3 (12).
The pale continuation toward Матка Вуковића is a provisional match
to way/77691071 v3 (19). The bank point near the bend supports glazing,
but the western return, exact colour break and doors need another view.
The eaves at 10.5, 14.4 and 13 m respectively are visual estimates.
Roof slopes cover only the street wings. The fallback heights, survey
records and collision rings remain unchanged.

#### Even numbers 4–16

[Six pairs looking west](strosmajerova-west.jpg) from (−64, 42),
(−51, 57), (−34, 78), (−20, 98), (−14, 112) and (10, 140).
All six clear, 385 additional triangles and unchanged calls over aa42925.

Frames 013 and 017 show three arches on the narrow infill (8), then
glazing and an iron balcony (6). The pharmacy point near way/77894311
v3 and the sequence in 025–026 place the seven-axis ochre front with
a passage and balcony on 9. Confirm the division at the pharmacy.
The passage is closed relief. The 10.2 m eaves and 13.4 m ridge join
across all six party walls. Beyond 9 the sequence on 15, 23, 36 and 49
is provisional. Check the shop widths, door locations, shutters and any
steps in the roof during the next walk. See the [inventory](inventory.csv)
for snapshot identities and original height rules.

#### Odd numbers 3–9

[Six pairs looking east](strosmajerova-east.jpg) from (−34, 78),
(−20, 98), (−11, 102), (6, 126), (20, 146) and (22, 148). All clear
in Chrome, 1,214 more triangles and unchanged calls over 9587592.

Frame 024 places the wide iron balcony and central double door between
the paired school gables (3). Frames 023–024 show the start of an ochre
hipped corner with arched openings across the lane (28). The return,
balcony span and central entrance position on 28 are inferred. Continue
the 10.6 m eaves and 13.7 m ridge across 56 and 74 as a provisional
profile. Verify their doors and occupancy from the west pavement.
The street edge of number 11 (86) begins at south 164.89 m, beyond the
150 m walk limit. Leave it as background. No changes to the park toilet,
courtyard buildings or observed levels.

### Ref 2 · Štrosmajerova garden

Frame 027 shows the public toilet (way 79584687 v4) beside the south
facade of City Hall. The field observation places the room below
pavement level. Retain the observed one level and its 3.3 m import estimate.
Render only the low window strip, stone cap (estimated 0.70 m), brick
planter and low planting (up to 1.15 m). The entrance steps are obscured.
The footprint and walking boundary stay unchanged. Move the estimated tree from (−14, 62) to (−13, 57) to clear the planter.

[Street comparison](garden-toilet.png) from (−20, 66) facing (−15, 1, 61).

### Theatre return and western approaches

[Six street views before and after](approaches.jpg), left to right.
Chrome with software rendering, eye height 1.65 m. All six positions
cleared the walk check. Draw calls stayed constant and submitted triangles
rose by 762–778 per view. This comparison does not measure laptop GPU time.

| Ref | Camera east, south → target east, height, south (m) | Photo interpretation |
|---|---|---|
| 29 | (83.19, −2.22) → (124, 10, −20) and (149, 3) → (144, 9, −7) | 046, 056–057 place the shutter near the glazed return. Continue the pale panel courses across the seam with 16. Borrow the 22.43 and 18.30 m roof datums from 16. Verify the depth of the high strip and the pairs of recessed windows farther down the lane. The turret across the lane stays outside the scene. |
| 69 | (−48, −116) → (−59, 4, −126) | 091–092 show a low shop row beyond 63 with ochre piers and red tile. Verify the five openings and roof depth. |
| 78, 87 | (−99, −91) → (−115, 5, −121) | 090 shows a peach shop row beyond 63 on the right and a pink cornice beyond 65 on the left. Trees obscure the rear limits. |
| 68 | (−140, −38) → (−151, 5, −48) | 088–089 suggest continuing the two bands of 64. The boundary and arches are provisional. |
| 87 | (−118, −134) → (−129, 5, −130) | Check the pink shopfront divisions and the short step toward 95. |

All five retain the 9 m fallback in the import. Roof profiles, dimensions,
colors and bay counts are visual estimates. See the [coverage list](AUDIT.md#current-coverage--2026-12-20)
for the remaining standard models.

### Schematic street rows

[Before and after](street-rows.jpg) at eye level, left to right. The
third pair shows the shopping arcade from outside the walk boundary.
Chrome software rendering submitted 1,008 extra triangles per view
with unchanged draw calls. The owner described the rows on 2026-12-20.
Treat colors, heights, splits and uses as design approximations. The
description date is not an observation date.

- Петра Драпшина from 89 toward the centre. Use 89, 83, 77, 67, 30
  opposite the lawn, 62, 58 and 33. The color breaks on 30 and 33
  approximate multiple premises. Preserve the modeled corner geometry
  on 12 and 7 and change the plaster. Hide yard refs 59 and 66.
- Матка Вуковића 3 (52). Match the 13 m eaves of 19. Six white
  pillars stand before glazing recessed by 3 m. The upper wall is blank.
- Димитрија Туцовића. Use two levels on green 95 and sand 93.
- Трг цара Јована Ненада. Assume 71 is the low cream front opposite
  38. Match 48 to 38 and keep its arch closed. Give 79 three levels.
  Estimate five levels on 40 and carry the height through 25, 22 and
  yellow 17. The two-storey arcade on 40 opens into a small courtyard.
  Its four piers, arch and exit location are estimates. Walk from
  (8, −146) via (3.8, −139.4) and (−2.3, −133) to (−4.5, −130.5).
  Only the walk uses this shortcut. Keep imported pavement for window tests.

### Eastern and southern approaches

[Ten pairs before and after](east-south.jpg), left to right. The last
pair uses a camera outside the playable square to inspect Vuka Karadžića.
The other nine positions clear the walk test. The 14 Chrome comparison
cameras retain their draw counts and add 1,148 submitted triangles each.
These are schematic choices from the owner's December 20 description.
No floor counts or measurements were added to the survey.

- Вука Караџића 5 (51) shares the 19.8 m top of 31. Use a white base
  and burgundy upper walls. The six rows are inferred from the neighbour.
- Браће Радића. Centre the gate and balcony on 34 at the eaves height
  of 24. Continue via pink 45, white 57, beige 43 and 73 to grey 85.
  Keep the two-storey frontage of 70 at library height. The bright yellow
  single-storey shop beyond it is a backdrop outside the eastern limit.
  Leave 92, 96 and 97 as background.
- Аге Мамужића. The three long street edges of 86 give the divisions
  between two tall sand wings and a flat glass centre. Preserve both
  courtyard holes. Interpret the opposite three-storey block as 94.
  Place the full-height glass across its join with 88. Continue upper
  glazing over the light shop base on 88. The reflections use fixed
  color bands. The respective eaves of 86, 94 and 88 are estimated at
  11.8, 12.3 and 9.7 m. The lower row includes yellow 80, white 81,
  72 and 55, cream 54 with rose trim and sand 41.

### Braće Radića at Maksima Gorkog

[Four pairs before and after](radica-corner.jpg), left to right. The
first view looks south from (148, 88) inside the walk. The other three
use inspection cameras outside the boundary. Draw calls stayed constant
and each view added 232 submitted triangles.

The revised description replaces the grey two-storey treatment of 85
with a single white storey. Follow it with two pink storeys on 92 and
two yellow storeys on 96. The dark lilac single-storey corner on 97
faces both streets. Colors and heights are schematic. The import,
survey register and walk boundary remain unchanged.

### December 20 field corrections

The [follow-up walk](PHOTO_ROUTE.md#follow-up-walk--2026-12-20) supersedes
the schematic street elevations for Аге Мамужића 3, 5 and 7 (54, 72 and
81). Frames 109–111 show three mint and coral bays, two gable vents and a
closed gate. The barrier spans the gap between 54 and 72 only while both
snapshot edges match. Frames 114–115 and 119 distinguish the plain lintels
of number 5 from the three pediments of number 7. The 4.55 m wall heights
remain estimates. Frames 119–120 also guide the two banks of upper glazing
and narrow lower openings on 88. The split with 94 remains provisional.

The theatre retains its roof zones and portico dimensions. Frames 100–102
guide the stepped column bases, horizontal courses and pale upper plaster.
No survey geometry, floor counts or walk bounds changed. Six local comparisons
in `build/dec20/index.html` showed unchanged draw calls and 606–2,124 more
submitted triangles per view.

### Photographer follow-up · December 20

The [frame notes](PHOTO_ROUTE.md#follow-up-walk--2026-12-20) supersede
the initial five-level assumption for 22, 25 and 40. Use two glazed or open
levels and five residential levels with projecting balconies. Keep the
existing walk-through on 40 with a straight lintel. The seven-level treatment
across three imported outlines is a visual estimate. The photographer could
not identify the precise building divisions. Keep yellow 17 at five levels.

The yard return between 55 and 80 uses an estimated turn at (74.8, 138.2).
The wall, gate and annex block movement only when both adjacent models match.
The walk along the lane remains open. Ref 86 keeps its two courtyards and
glass wing. Its ochre treatment follows the existing outer ring around to
the principal elevation. The walk boundary and imported survey are unchanged.

Ten before and after views in `build/dec20b/comparison.html` retained their
draw counts and added 2,820 submitted triangles per view.

### Entrance gates and lane return

December 20 walk feedback confirms closed access between 28 and 41
(ways 77810174 and 77810112) and between 27 and 54 (ways 77810159 and
77810070). Frames 106–107 guide the masonry infill, brown doors and dark
gate. Heights and leaf widths are estimates. Neither opening contains a
separate imported building. Retain the adjoining wings and close the
street edges for rendering and movement.

The lane beside 86 exposes the returns of 74 and 56 (ways 77810081 and
77810095). Window spacing and roof depth are schematic. The lighter
return is a provisional identification. The December 18 snapshot, survey
observations and walking perimeter remain unchanged.

### Hotel yard lane gate

December 21 walk feedback closes the lane between 78 and 63 (ways
77685155 v3 and 77685130 v2) at the pavement, from vertex 1 of 78 to
vertex 0 of 63. The 5.3 m opening reuses the wide wooden gate with
a masonry infill. Its design is schematic and has not been checked
against photos. The yard is unchanged in the snapshot and the walking
polygon. The client gate blocks the only open entrance.
