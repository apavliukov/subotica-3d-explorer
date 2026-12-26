"""Measure Chrome callback pacing without loading the walk."""

import json
import subprocess
import tempfile
from pathlib import Path

from benchmark import ENV, conditions, configure
from benchmark_report import summarize


def measure():
    configure()
    directory = Path(tempfile.mkdtemp(prefix="blank-", dir="build/bench"))
    print(directory, flush=True)
    before = conditions()
    raw = subprocess.check_output(["node", "site/scripts/blank-canvas.cjs"], timeout=120)
    result = json.loads(raw)
    result.update(before=before, after=conditions(), xvfb=ENV.get("XVFB_SESSION") == "1")
    rows = []
    for frame in result["frames"]:
        t = frame["t"]
        rows.append(dict(frame, interval=t - rows[-1]["t"] if rows else None,
                         width=result["width"], height=result["height"],
                         gpu=None, calls=0, triangles=0, scale=1))
    result["summary"] = summarize(rows)
    (directory / "control.json").write_text(json.dumps(result, indent=2) + "\n")
    print(result["renderer"], result["summary"])
    if "UHD Graphics 620" not in result["renderer"] and ENV.get("ALLOW_OTHER_GPU") != "1":
        raise SystemExit("Unexpected renderer. Saved for diagnostics only.")


if __name__ == "__main__":
    measure()
