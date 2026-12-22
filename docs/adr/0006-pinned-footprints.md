# Tie each modeled facade to a pinned footprint

Decided 2026-12-19 and moved into one shared check on 2026-12-21. Recorded
retrospectively on 2026-12-22.

A modeled facade is placed on exact edges of one mapped building. If a snapshot
refresh moves those edges, the facade would float or cut into a wall. Each
builder therefore accepts a building only while its OSM ID and the other
details it was surveyed against, such as version, height and outline, still
match. Otherwise the walk shows the plain extrusion.

## Consequences

Even a harmless OSM edit removes a facade after a refresh until someone checks
it and updates the pin. A plain building is preferred to a misplaced facade.

Sources: [Client modules](../ARCHITECTURE.md#client-modules), [`pinned-footprint.js`](../../site/src/kit/pinned-footprint.js).
