"""Recompute a paired report from the saved profiler rows, without a GPU."""

import json
import sys
import warnings
from collections import deque
from math import ceil, isfinite
from pathlib import Path
from statistics import mean, median

LIGHTS = ("noon", "golden", "dusk")
STAGES = (
    "New Fountain, standing",
    "New Fountain to Blue Fountain",
    "Blue Fountain, standing",
    "Opening view, standing",
    "Park to Strossmayerova",
)
ROUTES = {
    "classic-v1": (STAGES, 50377),
    "detail-v1": (
        (
            STAGES[0],
            "Yellow corner to Blue Fountain",
            STAGES[2],
            "Portal approach",
            "Along the facade",
            "Tower clock",
            STAGES[-1],
        ),
        59324,
    ),
}
# Positive limits are ceilings. Negative limits are floors.
LIMITS = {
    "fps": -40,
    "floor": -30,
    "p95": 33.5,
    "gpuMean": 20,
    "gpuP95": 25,
    "cpuMean": 5,
    "stalls": 0,
}
COMPATIBILITY = {key: LIMITS[key] for key in ("floor", "p95", "stalls")}
COMPATIBILITY["fps"] = LIMITS["floor"]
HIGHER = {"fps", "floor", "scale", "pixels"}
TRACK = [*LIMITS, "p99", "scale", "pixels"]


def summarize(rows):
    intervals = []
    window = deque()
    floor = None
    start = None
    previous = None
    for row in rows:
        t, dt = row["t"], row["interval"]
        if not isfinite(t) or (previous is not None and t <= previous):
            raise ValueError(f"Invalid timestamp {t} after {previous}")
        if dt is None:
            window.clear()
            start = t
        else:
            if not isfinite(dt) or dt <= 0:
                raise ValueError("Invalid interval")
            # Two timestamps rounded to 0.1 ms and one interval to 0.01 ms.
            # Allow a small float error at the combined rounding limit.
            if previous is not None and abs(t - previous - dt) > 0.105 + 1e-9:
                raise ValueError(f"Interval {dt} disagrees with timestamps {previous}, {t}")
            intervals.append(dt)
            if start is None:
                start = t - dt
        previous = t
        window.append(t)
        while window[0] <= t - 1000:
            window.popleft()
        if t - start >= 1000:
            floor = len(window) if floor is None else min(floor, len(window))
    if not intervals:
        raise ValueError("No continuous samples")
    intervals.sort()
    gpu = sorted(r["gpu"] for r in rows if r["gpu"] is not None)
    cpu = sorted(r["cpu"] for r in rows)
    scales = sorted(r["scale"] for r in rows)

    def percentile(values, fraction=0.95):
        return values[ceil(len(values) * fraction) - 1] if values else None

    return {
        "frames": len(rows),
        "fps": 1000 / mean(intervals),
        "floor": floor,
        "p95": percentile(intervals),
        "p99": percentile(intervals, 0.99),
        "max": intervals[-1],
        "over35": sum(i > 35 for i in intervals),
        "stalls": sum(i > 100 for i in intervals),
        "gpuMean": mean(gpu) if gpu else None,
        "gpuP95": percentile(gpu),
        "missingGpu": len(rows) - len(gpu),
        "cpuMean": mean(cpu),
        "cpuP95": percentile(cpu),
        "scale": mean(scales),
        "scaleP05": percentile(scales, 0.05),
        "scaleP95": percentile(scales),
        "pixels": mean(r["width"] * r["height"] for r in rows),
        "calls": max(r["calls"] for r in rows),
        "triangles": max(r["triangles"] for r in rows),
    }


def check_buffers(environment, run, rows):
    viewport = run.get("viewport")
    if run["fullscreen"] and viewport != environment["screen"]:
        raise ValueError(f"Fullscreen viewport {viewport} != screen {environment['screen']}")
    if not isinstance(viewport, list) or len(viewport) != 2 or any(
        type(size) is not int or size <= 0 for size in viewport
    ):
        raise ValueError(f"Invalid viewport {viewport}")
    ratio = min(environment["devicePixelRatio"], run["maxPixelRatio"])
    # Scale is exported to three decimals. Three.js floors buffer dimensions.
    for row in rows:
        for css, axis in zip(viewport, ("width", "height"), strict=True):
            pixels = css * ratio
            expected = pixels * row["scale"]
            tolerance = pixels * 0.0005
            if not expected - tolerance - 1 < row[axis] <= expected + tolerance:
                raise ValueError(f"Unexpected buffer {axis} at {row['t']} ms")


