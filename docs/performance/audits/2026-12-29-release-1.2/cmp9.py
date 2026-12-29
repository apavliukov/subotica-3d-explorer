"""cmp9.py DIR full|window: 1.1.1 (main) against 1.2 (all) by section, with every round's FPS and the mean megapixels."""
import json, sys
from pathlib import Path
from statistics import median
sys.path.insert(0, "scripts/performance"); import benchmark_report as R
CIRCLE = ("Approach to the circle", "Circle from above", "Biro, standing")
R.ROUTES["circle-v1"] = (CIRCLE, 14866)
R.ROUTES["places-v1"] = (CIRCLE + ("Holy Trinity, standing", "Reaper, standing", "Reaper, turned to City Hall", "Approach to the library", "Library, standing", "Car park, standing"), 44900)
D = {}
for p in sorted(Path(sys.argv[1]).glob("*-*-?.json")):
    kind, b, i = p.stem.split("-"); prof = json.loads(p.read_text()); seen = {}
    if kind not in ("classic", "places", "autumn"): continue
    for run in prof["runs"]:
        w = seen.get(run["time"], 0); seen[run["time"]] = w + 1
        m, _ = R.route_metrics(prof["environment"], run, "adaptive", sys.argv[2], run["route"], run["time"])
        mp = {s["stage"]: s["megapixels"] for s in run["stages"]}
        for s, v in m.items(): D.setdefault((kind, run["time"], w, s), {}).setdefault(b, {})[int(i)] = {**v, "mp": mp.get(s)}
for (k, t, w, s), b in D.items():
    if set(b) != {"main", "all"}: continue
    I = sorted(b["main"]); q = lambda n, k: [b[n][i][k] for i in I]
    L = [100 * (x - y) / x for x, y in zip(q("main", "fps"), q("all", "fps"))]
    r = lambda v: [None if x is None else round(x, 1) for x in v]
    print(f"{k:7} {t:6} {'warm ' if w else 'first'} {s:30} fps {median(q('main','fps')):.1f}->{median(q('all','fps')):.1f} loss median {median(L):.1f} {r(L)} | floor {min(q('main','floor'))}->{min(q('all','floor'))} p95 {max(q('all','p95')):.1f} gpu {median(q('main','gpuMean')):.1f}->{median(q('all','gpuMean')):.1f} cpu {median(q('main','cpuMean')):.1f}->{median(q('all','cpuMean')):.1f} max {max(q('all','cpuMean')):.1f} gaps {sum(x['stalls'] for x in b['main'].values())}->{sum(x['stalls'] for x in b['all'].values())} | fps {r(q('main','fps'))} -> {r(q('all','fps'))} mp {r(q('main','mp'))} -> {r(q('all','mp'))}", "<<<" if median(L) > 5 else "")
