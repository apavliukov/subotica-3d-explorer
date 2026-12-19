# P3.3a — Building audit and remaining effort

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
| E | Штросмајерова west · 8, 6, 9, 15, 23, 36, 49 | Test the seven blank fronts from the opposite pavement and compare both ends. |
| F | Park and opposite side of Штросмајерова · 2, 3, 28, 41, 56, 74, 80, 86 | Check the school and toilet separately, then the south end around 74. |
| G | Матка Вуковића and Петра Драпшина · 19, 52, 12, 7, 30, 33, 67, 58, 77, 62, 83, 89 | Resolve the western approach first. Compare the two sides at 7 and 12 before continuing south. |
| H | Аге Мамужића · 54, 43, 55, 72, 81, 88, 94 | Check the blank run from 54 through 88 against 55. |
| I | Браће Радића and library return · 34, 45, 57, 70, 73, 85, 92, 96, 97 | Check 70 from the library side. Review the narrow end views from the boundary. |
| J | Димитрија Туцовића · 78, 87, 93, 95, 79 | Compare both sides near 78 and 87. Check the gap toward 79. |
| K | Трг цара Јована Ненада · 17, 22, 25, 40, 48, 38, 71 | Verify 38 and compare the upper rows toward 22. |
| L | Southwest edge · 59, 66 | Recheck only if a closer public view resolves the elevations. |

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
`action=exclude` to see the keys and reasons. Refs 5, 10, 11, 18 and 38
have two levels recorded without date or source. Preserve these entries
and verify them before using them. Ref 10 remains excluded.

Map data and derived views © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright),
[ODbL](https://opendatacommons.org/licenses/odbl/1-0/).
