"""Capture a diagnostic Chrome trace independently of paired benchmarks."""

import json
import subprocess
import tempfile
from pathlib import Path

from benchmark import ENV, SITE, conditions, configure, output, record


def check_marks(path, runs):
    # Chrome emits one event per line. Avoid expanding the entire trace in RAM.
    marks = {}
    with path.open("rb") as stream:
        for line in stream:
            if b'"name":"walk:' not in line:
                continue
            event = json.loads(line.rstrip(b",\r\n"))
            name = event["name"]
            if name in marks:
                raise ValueError(f"Duplicate trace mark {name}")
            marks[name] = event["ts"] / 1000

    previous = None
    for index, run in enumerate(runs):
        offsets = []
        for row, values in enumerate(run["rows"]):
            name = f"walk:{index}:{row}"
            stamp = marks.pop(name, None)
            if stamp is None or (previous is not None and stamp <= previous):
                raise ValueError(f"Missing or unordered trace mark {name}")
            previous = stamp
            offsets.append(stamp - values[0] - values[2])
        print(f"Pass {index} offset range: {max(offsets) - min(offsets):.3f} ms")
    if marks:
        raise ValueError(f"Unexpected trace mark {next(iter(marks))}")


def main():
    configure()
    ENV["ROUTE"] = "classic"
    dest = Path(tempfile.mkdtemp(prefix="trace-", dir="build/bench"))
    print(dest)
    profile = dest / "profile.json"
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(
            ["node_modules/.bin/vite", "build", "--outDir", tmp, "--logLevel", "warn"],
            cwd=SITE,
            check=True,
        )
        manifest = {
            "revision": output("git", "rev-parse", "HEAD"),
            "dirty": bool(output("git", "status", "--porcelain", "--", "site")),
            "display": ENV.get("DISPLAY"),
            "xvfb": ENV.get("XVFB_SESSION") == "1",
            "before": conditions(),
        }
        try:
            record(Path(tmp), profile, "fixed", "window", dest / "trace.json")
        finally:
            manifest["after"] = conditions()
            (dest / "manifest.json").write_text(json.dumps(manifest, indent=2))
    data = json.loads(profile.read_text())
    print(data["environment"]["gpu"])
    runs = data["runs"]
    if len(runs) != 2 or any(
        run["time"] != "noon"
        or run["mode"] != "fixed"
        or not run["rows"]
        or run["truncated"]
        or run["route"] != "classic-v1"
        for run in runs
    ):
        raise ValueError("Expected first and warm fixed noon recordings")
    print("Rows:", [len(run["rows"]) for run in runs])
    check_marks(dest / "trace.json", runs)


if __name__ == "__main__":
    main()
