"""Summarize the active frames through the first clearing draw."""
import json
from math import ceil
from statistics import mean
from pathlib import Path


def percentile(values, p):
    return sorted(values)[ceil(len(values) * p / 100) - 1]


def stats(rows):
    gaps = [r["gap"] for r in rows]
    return percentile(gaps, 95), max(gaps)


def describe(rows):
    gaps = [r["gap"] for r in rows]
    cpu = [r["cpu"] for r in rows]
    gpu = [r["gpu"] for r in rows if r["gpu"] is not None]
    print(len(rows), *(round(x, 3) for x in (
        1000 / mean(gaps), *stats(rows), percentile(gaps, 99),
        sum(x > 35 for x in gaps), sum(x > 100 for x in gaps),
        mean(cpu), percentile(cpu, 95))), "GPU", len(gpu),
        (mean(gpu), percentile(gpu, 95)) if gpu else None)


for name in ("control", "leaves"):
    data = json.loads(Path(__file__).with_name(name + ".json").read_text())
    print(data["gpu"], data["chrome"])
    for visit in data["rows"]:
        for hold in ("before", "after"):
            a, b = visit[hold]
            assert a["frames"] == b["frames"] and b["ms"] - a["ms"] >= 2000
            assert all(not s["subscribers"] and not s["water"] for s in (a, b))
        trace = visit["trace"]
        print(name, visit["visit"], len(trace), visit["before"][0])
        if name == "control":
            assert not trace or visit["visit"] == "exit"
            continue
        end = next(i for i, r in enumerate(trace) if not r["subs"])
        active = trace[:end + 1]
        assert (active[-1]["age"] >= 1.85) == (visit["visit"] != "exit")
        assert all(r["ratio"] == 1 for r in trace)
        print("first", active[0], "latency", active[0]["start"] - visit["trigger"],
              "last", active[-1], "tail", len(trace) - len(active),
              "peak", max((r["calls"], r["triangles"]) for r in active))
        for prev, r in zip(active, active[1:]):
            r["gap"] = round(r["time"] - prev["time"], 3)
            r["ms"] = round(r["time"] - active[0]["time"], 3)
        frames = active[1:]
        describe(frames)
        if visit["visit"] == "exit":
            continue
        describe([r for r in frames if .4 <= round(r["age"], 6) < 1.4])
        windows = [[r for r in frames if t - 1000 < r["ms"] <= t]
                   for t in (r["ms"] for r in frames) if t >= 1000]
        worst = max(windows, key=stats)
        print("floor", min(map(len, windows)), "worst ends", worst[-1]["ms"])
        describe(worst)
