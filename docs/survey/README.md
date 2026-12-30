# Field survey materials · 2026-12-18

[Field guide](../FIELDWORK.md) · [Source and boundaries](../DATA_SOURCES.md)

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The XML and CSV data are available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The SVG is a map made from those data. Retain attribution and license information when sharing.

- [Compressed XML](subotica-2026-12-18.osm.gz) contains the study area and a surrounding buffer. It retains nodes, references, types, IDs, versions and selected tags for geometry and field checks. Contributor metadata, contacts and unrelated tags were removed. Relations outside the study area may be incomplete. A tag missing from this extract may exist in OSM.
- [SHA256SUMS](SHA256SUMS) records the SHA-256 of the gzip file.
- [Building register](buildings.csv) contains 97 data rows with editable observations. [Survey map](plan.svg) shows their reference numbers and original OSM coverage. Its colors stay fixed as observations are added. Preserve the original XML and existing field entries.
- [Scene selection rules](SELECTION.md) define visibility checks, manual review and rechecking after OSM updates. Record manual inclusion and exclusion decisions in [selection.csv](selection.csv).
- [Preliminary selection](PRELIMINARY_SELECTION.md) defines the initial street scene and lists viewpoint checks for later corrections.

## Check the retained snapshot

From the root of a fresh checkout with Docker running, use:

```sh
make check-snapshot
```

The first build may need network access to pull the digest-pinned Python 3.14.10
image. The check uses only the Python standard library. It verifies the compressed
file against [SHA256SUMS](SHA256SUMS), opens it as gzip, and parses the full
OSM 0.6 XML. Success prints the verified hash and counts of nodes, ways and
relations in the buffered extract. A failed check exits with a nonzero status.

## Import and review the buildings

From the checkout root on Linux or a shell with Docker, run the P0.2 import:

```sh
make import
```

The first build may download the pinned, hash-checked wheels for Linux amd64 or
arm64. Rebuild the image after editing the register. The import reads the
retained snapshot and joins observations by OSM type and ID.

- `build/import/scene.json` contains the [79 draft footprints](PRELIMINARY_SELECTION.md)
  and two City Hall parts. Ring coordinates are local meters relative to the
  documented UTM center, with east first and south second. The City Hall parent
  provides the footprint and its parts provide separate heights.
- `build/import/quality-report.json` contains all 97 joined records, observation
  issues, 18 provisional omissions and baseline counts. Incomplete observations
  retain their values in the report and receive a source-based or estimated
  height in the scene. The City Hall check reports area coverage and overlap
  before coordinate rounding, with a tolerance of 0.000001 m².
- `build/import/overhead.svg` shows the complete footprints, including buildings
  that cross the dashed study boundary. Open it in a browser for geometry review.

The import exits with an error on invalid geometry or a difference from the
[retained baseline](../DATA_SOURCES.md). Field review can continue independently.

## Review street surfaces

`make import` also emits the road, cycling, path, plaza and fountain surfaces
with source OSM keys. Use the overhead map and the `surfaces` section of the
quality report to review the result.

- Centerlines use full widths of 2 m for footways and pedestrian streets,
  2.5 m for cycleways, 4 m for service roads and 6 m for other motor streets
  unless an OSM width is available. Clipping and partitioning resolves
  intersections inside the square. Buildings and fountains take precedence,
  then mapped plazas, walking paths, cycleways and roads.
- The report records the source overlaps removed at buildings, plazas and
  fountains, and checks the exported layers against one another and the study
  boundary. The Liberty Square multipolygon has a shared ring boundary.
  Its derived geometry is repaired with an area check and the OSM ID is reported.
- The street frontage mask retains the original pedestrian network for
  window placement. Service drives and cycleways require explicit pedestrian
  permission to enter that mask.
- The virtual walk covers connected open ground within the square, with
  0.3 m clearance from visible buildings, fountains and the study boundary.
  Hidden yard buildings 59, 66 and 79 remain in the inventory. Walking in the
  model implies no real-world right of access.
- Estimated lawns fill garden plots between paths and the western yard.
  The school crossing remains open. See the [west street corrections](../p5/README.md#p54--west-streets) for survey overrides.
