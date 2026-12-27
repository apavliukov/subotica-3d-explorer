"""Compare box-filtered geometric normals using Blender's ray caster."""
import json
import math
import subprocess
from pathlib import Path

from mathutils import Vector
from mathutils.bvhtree import BVHTree

output = subprocess.check_output(["node", Path(__file__).with_name("rib.mjs"), "--blender"])
data = json.loads(output.splitlines()[-1])


def axes(v):
    return Vector((v[0], -v[2], v[1]))


origin = axes(data["rib"][0])
rib = [axes(v) - origin for v in data["rib"]]
roof = [axes(v) - origin for v in data["roof"]]


def profile(steps):
    rows = []
    for i in (0, 3, 6):
        crest, left, right = rib[i:i+3]
        # Quadratic interpolation through the original three stations.
        row = []
        for j in range(steps + 1):
            t = 2 * j / steps - 1
            row.append(crest + (right-left)*(t/2) + (right+left-2*crest)*(t*t/2))
        rows.append(row)
    triangles = []
    for low, high in zip(rows, rows[1:]):
        for j in range(steps):
            a, b = low[j:j+2]
            c, d = high[j:j+2]
            if j < steps // 2:
                triangles.extend([b, a, c, b, c, d])
            else:
                triangles.extend([a, c, d, a, d, b])
    return triangles


def tree(eye, steps):
    strip = profile(steps)
    vertices = strip + roof
    faces = []
    for i in range(0, len(vertices), 3):
        a, b, c = vertices[i:i+3]
        if (b-a).cross(c-a).dot(eye-a) > 0:
            faces.append((i, i+1, i+2))
    cutoff = sum(i < len(strip) for i, _, _ in faces)
    return BVHTree.FromPolygons(vertices, faces, all_triangles=True), cutoff, [i//3 for i, _, _ in faces[:cutoff]]


def compare(view):
    eye = axes(view["eye"]) - origin
    tl, tr, bl = map(axes, view["corners"])
    dx, dy = (tr-tl)/1280, (bl-tl)/720
    folded, rounded = (tree(eye, n) for n in (2, 16))

    def hit(model, direction):
        mesh, cutoff, _ = model
        _, normal, index, _ = mesh.ray_cast(eye, direction)
        return normal if index is not None and index < cutoff else None

    def bounds(values):
        return range(math.floor(min(values))-1, math.ceil(max(values))+1)

    xs, ys = map(bounds, zip(*view["pixels"]))
    for n in (1, 8, 16, 32):
        angles = []
        shared = lost = gained = raw = 0
        for y in ys:
            for x in xs:
                a, b = Vector(), Vector()
                count = 0
                for j in range(n):
                    base = tl + dy*(y+(j+0.5)/n)
                    for i in range(n):
                        direction = base + dx*(x+(i+0.5)/n)
                        u, v = hit(folded, direction), hit(rounded, direction)
                        if u is not None and v is not None:
                            a += u
                            b += v
                            count += 1
                            raw += math.degrees(u.angle(v))
                        else:
                            lost += u is not None
                            gained += v is not None
                shared += count
                if count >= n*n/2:
                    angles.append(math.degrees(a.angle(b)))
        scale = n*n
        if n == 1:
            assert shared + lost == (44 if view["label"] == 17.5 else 69)
        print(view["label"], n, *(round(v/scale, 3) for v in (shared, lost, gained)),
              len(angles), *(round(v, 3) for v in
              (raw/shared, sum(angles)/len(angles), max(angles))))


if __name__ == "__main__":
    print("view grid shared_px lost_px gained_px majority_px raw_deg mean_deg max_deg")
    for camera in data["views"]:
        compare(camera)
