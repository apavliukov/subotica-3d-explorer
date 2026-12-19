# Building selection for the walking scene

The [building register](buildings.csv) retains all 97 buildings from the original inventory, including courtyard structures. Preserve all reference numbers and observations. Scene selection applies equally to surveyed and unsurveyed buildings. Join the register and [manual decisions](selection.csv) by `osm_type` and `osm_id`. Use `ref` when referring to a building on the survey map or in a review report.

These rules define the planned build and review workflow. The current selection file has a header and is ready for manual decisions.

## Initial street scene

Build the first draft around the buildings that form the street frontage and frame public squares on the walking route. Keep walking on public streets and open squares. Leave courtyard interiors and buildings screened behind the frontage out of the draft. A courtyard building can be added if a later observation from the public route shows that it matters to the view. A possible glimpse of a roof alone does not require a field check before building the draft.

Use the [preliminary selection](PRELIMINARY_SELECTION.md) as the initial scene list. The geometric visibility checks below help identify candidates and investigate corrections. Their open questions can wait until a view on the route warrants a closer look. Keep the full inventory and existing courtyard observations in the building register. Record confirmed changes to scene membership separately by OSM key and rebuild the scene data.

## Automatic selection

Approve the streets, plazas and public passages players can use in the MVP before computing views. Use OSM for their geometry and confirm access before adding courtyard paths or service drives. Sample neighboring viewpoints roughly 2 m apart along routes and across walkable plaza surfaces. Evaluate views at the planned camera eye height of 1.65 m.

- Include a building automatically if the same continuous facade section has at least 2° of visible horizontal angular width from two neighboring viewpoints, with clear sightlines between building footprints. Measure one uninterrupted section at a time. Use 2° and 2 m as starting values to calibrate against local views.
- Exclude a building automatically only when the available height and geometry evidence establishes that it is hidden along the whole approved route, with passage and access questions resolved. Check whether a roof, upper floor or tower can be seen over the foreground buildings. The 9 m fallback is for rendering.
- Use street addresses, footprint area and distance to the street to prioritize candidates for review. Apply the same visibility criteria to courtyard buildings.

## Manual review

If an open facade already passes the automatic inclusion test, include the building. Otherwise, review cases where the decision depends on an arch, gate or narrow gap, a roof or upper story above the foreground, or a viewpoint with unconfirmed access. Review cases where only one viewpoint passes the threshold or a small shift in the viewpoint or footprint changes the result.

When a view warrants closer review, report it as `needs_review` with the building's `ref`, OSM key, suggested viewpoint when available and the specific question to check. For the initial draft, inherit the current inclusion or omission while the review is pending. Store the resulting decision in the selection file.

## Manual decision fields

Use one row per OSM key. All fields are required except the viewpoint pair. A current manual decision takes precedence over automatic selection. For a key without a manual decision, use the automatic result or open a review.

| Field | Meaning |
|---|---|
| `osm_type`, `osm_id` | OSM element type and ID of the building |
| `osm_version` | Version of the building in the reviewed snapshot |
| `snapshot_sha256` | SHA-256 of the retained compressed OSM snapshot used for review |
| `route_revision` | Identifier for the retained approved route geometry and walkable surfaces used for review |
| `decision` | `include` or `exclude` |
| `decided_on` | Date of the decision in `YYYY-MM-DD` format |
| `source` | Evidence source, such as `personal_observation` |
| `reason` | Short explanation in English, such as “Roof visible from the square” |
| `view_lon`, `view_lat` | Optional viewpoint in WGS84 decimal degrees. Supply both or leave both blank |

## Rechecking after an update

Compare the retained decision snapshot and approved route revision with the inputs to the new build. Keep the decision applicable when the comparison resolves all potential effects on visibility.

1. Compare the target's assembled footprint, height, floor count, roof data and building parts. Review changes to those inputs. An address or name edit or the same polygon with a different vertex order needs no review.
2. Compare added, removed and changed buildings, walls, fences and passages, including known height changes. Check whether their old or new geometry intersects the area between the relevant viewpoints and the target footprint. For `exclude`, use the full approved route. For `include`, use the recorded viewpoint if it still suffices to establish visibility, or use the full route otherwise.
3. Compare approved routes and walkable surfaces. For `include`, check whether the supporting viewpoint remains accessible. For `exclude`, check added or moved viewpoints and expanded walkable surfaces for newly opened views. Removing a route segment alone cannot create a new view.
4. Report `needs_review` if a baseline input is missing or the comparison cannot rule out an effect on visibility. Include the prior decision, the changed feature or route segment and where to recheck when known. Keep the existing CSV row. After review, update the date and baseline references even if the decision stays the same.
5. If a building disappears, splits, merges or changes key, retain the old row and report it for review. Require manual confirmation before recording a decision for a replacement key. Position and address can help identify candidates.
