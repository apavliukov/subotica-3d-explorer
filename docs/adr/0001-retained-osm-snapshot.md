# Build from a retained OSM snapshot

Decided 2026-12-18. Recorded retrospectively on 2026-12-22.

OpenStreetMap changes over time, and a hash of a live response can verify a
copy but not recover it. We keep a filtered, checksummed extract dated
2026-12-18 in the repository and build only from it, so every build has the
same input and field observations stay attached to the geometry they describe.

## Considered options

- **Request OSM during the build or in the browser.** Always current, but
  builds would not be reproducible, and the OSM editing API used for discovery
  is reserved for map editing.
- **Download a regional extract on each build.** Suitable for a refresh, but
  much larger than the study square needs.

## Consequences

Later OSM edits do not reach the walk by themselves. A refresh is a separate
task that compares versions and geometry before observations are carried over.
A difference from the recorded baseline stops the import. The extract stays
under ODbL, apart from the MIT-licensed code.

Sources: [Data sources](../DATA_SOURCES.md), [survey materials](../survey/README.md).
