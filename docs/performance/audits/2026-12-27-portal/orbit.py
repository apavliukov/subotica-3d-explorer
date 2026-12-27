"""Check matched six-second flight captures and report full-frame RGB differences."""
import json
from pathlib import Path

from PIL import Image, ImageChops

for height in (720, 1080):
    root = Path(__file__).resolve().parent / "orbit" / str(height)
    control, trial = root / "control", root / "balcony"
    baseline, candidate = [json.loads((folder / "frames.json").read_text())
                           for folder in (control, trial)]
    for frame in candidate["frames"]:
        assert frame.pop("portal")["triangles"] == 7224
    assert baseline == candidate
    assert [f["time"] for f in baseline["frames"]] == ["noon", "golden", "dusk"]
    for frame in baseline["frames"]:
        assert frame["flight"] and frame["seconds"] == 6
        assert "UHD Graphics 620" in frame["gpu"]
        name = frame["name"] + ".webp"
        a, b = [Image.open(folder / name).convert("RGB") for folder in (control, trial)]
        assert a.size == b.size == (height * 16 // 9, height)
        diff = ImageChops.difference(a, b)
        r, g, b = diff.split()
        peak = ImageChops.lighter(r, ImageChops.lighter(g, b))
        print(height, name, "changed", sum(peak.histogram()[1:]),
              "max", peak.getextrema()[1], "bounds", diff.getbbox())
