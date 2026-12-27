"""Replay the three flight poses across a single draw-range extension."""
import json
from pathlib import Path

from PIL import Image, ImageChops

for height in (720, 1080):
    root = Path(__file__).resolve().parent / "live" / str(height)
    builds = ("full", "reordered")
    runs = [json.loads((root / build / "frames.json").read_text()) for build in builds]
    assert runs[0]["chrome"] == runs[1]["chrome"]
    for i, pair in enumerate(zip(*(r["frames"] for r in runs), strict=True)):
        light = ("noon", "golden", "dusk")[i // 3]
        tick = 683 + i % 3
        name = f"{light}-{tick}"
        control, trial = [frame.pop("probe") for frame in pair]
        frame = pair[0]
        assert frame == pair[1] and frame["name"] == name
        assert frame["flight"] and frame["seconds"] == tick / 60
        assert frame["time"] == light and "UHD Graphics 620" in frame["gpu"]
        assert control["draws"] == [6986]
        assert trial["draws"] == [6822 if tick == 683 else 6986]
        for probe in (control, trial):
            assert set(probe["warm"]) == {6986}
            if tick >= 684:
                assert probe["uploads"] == 0
        a, b = [Image.open(root / build / (name + ".webp")).convert("RGB") for build in builds]
        assert a.size == b.size == (height * 16 // 9, height)
        diff = ImageChops.difference(a, b)
        r, g, blue = diff.split()
        peak = ImageChops.lighter(r, ImageChops.lighter(g, blue))
        print(height, name, "draw", trial["draws"][0], "uploads", control["uploads"],
              trial["uploads"], "changed", sum(peak.histogram()[1:]), "max", peak.getextrema()[1])
    assert len(runs[0]["frames"]) == 9
