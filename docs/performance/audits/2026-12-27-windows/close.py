"""Compare close window captures and require a visible omission control."""
import json
from pathlib import Path

from PIL import Image, ImageChops

for height in (720, 1080):
    root = Path(__file__).resolve().parent / "close" / str(height)
    runs = []
    for variant, triangles in (("full", 6986), ("reordered", 6986), ("stripped", 6822)):
        run = json.loads((root / variant / "frames.json").read_text())
        assert [f["name"] for f in run["frames"]] == [
            f"{light}-{side}" for light in ("noon", "golden", "dusk") for side in ("left", "right")
        ]
        for frame in run["frames"]:
            assert frame.pop("portal")["triangles"] == triangles
            assert frame["name"].startswith(frame["time"] + "-")
            assert not frame["flight"] and frame["position"][1] == 1.65
            assert "UHD Graphics 620" in frame["gpu"]
        runs.append(run)
    assert runs[0] == runs[1] == runs[2]
    for frame in runs[0]["frames"]:
        name = frame["name"] + ".webp"
        full = Image.open(root / "full" / name).convert("RGB")
        assert full.size == (height * 16 // 9, height)
        for variant in ("reordered", "stripped"):
            candidate = Image.open(root / variant / name).convert("RGB")
            assert candidate.size == full.size
            diff = ImageChops.difference(full, candidate)
            r, g, b = diff.split()
            peak = ImageChops.lighter(r, ImageChops.lighter(g, b))
            histogram = peak.histogram()
            print(height, frame["name"], variant, "changed", sum(histogram[1:]),
                  "delta>=8", sum(histogram[8:]), "max", peak.getextrema()[1],
                  "bounds", diff.getbbox())
            if variant == "stripped":
                assert sum(histogram[8:]) > 0
