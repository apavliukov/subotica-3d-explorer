"""Replay golden lateral poses at the outer stone facet and parapet gaps."""
import json
import math
from pathlib import Path
from PIL import Image, ImageChops

root = Path(__file__).resolve().parent
length = math.hypot(17.79, 12.98)
dx, dz = -17.79 / length, 12.98 / length
focal = 360 / math.tan(math.radians(36))


def measure(frame, crop, trial):
    x, eye, z = frame["position"]
    qx, qy, qz, qw = frame["rotation"]
    assert eye == 1.65 and qx == qz == 0
    c, s = 1 - 2 * qy**2, 2 * qy * qw

    def project(u, height, depth):
        a = -18.505 + dx * u - dz * depth - x
        b = -24.06 + dz * u + dx * depth - z
        scale = focal / (-s * a - c * b)
        return 319.5 + scale * (c * a - s * b), 319.5 - scale * (height - eye)

    pixels = crop.convert("L")

    def sample(u, height, depth):
        i, j = map(round, project(u, height, depth))
        assert 0 <= i < 760 and 0 <= j < 230
        return pixels.getpixel((i, j))

    gaps = []
    for k in range(10, 19):
        u = -8.2 + .42 + .56 * k + .095
        gap = sample(u, 4.71, .45 if trial else .13)
        gaps.append(gap - max(sample(u, 4.89, .47 if trial else .15),
                              sample(u, 4.52, .49 if trial else .13)))

    # Rightmost inclined facet between 0 and 18 degrees.
    def edge(step):
        angle = math.pi * step / 10
        return project(2.69 * math.cos(angle), 2.64 + 1.7 * math.sin(angle),
                       .37 if trial else .05)

    (a, b), (c1, d) = edge(0), edge(1)
    peaks = []
    for j in range(math.ceil(d) + 2, min(230, int(b) - 1)):
        i = round(a + (c1 - a) * (j - b) / (d - b))
        peaks.append(max(pixels.getpixel((p, j)) for p in range(i - 10, i + 11)))
    return min(gaps), len(peaks), sum(v >= 175 for v in peaks), sum(v >= 190 for v in peaks), max(peaks)


print("variant pose min_gap rows rows_ge175 rows_ge190 peak")
for variant in ("control", "balcony"):
    folder = root / "upper" / variant
    data = json.loads((folder / "frames.json").read_text())
    assert len(data["frames"]) == 21
    for i, frame in enumerate(data["frames"]):
        frame.pop("portal", None)
        assert frame["name"] == f"golden-{i:02}" and "UHD Graphics 620" in frame["gpu"]
        with Image.open(folder / (frame["name"] + ".webp")) as crop:
            assert crop.size == (760, 230)
            if i == 10:
                static = root if variant == "control" else root / variant
                with Image.open(static / "golden-lateral.webp") as full:
                    assert not ImageChops.difference(crop, full.crop((320, 40, 1080, 270))).getbbox()
            print(variant, i, *measure(frame, crop, variant == "balcony"))
    assert data == json.loads((root / "motion/control/frames.json").read_text())
