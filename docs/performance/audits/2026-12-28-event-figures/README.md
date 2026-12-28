# Event figures

[Local Chrome portrait sheet](actors.png). The 15 people are shown separately under neutral lighting, including the existing street musician. The raised umbrella and the child retain their scene scales. Five updated finds photographs show the groups in the square.

Across all eight finds, counting each mesh once, the geometry goes from 36,008 to 37,544 triangles against 728049f. The 45 meshes are unchanged in count. Hair and hems are merged into existing geometry, with no new animation or shader. The visitor, restorer and bass drummer have separate animated hands. The finds test compares their vertex colours with their faces.

No Iris Xe or Samsung measurements. Review the wedding group, guide and selfie scene before a release run.

The combined scene includes 16 passers-by. Their two instanced batches and contact shadows total 22,128 triangles in three draws. The two cyclists add 3,808 and 3,948 triangles in five draws each. The guide photograph shows the two types of figures together.

## Per-load colours

The browser draws colours from shuffled palettes at model construction. Swatches are cached until reload, so animated hands and sleeves keep their colours. No new geometry, textures, draws or per-frame work. The street musician retains her original colours. Use `?npc=fixed` for reference photos. Profiling with `?profile=1` also uses the original colours.

In three fresh Chrome documents the bride's skin and hair pairs were 945438/302126, e4af8b/d0b795 and 895038/352f32. The dress stayed fff6e3. Rebuilding in each document kept the same colours. The reference and profile loads both gave ba7751/693f29. The groom, walkers and first rider varied across normal loads, and the musician matched across all five. No device timings for this revision.
