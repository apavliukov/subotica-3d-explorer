import json,sys
from pathlib import Path
from statistics import median
sys.path.insert(0,"scripts/performance"); import benchmark_report as R
F=("Kiosks, standing","Kiosks to musician","Musician to restorer","Wedding, standing","Balloon, standing","Korzo")
R.ROUTES["features-v0"]=(F,44673.9)
d=Path(sys.argv[1]); screen=sys.argv[2]; lim=R.LIMITS if screen=="full" else R.COMPATIBILITY
D={}
for p in sorted(d.glob("*.json")):
    if p.stem=="manifest": continue
    kind,b,i=p.stem.split("-"); prof=json.loads(p.read_text())
    for k,run in enumerate(prof["runs"]):
        m,_=R.route_metrics(prof["environment"],run,"adaptive",screen,run["route"],run["time"])
    
        for s,v in m.items(): D.setdefault((kind,run["time"],s,("first","warm")[k%2]),{}).setdefault(b,{})[int(i)]=v
g=lambda x,n=1:"?" if x is None else f"{x:.{n}f}"
for (kind,li,s,ph),bs in D.items():
    if ph=="first":
        for b,r in bs.items():
            if any(v["stalls"] for v in r.values()): print("FIRST STALL",kind,li,s,b,{i:(v["stalls"],round(v["max"])) for i,v in r.items()})
        continue
    for b,r in bs.items():
        v=list(r.values()); md=lambda k: None if any(x[k] is None for x in v) else median(x[k] for x in v)
        ls=[100*(bs["main"][i]["fps"]-x["fps"])/bs["main"][i]["fps"] for i,x in r.items() if i in bs.get("main",{})] if b!="main" else []
        miss=R.budget_misses(v,lim)
        print(f"{kind:13} {li:6} {s:30} {b:5} n{len(v)} fps {g(md('fps'))} floor {min(x['floor'] for x in v)} p95 {g(md('p95'),2)} max {g(max(x['max'] for x in v))} gpu {g(md('gpuMean'))}/{g(md('gpuP95'))} cpu {g(md('cpuMean'))} scale {g(md('scale'),3)} Mpx {g(md('pixels')/1e6,2)} tris {max(x['triangles'] for x in v)}", "loss",[round(x,1) for x in ls], "MISS "+str(miss) if miss else "")
