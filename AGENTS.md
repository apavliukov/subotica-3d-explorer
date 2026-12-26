## Agent skills

### Issue tracker

Use GitHub Issues in `apavliukov/subotica-3d-explorer`. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the five default triage labels. See `docs/agents/triage-labels.md`.

### Domain docs

Use a single context with `GLOSSARY.md` and `docs/adr/`. See `docs/agents/domain.md`.

## Language

Use English for all repository content, including code, comments, identifiers,
documentation, skills, examples, diagram labels, and new survey notes. Write
issues, pull request descriptions, and commit messages in English. Preserve
source data verbatim, including local names and addresses. Chat may use any
language the user prefers.

## Building surveys

Use the project skill `osm-building-survey` for OSM building imports,
geometry checks, and field observations. Keep local survey rules and snapshot
expectations in `docs/DATA_SOURCES.md`, `docs/FIELDWORK.md`, and
`docs/ARCHITECTURE.md`. Preserve existing observations when updating the map.

## Rendering performance

Follow [the performance protocol](docs/performance/README.md) for each
meaningful rendering, texture, geometry or animation change. Benchmark on
Intel UHD 620, archive the results and link the audit. Record missing
hardware coverage explicitly. Preserve browser access.
