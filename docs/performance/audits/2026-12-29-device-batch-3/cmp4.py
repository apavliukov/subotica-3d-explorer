import json,sys
from pathlib import Path
from statistics import median
sys.path.insert(0,"scripts/performance"); import benchmark_report as R
F=("Kiosks, standing","Kiosks to musician","Musician to restorer","Wedding, standing","Balloon, standing","Cat, standing","Glove, standing","Korzo")
R.ROUTES["features-v2"]=(("Band, standing","Kiosks, standing","Signs by New Fountain","Cyclists and musicians","Balloon, standing","West sky over the fountain","Straight up"),48686.9)
d=Path(sys.argv[1]);scr=sys.argv[2];D={}
for p in sorted(d.glob("*.json")):
    kind,b,i=p.stem.split("-");prof=json.loads(p.read_text())
    for k,run in enumerate(prof["runs"]):
        m,_=R.route_metrics(prof["environment"],run,"adaptive",scr,run["route"],run["time"])
        for s,v in m.items():D.setdefault((kind,run["time"],s,k%2),{}).setdefault(b,{})[int(i)]=v
for (k,t,s,w),bs in D.items():
    a,m=bs["all"],bs["main"]; I=sorted(set(a)&set(m))
    L=[100*(m[i]["fps"]-a[i]["fps"])/m[i]["fps"] for i in I]
    st=[sum(x["stalls"] for x in q.values()) for q in(m,a)]
    q=lambda r,key:"?" if r[I[0]][key] is None else f"{median(r[i][key] for i in I):.1f}"
    print(f"{k:8} {t:6} {'warm ' if w else 'first'} {s:29} fps {q(m,'fps')}->{q(a,'fps')} floor {min(m[i]['floor'] for i in I)}->{min(a[i]['floor'] for i in I)} gpu {q(m,'gpuMean')}->{q(a,'gpuMean')} cpu {q(m,'cpuMean')}->{q(a,'cpuMean')} cpumax {max(a[i]['cpuMean'] for i in I):.1f} stalls {st[0]}->{st[1]} loss med {median(L):.1f} {[round(x,1) for x in L]}", "<<<" if median(L)>5 else "")
