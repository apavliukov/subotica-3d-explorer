# Record the origin of every height and keep estimates out of observations

Decided 2026-12-18. Recorded retrospectively on 2026-12-22.

None of the 97 parent buildings has a height in OSM and only nine have a floor
count, so most heights in the walk are estimates that look as convincing as
facts. Each height carries its origin and rule. A valid OSM height comes first,
then 3.3 m per floor with observed counts preferred over OSM levels, then a 9 m
fallback. The building register accepts observations only.

## Consequences

A height judged by eye from photos for a modeled facade stays with that model
and its notes. It is not written back to the register, so the rendered height
can differ from the one in `scene.json`. That difference is deliberate.

Sources: [Architecture](../ARCHITECTURE.md#data-preparation), [field guide](../FIELDWORK.md), [Golden Lamb notes](../p3/FRONTAGES.md#golden-lamb-hotel--ref-61).
