"""Export named meshes from the active Blender view layer to a new GLB."""

from pathlib import Path
import sys

import bpy

target, *names = sys.argv[sys.argv.index("--") + 1:]
path = Path(target).resolve()
if path.suffix.lower() != ".glb" or not names:
    raise ValueError("Provide a .glb destination and at least one mesh name")
if path.exists():
    raise FileExistsError(path)

objects = [bpy.context.view_layer.objects[name] for name in names]
if any(obj.type != "MESH" or not obj.visible_get() for obj in objects):
    raise ValueError("Expected visible meshes")
bpy.ops.object.select_all(action="DESELECT")
for obj in objects:
    obj.select_set(True)
if set(bpy.context.selected_objects) != set(objects):
    raise RuntimeError("Selection differs from requested meshes")

result = bpy.ops.export_scene.gltf(
    filepath=str(path), export_format="GLB", use_selection=True,
    export_yup=True, export_apply=True, export_animations=False,
)
if "FINISHED" not in result or not path.is_file():
    raise RuntimeError(f"Export failed: {result}")
