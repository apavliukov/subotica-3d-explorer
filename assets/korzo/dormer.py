"""Ref 13, frames 072 and 081. Origin at sill centre, street toward -Y."""
import json
from pathlib import Path

import bpy

vertices = []
faces = []
shades = []


def face(points, shade, projection=0):
    indices = []
    for x, height, *offset in points:
        point = (x, -offset[0] if offset else -projection, height)
        if point not in vertices:
            vertices.append(point)
        indices.append(vertices.index(point))
    faces.append(indices)
    shades.append(shade)


# Convex front and returns into the roof. Leave the buried underside open.
arc = [(1.3, 2), (.9, 2.24), (.45, 2.38), (0, 2.43),
       (-.45, 2.38), (-.9, 2.24), (-1.3, 2)]
front = [(-1.3, 0), (1.3, 0), *arc]
face(front, 'stone')
face(front[::-1], 'tile', -3)
for a, b in zip(front[1:], front[2:] + front[:1]):
    face([b, a, (*a, -3), (*b, -3)], 'stone' if a[0] == b[0] else 'tile')

# Projecting curved cornice with a dark soffit.
for a, b in zip(arc, arc[1:]):
    low_a, low_b = [(x, h - .15) for x, h in (a, b)]
    face([low_b, low_a, a, b], 'trim', .18)
    face([low_a, low_b, (*low_b, .18), (*low_a, .18)][::-1], 'shadow')
    face([a, (*a, .18), (*b, .18), b][::-1], 'tile')
for sign in (-1, 1):
    x = sign * 1.3
    end = [(x, 1.85), (x, 1.85, .18), (x, 2, .18), (x, 2)]
    face(end[::-sign], 'trim')
    cheek = [(1.3, 0), (1.94, 0), (1.94, .34), (1.3, 1.14)]
    face([(sign * u, h) for u, h in cheek[::sign]], 'stone')
    face([(sign * u, h) for u, h in [(.84, 0), (1, 0), (1, 1.63), (.84, 1.63)][::sign]],
         'trim', .06)

face([(-.84, 0), (.84, 0), (.84, 1.53), (-.84, 1.53)], 'glass', .03)
for x in (-.31, .31):
    face([(x-.04, 0), (x+.04, 0), (x+.04, 1.53), (x-.04, 1.53)], 'stone', .06)
face([(0, 1.72), (.15, 1.87), (0, 2.02), (-.15, 1.87)], 'shadow', .04)

mesh = bpy.data.meshes.new('Segmental dormer')
mesh.from_pydata(vertices, [], faces)
mesh.update()
obj = bpy.data.objects.new('Dormer', mesh)
bpy.context.collection.objects.link(obj)
bpy.context.view_layer.update()
palette = dict(stone='dbc59c', tile='835c50', trim='f1dbb0', shadow='705442', glass='444145')
for name, rgb in palette.items():
    material = bpy.data.materials.new(name)
    material.diffuse_color = [pow(c / 255, 2.2) for c in bytes.fromhex(rgb)] + [1]
    mesh.materials.append(material)

# Bake convex faces into the walk's existing vertex-colour batch.
rows = []
for poly, shade in zip(mesh.polygons, shades, strict=True):
    poly.material_index = list(palette).index(shade)
    assert poly.area > 0
    points = []
    for index in poly.vertices:
        x, y, z = mesh.vertices[index].co
        points.append([round(v, 3) or 0 for v in (x, z, -y)])
    rows.append(json.dumps(['#' + palette[shade], points], separators=(',', ':')))
target = Path(__file__).resolve().parents[2] / 'site/src/buildings/korzo-dormer.json'
target.write_text('[\n' + ',\n'.join(rows) + '\n]\n')
