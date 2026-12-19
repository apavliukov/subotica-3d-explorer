# From survey map to browser scene

[Map](survey/plan.svg) · [Building register](survey/buildings.csv) · [OSM extract](survey/subotica-2026-12-18.osm.gz) · [Codex workflow](WORKFLOW.md)

Use the [P1 photo brief](VISUAL_SURVEY.md) for facade and material references.

## Read the map

North is up. The scale bar represents 50 m. Road widths are illustrative. Reference numbers follow increasing distance from the City Hall footprint. Match them to the CSV column `ref`. Street numbers are in `number`.

![Building survey map](survey/plan.svg)

The original inventory covers every mapped building intersecting the square. None of the 97 parent objects has a height in meters. Nine have floor counts (green). Of the remaining 88, City Hall (blue) has two separately described parts. The other 87 (sand) lack OSM floor counts. Colors describe the original source even after a survey.

The inventory includes structures inside courtyards. Preserve reference numbers and observations for the full inventory. Use the [scene selection rules](survey/SELECTION.md) to decide which buildings to display and prioritize for field checks. Record manual scene decisions in [selection.csv](survey/selection.csv).

## Record observations

1. Open the SVG in a browser and the CSV in an editor or LibreOffice Calc. Select UTF-8, comma delimiters and text columns to preserve dates and addresses. Keep the header and CSV format. Back up existing edits before a bulk change.
2. Pick 5–10 visible facades near the square with status `todo`. Compare the outline, surrounding streets and object URL. Leave ambiguous addresses unresolved. Stay on public routes.
3. Count above-ground floors including ground-floor shops. A ground floor plus two upper floors counts as three. Exclude basement and roof levels following [OSM guidance](https://wiki.openstreetmap.org/wiki/Building%3Alevels). If different wings have different heights, record that in the notes and leave the count open.
4. Edit only the five fields shown below. Use English for new notes and keep imported names and addresses unchanged. Use a positive integer for a known count. Leave unknown values blank.
5. Leave `osm` and `parts` rows as supplied unless evidence conflicts. Set conflicts to `review` and describe the discrepancy. Preserve `osm_levels`. Keep City Hall at reference 1 as `parts`. Never average tower and main block heights. Changes stay local.

Illustrative entries only:

| status | observed_levels | observed_on | source | notes |
|---|---:|---|---|---|
| observed | 3 | 2026-12-18 | personal_observation | Shop below two residential floors |
| review | | 2026-12-18 | personal_observation | Extra floor on the right, boundary unclear |

Use personal observations, your own photos or sources with clear reuse rights. Avoid systematically transcribing Google Maps or Street View into the published dataset. [Google's terms](https://www.google.com/intl/en-US_AI/help/terms_maps/) restrict copying and some mapping uses. This is a conservative sourcing choice without a case-specific legal assessment.

## Build process

Run the [building import](survey/README.md#import-and-review-the-buildings) to check
the retained inventory, review observations and prepare the first building scene.

1. Decompress the XML. A node holds coordinates, a way lists node IDs and a relation groups members such as outer walls and courtyards. Tags describe properties. One extract covers the area.
2. Python acts like an Artisan import command. Index points by ID, assemble geometry, project degrees to meters with pyproj and validate polygons with Shapely. See [source methodology](DATA_SOURCES.md).
3. Join the CSV by `osm_type` and `osm_id`, like a composite SQL key. Check versions, duplicates, missing IDs, sources and dates. Preserve field records across refreshes and review changed geometry. Never regenerate the editable register over existing work.
4. Prefer a verified height in meters. Otherwise use an agreed floor count from OSM or a documented observation. Flag incomplete evidence and conflicts. Keep the original OSM value pending review. Use 9 m temporarily if no reliable value exists. Process City Hall parts separately.
5. A proposed JSON fragment for three observed floors illustrates the difference between evidence and an estimate.

```json
{
  "levels": {"value": 3, "origin": "observed"},
  "height_m": {"value": 9.9, "origin": "estimated", "rule": "levels × 3.3"}
}
```

The observation supports the floor count. An unusually tall ground floor could change the actual height. The complete record also carries the object key, geometry and evidence references.

6. Apply the scene selection rules and write the review report. Three.js reads the selected buildings from scene.json, builds walls around the outline and holes, then places the camera. Rebuild after CSV edits. Keep generated JSON disposable.

## Linux tools

- **Survey:** a browser and CSV editor suffice. Docker CLI, Node.js and uv were found locally. Docker Engine and GPU drivers remain untested.
- **Development:** Git, Docker Engine and a WebGL 2 browser. Pin Python, pyproj, Shapely, Node.js, Vite and Three.js in the build to avoid global package installs.
- **Optional modeling:** [Blender supports Linux](https://www.blender.org/download/requirements/). It was absent from PATH during discovery. Check GPU requirements and [download Blender](https://www.blender.org/download/) if manual roof or spire modeling becomes useful. Export to GLB. Three.js handles ordinary buildings. QGIS and a database can wait.
