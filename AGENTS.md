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
release (see [Device runs](#device-runs)), archive results and link the audit.
Defer UHD 620 optimization to a later compatibility pass. Record missing
hardware coverage explicitly. Preserve browser access.

## Releases

Follow [the release rules](docs/RELEASING.md). `main` holds the released code. Each
release has a branch, `release/X.Y`, and takes work through pull requests.

- A release branch is cut from `main` only when the previous release is live. Until then,
  threads for the next release discuss and plan, and change no code.
- Start thread titles with the release, `[1.2.0] <name>`, and cut `1.2.0/<task>` from the
  release branch.
- When the work is done and tested, push the task branch and open a pull request into the
  release branch. This needs no permission. Review the code and post the result there.
- Merge it only after the owner says so in your thread. The owner does not answer on GitHub.
- Never push to `main`, merge into it or tag: a tag `vX.Y.Z` publishes to production. The
  orchestrator, the thread titled "Оркестратор", does this on the owner's word.
- Leave `make posters`, the version date in the changelog and the device run to the
  release manager.

## Team

Roles, clean contexts and state files: [the team rules](docs/agents/TEAM.md). The
orchestrator and the release manager read their state file first and update it before they
end a turn. Write to the release manager only when the task is done, blocked or needs a
decision.

## Device runs

Only a runner, a thread launched for one run plan, touches the Iris Xe laptop
and the Samsung phone. See [the full rules](docs/performance/RUN-QUEUE.md).

- A run is the last check before a release, on the pull request from the release branch
  into `main`. The release manager requests it. Do not request one for a task.
- In a task pull request, name the device risk, or write "none". Rendering,
  geometry, textures, lighting, animation and other per-frame work needs Iris. The phone
  is for new shaders or effects, constant drawing, large textures or touch controls.
- A work thread may suggest an early run. When the owner asks for one, pass it to the release
  manager and end the turn without waiting, polling or starting device runs.
- The release manager shows the state in its title, after the release number:
  `⏳ <name>: ждёт прогона (<device>)`, `✅ <name>: можно вливать` or
  `❗ <name>: просадка`. It removes the mark when the code changes again.
