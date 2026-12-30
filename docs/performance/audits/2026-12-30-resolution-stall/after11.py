"""after11.py DIR: the longest frame interval near every resolution step, by its distance in frames from the step, and what a step costs in total.

gaps.py looks only at the interval right after the step. Interval i ends at frame i; frame 0 is the first at the new scale."""
import json, sys
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median
WINDOW = range(-3, 9)
D = defaultdict(lambda: dict(worst=[], lost=[], where=Counter(), at=defaultdict(list), cpu=defaultdict(list), far=0, steps=0))
for p in sorted(Path(sys.argv[1]).glob("*.json")):
    k, n, i = p.stem.split("-")
    for run in json.loads(p.read_text())["runs"]:
        rows = [dict(zip(run["columns"], r)) for r in run["rows"]]
        e = D[k, n, "noon" if run["time"] == "noon" else "effects"]; near = set()
        for s in range(1, len(rows)):
            if rows[s]["scale"] == rows[s - 1]["scale"]: continue
            e["steps"] += 1
            w = {o: rows[s + o]["interval"] or 0 for o in WINDOW if 0 < s + o < len(rows)}
            near.update(s + o for o in w)
            for o, v in w.items(): e["at"][o].append(v); e["cpu"][o].append(rows[s + o]["cpu"])
            o = max(w, key=w.get); e["worst"].append(w[o])
            if w[o] >= 50: e["where"][o] += 1
            e["lost"].append(sum(max(0, v - 16.7) for o, v in w.items() if o >= 0))
        e["far"] += sum((r["interval"] or 0) >= 50 for j, r in enumerate(rows) if j not in near)
for key, e in D.items():
    if not e["steps"]: print(*key, "no steps, intervals >= 50 ms:", e["far"]); continue
    q = lambda v, x: sorted(v)[min(len(v) - 1, int(len(v) * x))]
    print(*key, f"steps {e['steps']} longest near a step: median {median(e['worst']):.1f} p90 {q(e['worst'], .9):.1f} max {max(e['worst']):.1f}, >=50: {sum(v >= 50 for v in e['worst'])}, >=67: {sum(v >= 66 for v in e['worst'])}, >=95: {sum(v >= 95 for v in e['worst'])}; at offsets {dict(sorted(e['where'].items()))}; time over 16.7 ms in frames 0..8 median {median(e['lost']):.0f}; intervals >= 50 ms away from steps {e['far']}")
    print("   mean interval by offset", {o: round(sum(v) / len(v), 1) for o, v in sorted(e["at"].items())}, "JS", {o: round(sum(v) / len(v), 1) for o, v in sorted(e["cpu"].items())})
