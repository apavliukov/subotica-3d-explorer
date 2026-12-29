"""open10.py DIR: the opening view by build and round."""
import json, sys
from pathlib import Path
from statistics import median
D = {}
for p in sorted(Path(sys.argv[1]).glob("opening-*.json")):
    _, b, i = p.stem.split("-")
    for k, r in enumerate(json.loads(p.read_text())["runs"]):
        rows = [dict(zip(r["columns"], x)) for x in r["rows"]][1:]
        s = r["stages"][0]
        D.setdefault(k, {}).setdefault(b, {})[int(i)] = dict(fps=1000 * len(rows) / sum(x["interval"] for x in rows), gpu=s["gpuMean"], cpu=s["cpuMean"], mp=s["megapixels"], tris=median(x["triangles"] for x in rows), calls=median(x["calls"] for x in rows), gaps=s["stalls"])
for k, bs in D.items():
    for b, q in bs.items():
        v = lambda key, n=1: [round(q[i][key], n) for i in sorted(q)]
        loss = [round(100 * (1 - q[i]["fps"] / bs["main"][i]["fps"]), 1) for i in sorted(q)]
        print(f"{'warm ' if k else 'first'} {b:13} fps {median(v('fps')):.1f} {v('fps')} loss {median(loss):.1f} {loss} gpu {median(v('gpu')):.1f} {v('gpu')} cpu {median(v('cpu')):.1f} mp {v('mp')} calls {median(v('calls')):.0f} tris {median(v('tris')):.0f} gaps {sum(v('gaps'))}")
