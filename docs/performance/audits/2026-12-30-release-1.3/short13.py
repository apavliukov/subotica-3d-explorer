"""short13.py FILE...: stages of each recording, season and light switches, and gaps after an immediate start."""
import json, sys
for f in sys.argv[1:]:
    d = json.load(open(f)); print(f.split("/")[-1])
    for k, r in enumerate(d["runs"]):
        rows = [dict(zip(r["columns"], x)) for x in r["rows"]]
        gaps = [(round(x["t"]), round(x["interval"]), r["stageNames"][x["stage"]]) for x in rows if (x["interval"] or 0) > 50]
        print("  ", r["time"], "warm" if k % 2 else "first", "scale", round(sum(x["scale"] for x in rows) / len(rows), 2), " | ".join(f"{s['stage'][:22]} {s['fps']} p95 {s['p95']} gpu {s['gpuMean']} cpu {s['cpuMean']}" for s in r["stages"]), "over 50 ms:", gaps)
    if "rows" in d: print("  ", [(x.get("key") or "t", x.get("season") or x.get("time"), round(x["max"]), x["over100"]) for x in d["rows"]], d["errors"], {k: v for k, v in d["load"].items() if k in ("welcomeDraws", "afterSwitchDraws", "walkDraws", "pauseDraws")})
    if "pressed" in d: print("  ready", round(d["ready"]), "pressed", round(d["pressed"]), "figures there", d.get("complete") and round(d["complete"]), "longest gaps after the press", sorted(((round(g), round(t)) for t, g in d["first"] if t > d["pressed"]), reverse=True)[:4], "from the first second", sorted(((round(g), round(t)) for t, g in d["first"]), reverse=True)[:4])
