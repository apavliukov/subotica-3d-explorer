"""Measure local roof occlusion on the shared visible rib footprint."""
import math
import runpy
from pathlib import Path

from mathutils import Vector
from mathutils.bvhtree import BVHTree

source = runpy.run_path(str(Path(__file__).with_name("profile.py")))
axes, origin = source["axes"], source["origin"]


def hemisphere(normal, rays):
    # Equal-area spiral on a disk lifted to a cosine-weighted hemisphere.
    u = normal.cross(Vector((0, 0, 1))).normalized()
    v = normal.cross(u)
    for i in range(rays):
        r = math.sqrt((i + 0.5) / rays)
        angle = math.pi * (3 - math.sqrt(5)) * i
        yield u*(r*math.cos(angle)) + v*(r*math.sin(angle)) + normal*math.sqrt(1-r*r)


def model(eye, steps, rays):
    camera, cutoff, _ = source["tree"](eye, steps)
    vertices = source["profile"](steps) + source["roof"]
    faces = [(i, i+1, i+2) for i in range(0, len(vertices), 3)]
    blockers = BVHTree.FromPolygons(vertices, faces, all_triangles=True)
    directions = {}

    def hit(direction):
        point, normal, index, _ = camera.ray_cast(eye, direction)
        if index is None or index >= cutoff:
            return None
        if index not in directions:
            directions[index] = list(hemisphere(normal, rays))
        return point + normal*0.0001, directions[index]

    def blocked(sample):
        point, samples = sample
        return sum(blockers.ray_cast(point, d, 0.18)[2] is not None for d in samples)

    return hit, blocked


def compare(view, n, rays):
    eye = axes(view["eye"]) - origin
    tl, tr, bl = map(axes, view["corners"])
    dx, dy = (tr-tl)/1280, (bl-tl)/720
    fold, block_a = model(eye, 2, rays)
    rounded, block_b = model(eye, 16, rays)

    def bounds(values):
        return range(math.floor(min(values))-1, math.ceil(max(values))+1)

    xs, ys = map(bounds, zip(*view["pixels"]))
    pixels = []
    shared = 0
    for y in ys:
        for x in xs:
            a = b = count = 0
            for j in range(n):
                base = tl + dy*(y+(j+0.5)/n)
                for i in range(n):
                    direction = base + dx*(x+(i+0.5)/n)
                    u, v = fold(direction), rounded(direction)
                    if u is not None and v is not None:
                        count += 1
                        a += block_a(u)
                        b += block_b(v)
            shared += count
            if count >= n*n/2:
                pixels.append((a/(count*rays), b/(count*rays), abs(a-b)/(n*n*rays)))
    assert len(pixels) == (44 if view["label"] == 17.5 else 69)
    fa, fb, changes = zip(*pixels)
    print(view["label"], n, rays, round(shared/n**2, 3), len(pixels),
          *(round(100*sum(c)/len(c), 5) for c in (fa, fb, changes)),
          round(100*max(changes), 5), sum(d >= 1/255 for d in changes), flush=True)


print("view grid rays shared_px majority_px fold_pct rounded_pct mean_abs_pp peak_abs_pp px_ge_1_byte")
for camera in source["data"]["views"]:
    for grid, samples in ((16, 128), (16, 512), (32, 512)):
        compare(camera, grid, samples)
