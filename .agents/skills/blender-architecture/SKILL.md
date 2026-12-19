---
name: blender-architecture
description: Model architectural details from street photos in Blender, automate static mesh export with Python, and verify GLB scale, placement and silhouette in a Three.js walk. Use for roof caps, bays, cornices and similar building features.
---

# Architectural details from street views

Use the project survey skill for footprint checks. Identify the building by
OSM type, ID and version. Match the detail to a specific corner or edge in
two views. Record which features are occluded. Keep image estimates separate
from observations and source heights.

Start with the silhouette. Use a front view to estimate width relative to
the known facade and an oblique view to constrain depth. Avoid transferring
pixel ratios across different depth planes. Compare the proposed roofline
with its neighbours from the pedestrian route before adding ornament.

Work in metres at unit scale. Put the local origin at the attachment point.
For an unrotated asset use Blender X east, Y north and Z up. The Y-up GLB
then maps to Three.js X east, Y up and Z south. Apply the site's translation
once. Reuse one mesh for repeated details when the references support it.
Keep an editable .blend or deterministic bpy source outside the public build.

## Static GLB export

Use Blender 4.5 LTS in background mode. From the project root, substitute
the source path, a fresh destination in an existing directory and exact
visible mesh names. Use Object Mode and check the modifier stack first.

```sh
blender --background --factory-startup --disable-autoexec detail.blend \
  --python-exit-code 1 --python .agents/skills/blender-architecture/scripts/export_glb.py \
  -- build/detail.glb "Cap" "Finial"
```

The helper applies modifiers on export and excludes animations. It refuses
existing outputs. Inspect the exported node list and bounds with the site's
GLTFLoader. Check normals, origin, materials and duplicate geometry. Compare
matched street and square views, transferred bytes, draw calls and triangles
against the procedural baseline. Confirm the walk still loads with a missing
asset, collision boundaries are unchanged and the production build serves
the chosen GLB. Document uncertainties and the format decision.
