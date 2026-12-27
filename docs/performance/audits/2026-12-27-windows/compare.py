"""Verify window trial metadata and compare all lossless RGB pairs."""
import json
from pathlib import Path

from PIL import Image, ImageChops

for seconds in (6, 11):
    for height in (720, 1080):
        root = Path(__file__).resolve().parent / str(seconds) / str(height)
        full, stripped = root / "full", root / "stripped"
        runs = []
        for directory, triangles in ((full, 6986), (stripped, 6822)):
            run = json.loads((directory / "frames.json").read_text())
            assert [f["time"] for f in run["frames"]] == ["noon", "golden", "dusk"]
            for frame in run["frames"]:
                assert frame.pop("portal")["triangles"] == triangles
                assert frame["flight"] and frame["seconds"] == seconds
                assert "UHD Graphics 620" in frame["gpu"]
                assert frame["name"] == frame["time"] + "-orbit"
            runs.append(run)
        assert runs[0] == runs[1]
        for frame in runs[0]["frames"]:
            name = frame["name"] + ".webp"
            a, b = [Image.open(d / name).convert("RGB") for d in (full, stripped)]
            assert a.size == b.size == (height * 16 // 9, height)
            diff = ImageChops.difference(a, b)
            r, g, blue = diff.split()
            peak = ImageChops.lighter(r, ImageChops.lighter(g, blue))
            histogram = peak.histogram()
            print(seconds, height, frame["time"], "changed", sum(histogram[1:]),
                  "delta>=8", sum(histogram[8:]), "max", peak.getextrema()[1],
                  "bounds", diff.getbbox())
