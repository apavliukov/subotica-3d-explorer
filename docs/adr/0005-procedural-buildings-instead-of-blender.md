# Generate buildings in code instead of shipping Blender models

Decided 2026-12-19 for City Hall and confirmed on 2026-12-20 by the Korzo
pilot. Recorded retrospectively on 2026-12-22.

The original brief suggested Blender for detailed assets. We rebuilt the roof
caps at Трг слободе 2 in Blender and compared them with the procedural version
from the same street cameras. The difference barely registered at street
scale, while the GLB added a request, two draw calls and loader code. We generate
building geometry in code.

The library atlantes and eagle are also generated in code, but carving them
takes seconds and simplifying them requires WebAssembly. We bake these meshes
ahead of time and ship the compact mesh data. After editing the
[sculpture scripts](../../site/scripts/sculpture/), run `pnpm bake-sculptures`
in `site/` and commit the updated `library-sculptures.data.js`.

## Consequences

Buildings can be reviewed as code, tested and batched with their neighbours.
Ornament that rules cannot describe is harder to make this way, so the pilot
scripts and the export skill are kept. Reopen this decision for such a detail,
with the same paired comparison.

Sources: [Korzo corner roof](../p3/FRONTAGES.md#korzo-corner-roof), [City Hall model](../CITY_HALL_MODEL.md), [README](../../README.md#how-it-is-built).
