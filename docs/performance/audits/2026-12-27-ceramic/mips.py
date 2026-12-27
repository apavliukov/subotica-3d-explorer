"""Estimate filtered normal error on the original folded surface."""
import math
import runpy
from pathlib import Path

from mathutils import Vector

source = runpy.run_path(str(Path(__file__).with_name("profile.py")))
axes, origin, tree = (source[k] for k in ("axes", "origin", "tree"))
fold = source["profile"](2)
rounded = source["profile"](16)


def encode(normal):
    return tuple(round(127.5*(1+c)) for c in normal)


def strip(course):
    pixels = []
    for j in range(16):
        start = course*96 + j*6
        a, b, c = rounded[start:start+3]
        pixels.append(encode((b-a).cross(c-a).normalized()))
    levels = []
    while pixels:
        levels.append([Vector([c/127.5-1 for c in p]) for p in pixels])
        pixels = [tuple((x+y+1)//2 for x, y in zip(a, b))
                  for a, b in zip(pixels[::2], pixels[1::2])]
    return levels


def linear(row, u):
    x = min(len(row)-1, max(0, len(row)*u-0.5))
    return row[int(x)].lerp(row[math.ceil(x)], x-int(x))


strips = [strip(i) for i in range(2)]


def sample(face, point, normal, eye, ray, dx, dy):
    course, side = divmod(face//2, 2)
    start = course*12 + side*6
    a, b, c = fold[start:start+3]
    # First triangle starts at the crest on either half.
    across = b-a if not side else c-b
    gradient = normal.cross(c-b if not side else b-a)
    gradient *= (side-0.5)/gradient.dot(across)
    u = 0.5 + gradient.dot(point-a)
    assert -0.001 <= u <= 1.001
    # Differentiate the ray intersection on this face's plane.
    distance = (point-eye).dot(normal)/ray.dot(normal)
    def derivative(delta):
        return distance*gradient.dot(delta-ray*(delta.dot(normal)/ray.dot(normal)))
    lod = min(4, max(0, math.log2(16*max(abs(derivative(dx)), abs(derivative(dy))))))
    values = [linear(row, u) for row in strips[course]]
    auto = values[int(lod)].lerp(values[math.ceil(lod)], lod-int(lod))
    return lod, [v.normalized() for v in [*values, auto]]


def evaluate(view, n):
    eye = axes(view["eye"]) - origin
    tl, tr, bl = map(axes, view["corners"])
    dx, dy = (tr-tl)/1280, (bl-tl)/720
    low, _, ids = tree(eye, 2)
    high, limit, _ = tree(eye, 16)
    xs, ys = [(math.floor(min(p))-1, math.ceil(max(p))+1) for p in zip(*view["pixels"])]
    errors = [[] for _ in range(7)]
    lods = []
    for y in range(*ys):
        for x in range(*xs):
            sums = [Vector() for _ in errors]
            reference = Vector()
            count = 0
            for j in range(n):
                base = tl + dy*(y+(j+0.5)/n)
                for i in range(n):
                    ray = base + dx*(x+(i+0.5)/n)
                    point, normal, index, _ = low.ray_cast(eye, ray)
                    if index is None or index >= len(ids):
                        continue
                    _, target, index2, _ = high.ray_cast(eye, ray)
                    if index2 is None or index2 >= limit:
                        continue
                    lod, values = sample(ids[index], point, normal, eye, ray, dx, dy)
                    lods.append(lod)
                    count += 1
                    reference += target
                    for total, v in zip(sums, [normal, *values]):
                        total += v
            if count >= n*n/2:
                for column, total in zip(errors, sums):
                    column.append(math.degrees(total.angle(reference)))
    print(view["label"], n, len(errors[0]), round(min(lods), 3), round(max(lods), 3),
          *(f"{sum(col)/len(col):.3f}/{max(col):.3f}" for col in errors))


print("view grid pixels min_lod max_lod mean/peak_deg: fold L0 L1 L2 L3 L4 auto")
for camera in source["data"]["views"]:
    for grid in (16, 32):
        evaluate(camera, grid)
