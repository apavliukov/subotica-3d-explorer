"""Summarize a series: warm route and worst section per build and light. series dir, mode"""
import json, sys
from pathlib import Path
from statistics import median
sys.path.insert(0, "scripts/performance")
import benchmark_report as R
dest, mode = Path(sys.argv[1]), sys.argv[2]
ORDER = ["main", "night", "fair", "seasons", "finds", "all"]
data = {}  # name -> round -> {(phase, light, stage): metrics}
for p in sorted(dest.glob(f"{mode}-*.json")):
    _, i, name, *night = p.stem.split("-")
    prof = json.loads(p.read_text())
    lights = ("night",) if night else R.LIGHTS
    assert len(prof["runs"]) == 2 * len(lights), p
    out = data.setdefault(name, {}).setdefault(int(i), {})
    for k, run in enumerate(prof["runs"]):
        light, phase = lights[k // 2], ("first", "warm")[k % 2]
        m, _ = R.route_metrics(prof["environment"], run, mode, "full", "classic-v1", light)
        for s, v in m.items(): out[(phase, light, s)] = v
E_ = "Entire route"
f = lambda v, d=1: "?" if v is None else f"{v:.{d}f}"
print("| Light | Build | rounds | FPS | FPS loss vs main % (median; each) | worst sec | p95 | p99 | max | >100 warm/first | GPU mean/p95 | CPU | scale | Mpx | calls | tris |"); print("|---" * 16 + "|")
for light in (*R.LIGHTS, "night"):
    for name in ORDER:
        rs = {i: r for i, r in data.get(name, {}).items() if ("warm", light, E_) in r}
        if not rs: continue
        g = lambda k, ph="warm": [r[(ph, light, E_)][k] for r in rs.values()]
        md = lambda k: None if None in g(k) else median(g(k))
        base = data.get("main", {})
        loss = [100 * (base[i][("warm", light, E_)]["fps"] - r[("warm", light, E_)]["fps"]) / base[i][("warm", light, E_)]["fps"] for i, r in rs.items() if i in base and ("warm", light, E_) in base[i]]
        print("|", " | ".join([light, name, ",".join(map(str, rs)), f(md("fps")), (f(median(loss)) + " (" + " ".join(map(f, loss)) + ")") if loss else "-", str(min(g("floor"))), f(md("p95"), 2), f(md("p99")), f(max(g("max"))), f"{sum(g('stalls'))}/{sum(g('stalls','first'))}", f(md("gpuMean")) + "/" + f(md("gpuP95")), f(md("cpuMean")), f(md("scale"), 3), f(md("pixels") / 1e6, 2), str(max(g("calls"))), str(max(g("triangles")))]), "|")
print("\nWarm budget misses (standard, any section/route) and section losses over 5%:")
for name in ORDER:
    for (ph, light, s) in next(iter(data.get(name, {0: {}}).values())):
        vals = [r[(ph, light, s)] for r in data[name].values() if (ph, light, s) in r]
        if ph == "first":
            if any(v["stalls"] for v in vals): print("first-stall", name, light, s, [v["stalls"] for v in vals], [round(v["max"]) for v in vals])
            continue
        miss = R.budget_misses(vals, R.LIMITS)
        if miss: print("MISS", name, light, s, {k: (r, [round(v[k], 2) for v in vals]) for k, r in miss.items()})
        ls = [100 * (data["main"][i][(ph, light, s)]["fps"] - r[(ph, light, s)]["fps"]) / data["main"][i][(ph, light, s)]["fps"] for i, r in data[name].items() if (ph, light, s) in r and (ph, light, s) in data.get("main", {}).get(i, {})]
        if ls and median(ls) > 5: print("loss>5", name, light, s, [round(x, 1) for x in ls])
