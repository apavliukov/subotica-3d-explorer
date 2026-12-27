"""Track grille contrast at eye height in the archived golden-hour strips."""
import json
import math
from pathlib import Path
from statistics import mean, median

from PIL import Image

root = Path(__file__).resolve().parent / "motion"
length = math.hypot(17.79, 12.98)
dx, dz = -17.79 / length, 12.98 / length
focal = 360 / math.tan(math.radians(36))


def contrasts(frame, depth, strip):
    x, y, z = frame["position"]
    qx, qy, qz, qw = frame["rotation"]
    assert y == 1.65 and qx == qz == 0
    cosine, sine = 1 - 2 * qy**2, 2 * qy * qw
    pixels = strip.convert("L")
    assert pixels.size == (560, 20)

    def sample(u):
        a = -18.505 + dx * u - dz * depth - x
        b = -24.06 + dz * u + dx * depth - z
        # Inverse yaw, perspective divide and crop-relative pixel centres.
        p = 640 + focal * (cosine * a - sine * b) / (-sine * a - cosine * b) - 400.5
        i = math.floor(p)
        assert 0 <= i < 559
        return mean((1 - (p - i)) * pixels.getpixel((i, row))
                    + (p - i) * pixels.getpixel((i + 1, row)) for row in (9, 10))

    def contrast(u):
        return sample(u) - (sample(u - .10) + sample(u + .10)) / 2

    return [contrast(-1.92 + .0225 + .28 * i) for i in range(14)]


reference = None
for variant, depth in (("control", .11), ("baked", .07), ("hybrid", .09)):
    folder = root / variant
    data = json.loads((folder / "frames.json").read_text())
    frames = data["frames"]
    assert len(frames) == 21
    values = []
    for i, frame in enumerate(frames):
        frame.pop("portal", None)
        assert frame["time"] == "golden" and not frame["flight"]
        assert frame["name"] == f"golden-{i:02}" and "UHD Graphics 620" in frame["gpu"]
        assert math.isclose(frame["seconds"], 31.937537 + (i - 10) / 40)
        with Image.open(folder / (frame["name"] + ".webp")) as strip:
            values.append(contrasts(frame, depth, strip))
    if reference is None:
        reference = data
    assert data == reference
    samples = sum(values, [])
    changes = sorted(abs(a - b) for prev, curr in zip(values, values[1:])
                     for a, b in zip(prev, curr))
    print(variant, "min, median, <=8, median step, p95 step, max step")
    print(min(samples), median(samples), sum(v <= 8 for v in samples),
          median(changes), changes[math.ceil(.95 * len(changes)) - 1], max(changes))
