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

## Map page

`/map` lists every place, find and sound of the walk. When you add, move or
remove one, or add another kind of thing to look for, follow
[the map page rules](docs/MAP_PAGE.md) in the same change.

## Rendering performance

Follow [the performance protocol](docs/performance/README.md) for each
meaningful rendering, texture, geometry or animation change.
Prioritize visual quality and city coverage on the Samsung phone and
Iris Xe laptop. Benchmark on those devices once, as the last check before a
release (see [Run queue](#run-queue)), archive results and link the audit.
Defer UHD 620 optimization to a later compatibility pass. Record missing
hardware coverage explicitly. Preserve browser access.

## Releases

Follow [the release rules](docs/RELEASING.md). `main` collects accepted work
for the next release and publishes nothing. A `release/X.Y` branch takes only
that release's fixes. A tag `vX.Y.Z` publishes to production, so create or push
one only when the owner says so. Review the code of a branch before asking the
owner to accept it, except for small edits. Start thread titles with the release,
`[1.2.0] <name>`, and name new branches `1.2.0/<task>`.

## Run queue

Only the dispatcher, the T3 thread titled "Прогоны", runs the Iris Xe laptop
and the Samsung phone. See [the full rules](docs/performance/RUN-QUEUE.md).

- A run is the last check before a release. Never request one after each change
  or commit.
- Request it only when the work is committed, tests pass and the owner has
  explicitly accepted it as ready to release. Until then, keep the plain title
  and ask the owner for the review.
- Only rendering, geometry, textures, lighting, animation or other per-frame
  work needs a run, and anything in doubt. Text, documentation, translations and
  tests need none.
- Iris runs every time. The phone gets a short check only for new shaders or
  effects, constant drawing, large textures or touch controls. Name that risk.
- To request, find the dispatcher with `t3_thread_list`
  (`titleContains` "Прогоны") and send it one `t3_thread_send` message with
  branch, commit, the owner's acceptance, phone risk, risky places and
  settings. Then end the turn without waiting, polling or starting device runs.
- Show the state in the thread title before its plain name, after the release
  number such as `[1.2.0]`:
  `⏳ <name>: ждёт прогона (<device>)` when accepted and queued,
  `✅ <name>: можно вливать` when accepted and measured or waived,
  `❗ <name>: просадка` after a regression. Remove your mark when you start
  changing the code again.
- A later commit that affects rendering needs a new acceptance and request.
  The owner decides on merge and release.
