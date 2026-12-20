# P3.3a — Building audit and remaining effort

## Current coverage · 2026-12-20

After the [corner update](FRONTAGES.md#braće-radića-at-maksima-gorkog),
the renderer selects custom geometry for all 75 visible parents. This
includes schematic treatments with unverified heights and colors. The
import retains 78 selected parents, including hidden yard refs 59, 66 and [79](../p5/README.md#p54--west-streets).

## Before the corner update

The [eastern and southern pass](FRONTAGES.md#eastern-and-southern-approaches)
adds 17 schematic models. Of 78 selected parents, 73 have custom geometry,
92 has generic windows and 96 and 97 have no window relief. These last
three refs remain background beyond the requested street run. The two
hidden yard buildings remain in the import. The yellow shop beyond 70
is scenery outside the boundary and adds no survey parent.

## First schematic pass

The [schematic street pass](FRONTAGES.md#schematic-street-rows) leaves
56 custom, 16 generic (34, 41, 43, 45, 54, 55, 57, 70, 72, 73, 80, 81,
85, 86, 88, 92) and four blank (51, 94, 96, 97) buildings visible.
The renderer and minimap omit 59 and 66. The import retains all 78
selected parents. The [photo route](PHOTO_ROUTE.md) remains available
for verification. Stops 5–7 cover that group.

## Before the schematic pass

The [previous photo pass](FRONTAGES.md#theatre-return-and-western-approaches)
moves five of the 46 standard models to custom geometry. The screen now
uses the renderer's facade selectors and part replacements. Across 5,659
clear grid positions the 78 selected parents break down as follows.

| Treatment | Count | Survey refs |
|---|---:|---|
| Custom | 37 | Includes City Hall once and the two theatre footprints separately |
| Generic windows | 33 | 17, 22, 25, 30, 33, 34, 38, 40, 41, 43, 45, 48, 54, 55, 57, 58, 62, 67, 70, 71, 72, 73, 77, 80, 81, 83, 85, 86, 88, 89, 92, 93, 95 |
| No windows | 8 | 51, 52, 59, 66, 79, 94, 96, 97 |

The 19 excluded parents remain outside the scene. The eight blank models
are distant or hidden in the grid review. Check 30 and 33 first on the
next walk down Петра Драпшина, looking back toward 12 and 7 for orientation.
The December 19 sheets give no secure elevation for either continuation.
The inventory columns and estimates below describe the earlier baseline.

## Original audit

**First building candidate after the [completion check](../WORKFLOW.md#new-session) is ref 37 on Корзо.** The red turret and the corner
caps break the skyline above two adjoining facades. The green arcade
anchors their eastern end. The [frontage review](FRONTAGES.md) locates
the roof breaks in frames 060–072 and 081. Budget **11–23 hours** for
the full batch (37, 13 and 61) including comparison and tests. A first
silhouette pass can stop after 37. Follow the [current priorities](../P2_P3_PLAN.md#p33--remaining-buildings-and-verification) before expanding the batch.

[Filter the 97-row inventory](inventory.csv) by batch or action.
Use the [numbered plan](../survey/plan.svg) for street locations.
The estimate covers P3.3b and P3.3c from the walk at `20abcd7`.

## What the walk shows

- **3 custom buildings.** Keep [City Hall](../CITY_HALL_MODEL.md) and
  its two parts. The 9 m imports for the [theatre](THEATRE.md) and
  [library](LIBRARY.md) trigger custom geometry. The theatre has 9 m
  historic eaves and 18.30 and 22.43 m modern roofs. The library uses
  13 m walls and a 16 m front ridge. Keep the documented measurement gaps.
- **75 flat extrusions.** 65 use the 9 m fallback, nine use OSM levels
  and one uses an observed level (ref 2). The last ten also use estimated
  heights at 3.3 m per level. All 75 need roof evidence before changing
  the flat tops. Generic windows appear on at least one edge of 44.
  Coverage can be partial even on a building with windows.
- **31 without generated windows.** The renderer tests a point 1 m
  outside each bay against walkable space. A sidewalk gap can reject
  an entire frontage that is plainly visible from across the street.
  Refs 6, 8, 9, 15, 23, 36 and 49 form a particularly clear run.
  Check the street edges together before adding bays. Keep shared walls
  and private returns out of any change to the heuristic.

![Thirty eye-level checks labelled by register reference](blank-walls.jpg)

The 30 Chrome SwiftShader views show the current model. Each number
identifies the target at the centre of the view. Seven distant or narrow
views (52, 59, 66, 79, 94, 96, 97) need another angle before detailing.
Ref 51 had no direct hit. Keep all eight in the scene. Of the other 23,
19 go to the openings pass, 65 to the yellow corner review and 2, 19, 64
to verification. In particular, confirm the public toilet entrance at 2
before applying residential windows.

## Street batches

Batch names describe walking routes. The CSV retains original addresses
and leaves missing ones blank. Split long runs at junctions when editing.
The order within a run is height and footprint, roof, openings, then finish.

| Batch | Route and refs | First comparison |
|---|---|---|
| A | Корзо · 37, 13, 61 | Align the adjoining eaves from 070 and 081, then check the square silhouette in 049. |
| B | Трг републике · 4, 5, 11, 18, 35 | Tie the crown in 049 and hip in 093 to the low row from across the fountain. |
| C | West fountain junction · 65, 63, 64, 68, 69 | Match 088–092 across the junction. Check the shop arches and corner boundaries. |
| D | Square sightlines · 24, 27, 29, 31, 51 | Check the park pair in 045 and 073, the theatre join in 047 and northern setbacks separately. Keep the off-site spire outside the scene. |
| E | Штросмајерова west · 8, 6, 9, 15, 23, 36, 49 | See the [paired views](#batch-e-window-check) from the opposite pavement and both ends. |
| F | Park and opposite side of Штросмајерова · 2, 3, 28, 41, 56, 74, 80, 86 | Check the school and toilet separately, then the south end around 74. |
| G | Матка Вуковића and Петра Драпшина · 19, 52, 12, 7, 30, 33, 67, 58, 77, 62, 83, 89 | Resolve the western approach first. Compare the two sides at 7 and 12 before continuing south. |
| H | Аге Мамужића · 54, 43, 55, 72, 81, 88, 94 | See the [paired views](#batch-h-window-check) and the boundary at 88 and 94. |
| I | Браће Радића and library return · 34, 45, 57, 70, 73, 85, 92, 96, 97 | See the [library return and boundary views](#batch-i-window-check). |
| J | Димитрија Туцовића · 78, 87, 93, 95, 79 | See [both sides and the gap toward 79](#batch-j-window-check). |
| K | Трг цара Јована Ненада · 17, 22, 25, 40, 48, 38, 71 | See [upper rows and the confirmed count at 38](#batch-k-window-check). |
| L | Southwest edge · 59, 66 | Recheck only if a closer public view resolves the elevations. |

## Batch E window check

The [before and after sheet](batch-e.jpg) follows Штросмајерова from
number 4 to 16. The seven middle pairs use the original inventory cameras.
The first and last pairs look along the street from (−64, 42) at 66° and
(10, 140) at 248°. All nine positions passed the walk and furniture checks
in Chrome with SwiftShader at 640 × 360. The inventory above retains the
P3.3a baseline.

| Street number | Ref | OSM way | Street segments | Bays with windows |
| --- | --- | --- | ---: | ---: |
| 4 | 8 | 77894266 v3 | 1 | 2 |
| 6 | 6 | 77894252 v3 | 3 | 9 |
| 8 | 9 | 77894311 v3 | 3 | 10 |
| 10 | 15 | 77894291 v4 | 2 | 4 |
| 12 | 23 | 77894340 v4 | 1 | 4 |
| 14 | 36 | 77894366 v4 | 2 | 4 |
| 16 | 49 | 77894386 v3 | 1 | 5 |

The original 1 m probes fell short of the mapped pavement. Probes 3 m
outward reached it at 38 of 39 bay centres. The southernmost probe at
number 16 falls beyond the study boundary. The renderer checks the way
ID, version and directed endpoints before using 3 m. Party walls, private
returns and all other buildings retain the standard 1 m check.

Three generic rows on the existing 9 m fallback walls add 114 windows
and 912 triangles to the merged context mesh. Draw calls stayed unchanged
in all nine pairs. The repeat screen sampled 5,662 positions and reduced
the number of parents without generated windows from 31 to 24. Heights,
storey counts, window spacing and roof profiles still need field evidence.
No survey observation or collision boundary changed.

## Batch H window check

The [before and after views](batch-h.jpg) follow Аге Мамужића. The seven
inventory views sit between two views along the street from (53, 101) at
48° and (82, 148) at 231°. All nine cameras cleared the walk and furniture
checks in Chrome with SwiftShader at 640 × 360.

Start with pairs 5–7, counting from the top. Pairs 3 and 4 show
little visible change at this scale.

| Street number | Ref | OSM way | Bays reaching pavement at 2 m |
| --- | --- | --- | ---: |
| 3 | 54 | 77810070 v3 | 2 of 2 |
| 5 | 72 | 77810092 v4 | 5 of 5 |
| 7 | 81 | 77810146 v3 | 3 of 3 |
| 9 | 88 | 77810090 v3 | 2 of 5 |

Only the four directed street edges use 2 m. The 1 m probes missed the
pavement and 3 m skipped parts of it. The side wall in the ref 54 view
stays blank. The last three probes at number 9 and the frontage of number
11 (ref 94, way 77810078 v3) fall beyond the southern walk boundary.
Refs 43 and 55 retain their existing windows.

The four 9 m fallback walls gained 36 generic windows in three rows.
Heights, rows, spacing and roof profiles remain estimates. Survey data and
collisions are unchanged. Each pair added 288 triangles with no extra draw
calls. The 5,662-position screen now counts 20 parents without windows,
down from 24 after E. The CSV retains the original baseline.

## Batch I window check

The [paired views](batch-i.jpg) cover all nine inventory cameras on Браће
Радића plus views from (136, 42) at 68° and (148, 88) at 248°. All eleven
positions cleared the walk and furniture checks in Chrome with SwiftShader.

Start with pairs 5–7, counting from the top. Pairs 4 and 8 show
little visible change at this scale.

| Front | Ref | OSM way | Probe | Bays before → after |
| --- | --- | --- | ---: | ---: |
| Браће Радића 2 | 34 | 77810171 v5 | 1.5 m | 1 → 2 |
| Beside the library | 70 | 79469504 v1 | 2 m | 0 → 7 |
| Браће Радића 8 | 73 | 77810190 v5 | 1.5 m | 2 → 6 |
| Браће Радића 10 | 85 | 1029437605 v3 | 1.5 m | 3 → 4 |

At ref 85 a 2 m probe misses the southernmost existing bay. The shorter
1.5 m offset preserves all four. Across the street ref 70 needs 2 m to
reach pavement along its full frontage. The library model stays unchanged.
Refs 45 and 57 already have complete rows. Ref 92 retains one bay near
the eastern boundary. Refs 96 and 97 remain beyond the walkable edge.

The 13 new bays add 39 generic windows and 312 triangles with no extra
draw calls in any pair. The 5,662-position screen now counts 19 parents
without windows. The three rows on 9 m walls remain estimates pending
elevation evidence. Roofs, survey data and collisions are unchanged.

## Batch J window check

The [paired views](batch-j.jpg) cover the five inventory cameras and two
views along Димитрија Туцовића from (−126, −148) at 61° and (−98, −108)
at 235°. All seven positions cleared walk and furniture checks in Chrome
with SwiftShader.

Start with pairs 4 and 5, counting from the top. Pair 6 shows
little visible change at this scale.

| Street number | Ref | OSM way | Bays reaching pavement at 2.75 m |
| --- | --- | --- | ---: |
| 2 | 78 | 77685155 v3 | 10 of 10 |
| 3 | 87 | 77685066 v4 | 7 of 7 |
| 4 | 93 | 77685227 v5 | 1 of 7 |
| 5 | 95 | 77685192 v2 | 2 of 5 |

At 2.5 m one bay on number 3 misses the pavement. At 3 m number 4
loses its only bay. The 2.75 m probe works on both sides. The short
step between the six-bay and single-bay walls of number 3 stays blank.
The northern boundary limits numbers 4 and 5. The gap toward ref 79
(way 1015962587 v1) gives a distant view without adjacent mapped pavement,
so its walls remain unchanged.

Three estimated rows on the existing 9 m walls add 60 generic windows
and 480 triangles with no extra draw calls in any pair. The 5,662-position
screen counts 15 parents without windows, down from 19 after I. Heights,
roof profiles and bay spacing still need field evidence. Survey data and
collisions are unchanged.

## Batch K window check

The [paired views](batch-k.jpg) cover seven inventory cameras on Трг цара
Јована Ненада and two views along the square from (−46, −136) at 318°
and (8, −148) at 177°. All nine positions cleared the walk and furniture
checks in Chrome with SwiftShader.

Start with pairs 5 and 7, counting from the top. Pairs 1–4 and 6 show
little visible change at this scale.

| Ref | OSM way | Bays before → after | Change |
| --- | --- | --- | --- |
| 38 | 77765208 v6 | 6 → 6 | Two rows instead of three across all six bays. |
| 40 | 77765211 v4 | 2 → 3 | One window per row on the 2.65 m wall beside the recess. |
| 48 | 77765206 v4 | 5 → 7 | One bay on the 2.33 m wall next to 38 and one with a 0.5 m pavement probe at the northern edge. |
| 71 | 77685235 v4 | 7 → 8 | A 3.5 m probe reaches pavement for one more bay near the boundary. |

The 3 m minimum still applies on other walls. The ref 48 camera misses
both additions. Check the ref 38 and east views for those windows.
Refs 17, 22 and 25 retain their original rows. Four additional bays add 12 windows and the row change at ref 38
removes six. The net increase is 48 triangles with no extra draw calls.
The 5,662-position screen still counts 15 blank parents.

**Ref 38 has two confirmed levels.** The observer confirmed the ground
floor and one upper floor at Трг цара Јована Ненада 9 but could not recall
the observation date. The [register](../survey/buildings.csv) preserves
the count and leaves the date blank. The importer still flags the missing
date and retains the estimated 9 m height. Only the window layout uses
the confirmed count for way 77765208 v6 while that fallback applies.
Roofs and collisions are unchanged.

## Effort model

Planning ranges in active person-hours for one developer using the existing
procedural models and local photos. Each selected parent has one primary
action. Higher-detail work includes the simpler checks on that building.

| CSV action | Count | Hours each | Total hours | Scope |
|---|---:|---:|---:|---|
| retain | 3 | 0 | 0 | Covered by regression checks |
| skyline | 3 | 4–8 | 12–24 | Individual roof volumes, silhouette and main bays |
| frontage | 5 | 2–5 | 10–25 | Roof break, opening pattern and trim where supported |
| openings | 19 | 0.5–1.5 | 9.5–28.5 | Reuse bay geometry on verified street edges |
| verify | 10 | 0.5–1 | 5–10 | Match evidence and record unresolved dimensions |
| context | 30 | 0.25–0.5 | 7.5–15 | Review generic openings and retain unsupported estimates |
| defer | 8 | 0.25–0.5 | 2–4 | Second sightline or documented hold |
| **Building work** | **78** | | **46–106.5** | |

Allow 1–2 hours per active batch A–K for paired views, site tests,
production build and route checks, plus 4–8 hours for both browser runs,
budget comparison and the P3.3c report. L is covered by the deferred checks.
**Total 61–137 hours**, rounded up at the high end, or about **8–18
eight-hour days**. A alone uses two skyline models, one frontage and one
batch check. Revisit the rates after A and the first shared-window change
in E. The range assumes reusable openings and one review cycle per batch.
It excludes new field trips, waiting for measurements, bespoke models
for buildings still awaiting evidence and reconstruction beyond the boundary.
A verified gap can stay open at phase review.

## Reproduction and limits

Run from the repository root with the site dependencies installed.

```sh
make import
node site/scripts/audit-frontages.mjs > build/import/frontage-views.json
```

The [screening script](../../site/scripts/audit-frontages.mjs) uses the
walk's window generator and collision checks. It samples 5,662 unobstructed
grid positions at 2 m spacing from −148 to +148 on each axis. At each
position 360 horizontal rays hit the nearest selected exterior edge.
For each parent the winning continuous run maximizes its ray count times
min(1, centre distance / 14 m), favouring a view that fits more of the
wall. The CSV gives the unweighted count in degrees, local east and south
in metres, bearing clockwise from east and centre distance. For the
contact sheet use eye height 1.65 m, 72° vertical FOV and a target 1 m
ahead and 0.18 m higher. The plan test omits vegetation, furniture
occlusion, vertical relief and route connectivity. It cannot establish
absence of an upper storey or authorize a selection change.

The [2026-12-18 snapshot](../survey/README.md) reimport produced the same
scene bytes. Of 97 intersecting parents, 59 lie inside and 38 meet or cross
the boundary. All register keys, versions and observation fields matched
the import. The [draft exclusions](../survey/PRELIMINARY_SELECTION.md)
remain 18 screened candidates and courtyard ref 50. Filter for
`action=exclude` to see the keys and reasons. Refs 5, 10, 11 and 18
have two levels recorded without date or source. Preserve these entries
and verify them before using them. Ref 10 remains excluded.

Map data and derived views © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright),
[ODbL](https://opendatacommons.org/licenses/odbl/1-0/).