def route_metrics(environment, run, mode, screen, route, light, legacy=False):
    stages, duration = ROUTES[route]
    metrics = {}
    if (
        run["kind"] != "auto"
        or run["time"] != light
        or run["truncated"]
        or run["route"] != route
        or run["mode"] != mode
        or run["fullscreen"] != (screen == "full")
        or tuple(run["stageNames"]) != stages
    ):
        raise ValueError(f"Unexpected or partial route at {light}")
    rows = [dict(zip(run["columns"], row, strict=True)) for row in run["rows"]]
    for row in rows:
        stage = row["stage"]
        if type(stage) is not int or not 0 <= stage < len(stages):
            raise ValueError(f"Invalid stage {stage!r} at {light}, t={row['t']}")
    if not legacy:
        check_buffers(environment, run, rows)
    if (
        not rows
        or rows[0]["t"] != 0
        or rows[0]["interval"] is not None
        or rows[-1]["t"] < duration - 1
        or any(r["interval"] is None for r in rows[1:])
        or [r["stage"] for r in rows] != sorted(r["stage"] for r in rows)
    ):
        raise ValueError(f"Interrupted route at {light}")
    for stage, name in enumerate((*stages, "Entire route")):
        group = (
            rows
            if stage == len(stages)
            else [r for r in rows if r["stage"] == stage]
        )
        metrics[name] = summarize(group)
    return metrics, rows[-1]["t"]


