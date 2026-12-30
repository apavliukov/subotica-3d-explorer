"""opening13.py DIR: issue 25. GPU time and FPS of the opening view with the figures always drawn, by the 150 m rule and without them, by round."""
import glob, json, sys
from collections import defaultdict
from statistics import mean, median
o = defaultdict(dict)
for f in sorted(glob.glob(sys.argv[1] + "/opening-*.json")):
    _, b, i = f.split("/")[-1][:-5].split("-")
    for k, r in enumerate(json.load(open(f))["runs"]):
        rows = [dict(zip(r["columns"], x)) for x in r["rows"]][1:]
        o[k, b][int(i)] = (mean(x["gpu"] for x in rows if x["gpu"] is not None), 1000 * len(rows) / sum(x["interval"] for x in rows), median(x["triangles"] for x in rows), median(x["calls"] for x in rows))
for k in (0, 1):
    for b in ("allfar", "all", "nofigures"):
        q = o[k, b]; v = lambda n, d: [round(q[i][n], d) for i in sorted(q)]
        print("warm " if k else "first", f"{b:9} GPU {median(v(0, 2)):.2f} {v(0, 2)} fps {median(v(1, 1)):.1f} {v(1, 1)} triangles {q[1][2]:.0f} calls {q[1][3]:.0f}")
    for b in ("all", "nofigures"):
        d = [o[k, "allfar"][i][0] - o[k, b][i][0] for i in sorted(o[k, b])]
        print(f"      {b}: GPU ms saved against allfar {[round(x, 2) for x in d]} median {median(d):.2f}, lower in {sum(x > 0 for x in d)} of {len(d)}")
