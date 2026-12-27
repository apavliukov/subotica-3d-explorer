"""Compare the static entrance trial to the archived production poses."""
import json
import sys
from pathlib import Path

from PIL import Image, ImageChops

root = Path(__file__).resolve().parent
trial = root / sys.argv[1]
baseline = root / sys.argv[2] if len(sys.argv) > 2 else root
control, candidate = [json.loads((d / "frames.json").read_text()) for d in (baseline, trial)]
assert control["chrome"] == candidate["chrome"]
assert len(control["frames"]) == 12
if trial.name == "balcony":
    for name in ("golden-left", "golden-right"):
        frame, = [f for f in candidate["frames"] if f["name"] == name]
        assert frame["portal"] == dict(triangles=7224)
        assert frame["gpu"] == control["frames"][0]["gpu"]
        candidate["frames"].remove(frame)
boxes = {
    "doorway": (400, 130, 880, 510),
    "square": (580, 310, 680, 390),
    "lateral": (480, 130, 860, 510),
    "flight": (730, 460, 790, 510),
}


def peaks(image):
    row = image.convert("L").crop((601, 370, 657, 371))
    spans = [row.crop((x, 0, x + 4, 1)).getextrema() for x in range(0, 56, 4)]
    return sum(high - low > 8 for low, high in spans)


for a, b in zip(control["frames"], candidate["frames"], strict=True):
    stats = b.pop("portal")
    if trial.name == "baked":
        assert stats == dict(remaining=6923, triangles=13, bytes=1872, mipmaps=True)
    elif trial.name == "hybrid":
        assert stats == dict(remaining=6971, triangles=11, bytes=1584, mipmaps=True)
    elif trial.name == "recess":
        assert stats == dict(triangles=7084)
    elif trial.name == "balcony":
        assert stats == dict(triangles=7224)
        if baseline.name == "cornice":
            assert a.pop("portal") == dict(triangles=7204)
    elif trial.name == "cornice":
        assert stats == dict(triangles=7204)
        if baseline.name == "recess":
            assert a.pop("portal") == dict(triangles=7084)
    assert a == b
    name = a["name"]
    view = name.split("-")[1]
    images = [Image.open(d / (name + ".webp")).convert("RGB") for d in (baseline, trial)]
    box = boxes[view]
    if trial.name in ("cornice", "balcony") and view in ("doorway", "lateral"):
        box = (440, 55, 840, 235)
    diff = ImageChops.difference(*images).crop(box).convert("L")
    print(name, sum(diff.histogram()[9:]), [peaks(i) for i in images] if view == "square" else "")
