# Prepare the scene at build time and serve a static walk

Decided 2026-12-18. Recorded retrospectively on 2026-12-22.

The study square changes only when the snapshot, the survey or the rules
change. Python therefore does the geometry once, at build time, and the browser
receives a finished `scene.json`. The walk needs no database, API keys, live
map requests or AI model calls. AI helps during development only; coordinates,
heights and surfaces come from deterministic rules.

## Considered options

- **Model calls that describe facades from photos.** Left as an optional pilot
  with a spending cap. The output would still need review and modeling.

## Consequences

`scene.json` is the contract between Python and the client. A data correction
needs a rebuild and a release. The only server code is a small Worker for
client error reports, and the walk runs without it.

Sources: [Architecture](../ARCHITECTURE.md), [technical research](../TECHNICAL_RESEARCH.md#ai-and-deterministic-work), [cost estimate](../COST_ESTIMATE.md).
