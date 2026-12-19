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
| 13 | way/77810122 v8 | 13.2 | Трг слободе 2. Follow the rounded turn from the square into Корзо in 081. The two small caps, central crest, pitched roof and dormers in 072 are missing. Compare the cornice with 37 in 070 before retaining the full 3.3 m step between flat tops. |
| 4 | way/77765203 v3 | 13.2 | Hungarian General Credit Bank palace. The yellow corner across the opening west of 13 in 049 appears to carry a high roof and finial. The curved plan fits, but the monument hides the base. Obtain a reverse view from 13 tying the crown to the curve and the low row toward the Blue Fountain. |

### 2. Roofs and facade divisions

| Ref | OSM object | Top | Evidence and next check |
|---|---|---:|---|
| 35 | way/77765210 v3 | 6.6 | Likely pink corner on the right in 092–093, opposite 63. The clipped corner, steep cap and long tiled slope change the west end of the row. Follow the eaves toward 18 in a clear view above the stalls. |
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
with a 17 m ridge. The bay projects 1.85 m starting at 4.6 m and peaks
at 18.5 m. These are visual estimates. The rear roof remains flat.
The arches are simplified. Balcony, finial, ornament and shopfronts
remain open for a later pass.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
