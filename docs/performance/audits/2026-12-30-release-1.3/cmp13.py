"""cmp13.py DIR [-v]: 1.2.0 (main) against 1.3 (all) by section; flakes against all. Only the warm pass and the first pass, by round."""
import json, sys
from pathlib import Path
from statistics import median
sys.path.insert(0, "scripts/performance"); import benchmark_report as R
W = ("Main front, standing", "Along the main front", "Republic Square trees, standing", "Under the trees", "City model and Biro, standing", "Theatre fir, standing", "Hanging year, standing", "Library, standing")
R.ROUTES["winter-v1"] = (W, 44600)
R.ROUTES["classic-v1"] = (R.STAGES, 50200)
D = {}
for p in sorted(Path(sys.argv[1]).glob("*-*-?.json")):
    kind, b, i = p.stem.split("-")
    if kind not in ("classic", "winter", "autumn", "flakes"): continue
    prof = json.loads(p.read_text()); seen = {}
    if kind == "flakes": kind, b = "winter", "flakes"
    for run in prof["runs"]:
        w = seen.get(run["time"], 0); seen[run["time"]] = w + 1
        m, _ = R.route_metrics(prof["environment"], run, "adaptive", "full", run["route"], run["time"])
        for s, v in m.items(): D.setdefault((kind, run["time"], w, s), {}).setdefault(b, {})[int(i)] = v
def show(k, t, w, s, name, x, y):
    I = sorted(set(x) & set(y)); q = lambda n, key: [n[i][key] for i in I]
    L = [100 * (a - b) / a for a, b in zip(q(x, "fps"), q(y, "fps"))]
    r = lambda v: [round(z, 1) for z in v]; med = lambda n, key: median(q(n, key))
    print(f"{name} {k:7} {t:6} {'warm ' if w else 'first'} {s:32} fps {med(x,'fps'):.1f}->{med(y,'fps'):.1f} loss {median(L):.1f} {r(L)} | floor {min(q(x,'floor'))}->{min(q(y,'floor'))} p95 {max(q(y,'p95')):.1f} gpu {med(x,'gpuMean'):.1f}->{med(y,'gpuMean'):.1f} cpu {med(x,'cpuMean'):.1f}->{med(y,'cpuMean'):.1f} max {max(q(y,'cpuMean')):.1f} scale {med(x,'scale'):.2f}->{med(y,'scale'):.2f} gaps {sum(q(x,'stalls'))}->{sum(q(y,'stalls'))} longest {max(q(x,'max')):.0f}->{max(q(y,'max')):.0f} fps {r(q(x,'fps'))} -> {r(q(y,'fps'))}", "<<<" if median(L) > 5 else "")
for name, x, y in (("1.3", "main", "all"), ("snowfall", "all", "flakes")):
    for (k, t, w, s), b in sorted(D.items(), key=lambda z: (-z[0][2], z[0][0], z[0][1])):
        if x in b and y in b: show(k, t, w, s, name, b[x], b[y])
