"""Capture or replay a ten-minute fixed noon walk."""

import json
import subprocess
import sys
import tempfile
import threading
from math import ceil
from pathlib import Path

from benchmark import ENV, SITE, conditions, configure, output, record
from benchmark_report import ROUTES, route_metrics

ROUTE = "classic-v1"
TARGET_MS = 600_000


def thermal_report(profile):
    runs = profile["runs"]
    expected = ceil(TARGET_MS / ROUTES[ROUTE][1])
    if len(runs) != expected:
        raise ValueError(f"Expected {expected} laps, got {len(runs)}")
    environment = profile["environment"]
    if environment["screen"] != [1280, 720] or environment["devicePixelRatio"] != 1:
        raise ValueError("Expected 1280 × 720 at DPR 1")
    # The walk occupies only part of the emulated browser screen.
    viewport = runs[0]["viewport"]
    laps = []
    elapsed = 0
    for index, run in enumerate(runs, 1):
        metrics, duration = route_metrics(
            environment, run, "fixed", "window", ROUTE, "noon"
        )
        if run["viewport"] != viewport:
            raise ValueError("Walk viewport changed during thermal loop")
        elapsed += duration
        laps.append({
            "lap": index,
            "phase": "first" if index == 1 else "warm",
            "durationMs": duration,
            "metrics": metrics,
        })
    if elapsed < TARGET_MS:
        raise ValueError("Less than ten minutes of recorded walking")
    return {"walkingMs": round(elapsed, 1), "laps": laps}


def sample_conditions(dest, stop):
    zones = Path("/sys/class/thermal").glob("thermal_zone*/type")
    sensor = next((p.with_name("temp") for p in zones
                   if p.read_text().strip() == "x86_pkg_temp"), None)
    with (dest / "conditions.jsonl").open("w") as stream:
        while True:
            sample = conditions()
            try:
                sample["packageC"] = int(sensor.read_text()) / 1000 if sensor else None
            except (OSError, ValueError):
                sample["packageC"] = None
            print(json.dumps(sample), file=stream, flush=True)
            if stop.wait(10):
                return


def capture():
    configure()
    ENV["ROUTE"] = "classic"
    dest = Path(tempfile.mkdtemp(prefix="thermal-", dir="build/bench"))
    print(dest)
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(
            ["node_modules/.bin/vite", "build", "--outDir", tmp, "--logLevel", "warn"],
            cwd=SITE, check=True,
        )
        manifest = {
            "revision": output("git", "rev-parse", "HEAD"),
            "dirty": bool(output("git", "status", "--porcelain", "--", "site")),
            "display": ENV.get("DISPLAY"),
            "xvfb": ENV.get("XVFB_SESSION") == "1",
            "before": conditions(),
        }
        stop = threading.Event()
        sampler = threading.Thread(target=sample_conditions, args=(dest, stop))
        sampler.start()
        try:
            record(Path(tmp), dest / "profile.json", "fixed", "window", thermal=True)
        finally:
            stop.set()
            sampler.join()
            manifest["after"] = conditions()
            (dest / "manifest.json").write_text(json.dumps(manifest, indent=2))
    return dest


if __name__ == "__main__":
    dest = Path(sys.argv[1]) if len(sys.argv) > 1 else capture()
    profile = json.loads((dest / "profile.json").read_text())
    result = thermal_report(profile)
    (dest / "thermal.json").write_text(json.dumps(result, indent=2))
    print(profile["environment"]["gpu"], result["walkingMs"], "ms")
    for lap in result["laps"]:
        metrics = lap["metrics"]["Entire route"]
        print(lap["lap"], lap["phase"], round(metrics["fps"], 2), "FPS",
              metrics["p95"], "ms p95", metrics["stalls"], "stalls")
