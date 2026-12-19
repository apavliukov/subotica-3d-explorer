"""Ref 13 trial. Local origin at the centre of the stone coping, metres."""
import bpy

# Clockwise in the walk's east/south plane. Clip the four corners.
outline = [(-.7, -1), (.7, -1), (1, -.7), (1, .7),
           (.7, 1), (-.7, 1), (-1, .7), (-1, -.7)]
profile = [(0, 1.18), (.09, 1.18), (.13, 1.10), (.48, 1.03),
           (.51, 1.07), (.55, 1.07), (.58, 1.01), (.97, .86),
           (1, .9), (1.04, .9), (1.07, .81), (1.32, .57), (1.5, .16)]
vertices = [(x*r, -z*r, h) for h, r in profile for x, z in outline]
faces = [tuple(range(8))]
for start in range(0, len(vertices)-8, 8):
    for i in range(8):
        a, b = start+i, start+(i+1) % 8
        faces.append((b, a, a+8, b+8))
faces.append(tuple(reversed(range(len(vertices)-8, len(vertices)))))
mesh = bpy.data.meshes.new("Copper")
mesh.from_pydata(vertices, [], faces)
mesh.update()
cap = bpy.data.objects.new("Cap", mesh)
bpy.context.collection.objects.link(cap)
copper = bpy.data.materials.new("Patina")
copper.diffuse_color = (.16, .34, .29, 1)
mesh.materials.append(copper)
bpy.context.view_layer.update()