def sections(profile, mode, screen, route="classic-v1"):
    runs = profile["runs"]
    if len(runs) != 6:
        raise ValueError("Expected first and warm runs for three lights")
    legacy = screen == "window" and all("viewport" not in run for run in runs)
    if legacy:
        warnings.warn("Missing window viewport, buffer dimensions unverified")
    result = {}
    for index, run in enumerate(runs):
        light = LIGHTS[index // 2]
        phase = "warm" if index % 2 else "first"
        metrics, _ = route_metrics(
            profile["environment"], run, mode, screen, route, light, legacy
        )
        for name, values in metrics.items():
            result[(phase, light, name)] = values
    return result


def budget_misses(samples, limits):
    # Keep one bad repeat visible even when the candidate median passes.
    missed = {}
    for key, limit in limits.items():
        direction = -1 if key in HIGHER else 1
        runs = [
            i for i, sample in enumerate(samples, 1)
            if sample[key] is not None and direction * sample[key] > limit
        ]
        if runs:
            missed[key] = runs
    return missed


def compare(pairs, phase="warm"):
    alerts, regressions, unknown = [], [], []
    samples = [b for _, b in pairs]
    standard = budget_misses(samples, LIMITS) if phase == "warm" else {}
    compatibility = budget_misses(samples, COMPATIBILITY) if phase == "warm" else {}
    first_stalls = []
    if phase == "first":
        first_stalls = [i for i, sample in enumerate(samples, 1) if sample["stalls"]]
    values = {}
    deltas = {}
    for key in TRACK:
        controls, candidates = zip(*[(a[key], b[key]) for a, b in pairs])
        a = None if None in controls else median(controls)
        b = None if None in candidates else median(candidates)
        values[key] = [a, b]
        direction = -1 if key in HIGHER else 1
        if a is None or b is None:
            unknown.append(key)
            continue
        deltas[key] = median(y - x for x, y in zip(controls, candidates))
        losses = [(y - x) * direction for x, y in zip(controls, candidates)]
        # Screen single pairs at 5%. Confirm only consistent losses outside
        # the observed control range across at least three alternating pairs.
        if median(losses) > abs(a) * 0.05:
            alerts.append(key)
        if len(pairs) >= 3 and min(losses) > max(controls) - min(controls):
            regressions.append(key)
    fps_loss = median(100 * (a["fps"] - b["fps"]) / a["fps"] for a, b in pairs)
    return {
        "budgetVersion": 2,
        "fpsLossPercent": fps_loss,
        "values": values,
        "pairedDelta": deltas,
        "alerts": alerts,
        "regressions": regressions,
        "unknown": unknown,
        "misses": list(standard),
        "compatibilityMisses": list(compatibility),
        "missedRuns": standard,
        "compatibilityMissedRuns": compatibility,
        "firstStalls": first_stalls,
        "samples": pairs,
    }


def validate_configuration(pairs, modes, screens):
    if type(pairs) is not int or pairs < 1:
        raise ValueError("Expected positive integer PAIRS")
    for name, values, allowed in (
        ("MODES", modes, ("fixed", "adaptive")),
        ("SCREENS", screens, ("window", "full")),
    ):
        if (
            not isinstance(values, list)
            or not values
            or any(value not in allowed for value in values)
            or len(values) != len(set(values))
        ):
            raise ValueError(f"Expected nonempty {name} with unique values from {allowed}")


def report(dest):
    manifest = json.loads((dest / "manifest.json").read_text())
    validate_configuration(manifest.get("pairs"), manifest.get("modes"), manifest.get("screens"))
    recordings = set()
    power = set()
    for run in manifest["runs"]:
        if "after" not in run:
            raise ValueError(f"Incomplete recording: {run['file']}")
        name = run["file"]
        if name in recordings:
            raise ValueError(f"Duplicate recording: {name}")
        recordings.add(name)
        power.update((run["before"]["ac"], run["after"]["ac"]))
    if len(power) > 1:
        raise ValueError("Power state changed during measurement")
    route = manifest.get("route", "classic-v1")
    lines = [
        "# Walking benchmark",
        "",
        f"Control {manifest['control']} → candidate {manifest['candidate']}"
        + (" + local changes" if manifest["dirty"] else ""),
        f"Route {route}. Pairs per configuration: {manifest['pairs']}. Medians shown as control → candidate.",
        "",
        *([f"Device {manifest['device']}. Apply the {manifest['budget']} budget.", ""]
          if manifest.get("device") else []),
        "Watch = paired loss above 5%. Regression = repeated loss beyond control spread.",
        "Budget v2 checks every warm candidate. Standard 40 FPS, compatibility 30 FPS. Both require floor 30 and p95 ≤ 33.5 ms. First stalls require review.",
        "",
    ]
    results = []
    for screen in manifest["screens"]:
        for mode in manifest["modes"]:
            groups = {}
            reference = None
            for i in range(1, manifest["pairs"] + 1):
                pair = []
                for side in ("control", "candidate"):
                    name = f"{screen}-{mode}-{i}-{side}.json"
                    if name not in recordings:
                        raise ValueError(f"Missing recording: {name}")
                    recordings.remove(name)
                    profile = json.loads((dest / name).read_text())
                    settings = [
                        (r["time"], r["gtao"], r["lens"], r["maxPixelRatio"], r.get("viewport"))
                        for r in profile["runs"]
                    ]
                    signature = profile["environment"], settings
                    if reference is not None and signature != reference:
                        raise ValueError(f"Environment or settings changed in {name}")
                    reference = signature
                    pair.append(sections(profile, mode, screen, route))
                for key in pair[0]:
                    groups.setdefault(key, []).append([p[key] for p in pair])
            lines.extend(
                [
                    f"## {screen} / {mode}",
                    "",
                    reference[0]["gpu"],
                    "",
                    "| Pass | Light | Section | FPS | FPS loss % | Floor | p95 ms | GPU p95 ms | CPU mean ms | >100 ms | Scale | Findings |",
                    "|---|---|---|---|---|---|---|---|---|---|---|---|",
                ]
            )
            for (phase, light, stage), pairs in groups.items():
                result = compare(pairs, phase)
                results.append(
                    dict(
                        screen=screen,
                        mode=mode,
                        phase=phase,
                        light=light,
                        stage=stage,
                        **result,
                    )
                )
                findings = []
                for key, label in (
                    ("regressions", "REGRESSION"),
                    ("alerts", "watch"),
                    ("missedRuns", "standard"),
                    ("compatibilityMissedRuns", "compatibility"),
                    ("unknown", "unknown"),
                ):
                    items = result[key]
                    if isinstance(items, dict):
                        items = [f"{metric} {runs}" for metric, runs in items.items()]
                    if items:
                        findings.append(label + " " + ", ".join(items))
                if result["firstStalls"]:
                    findings.append(f"first stalls {result['firstStalls']}")
                if phase == "warm" and result["fpsLossPercent"] > 5:
                    findings.append("FPS cost over 5%")
                cells = [phase, light, stage]
                for key in (
                    "fps",
                    "floor",
                    "p95",
                    "gpuP95",
                    "cpuMean",
                    "stalls",
                    "scale",
                ):
                    digits = {"scale": 3, "p95": 2}.get(key, 1)
                    cells.append(
                        " → ".join(
                            "?" if v is None else f"{v:.{digits}f}"
                            for v in result["values"][key]
                        )
                    )
                    if key == "fps":
                        cells.append(f"{result['fpsLossPercent']:.2f}")
                lines.append(
                    "| " + " | ".join(cells + [" / ".join(findings) or "—"]) + " |"
                )
            lines.append("")
    if recordings:
        raise ValueError(f"Unexpected recording: {min(recordings)}")

    counts = {
        k: sum(bool(r[k]) for r in results)
        for k in ("regressions", "alerts", "misses", "compatibilityMisses", "firstStalls", "unknown")
    }
    summary = "Rows: " + ", ".join(f"{k} {v}" for k, v in counts.items())
    lines.insert(2, summary + "\n")
    if counts["regressions"]:
        flags = [
            f"- {r['screen']} {r['mode']} {r['phase']} {r['light']} / {r['stage']} — {', '.join(r['regressions'])}"
            for r in results
            if r["regressions"]
        ]
        lines[3:3] = ["## Confirmed regressions", "", *flags, ""]

    (dest / "report.json").write_text(json.dumps(results, indent=2, allow_nan=False))
    (dest / "report.md").write_text("\n".join(lines))
    print(summary, dest / "report.md")
    return 1 if counts["regressions"] else 0


if __name__ == "__main__":
    raise SystemExit(report(Path(sys.argv[1])))
