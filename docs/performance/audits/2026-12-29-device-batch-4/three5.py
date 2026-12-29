"""three5.py DIR: FPS of main, clouds and all by round, dusk and night, with the paired loss against main."""
import json,sys,glob,os
from statistics import median,mean
D={}
for f in glob.glob(sys.argv[1]+"/*-*-?.json"):
    k,b,i=os.path.basename(f)[:-5].split("-")
    if k not in("classic","features"): continue
    n={}
    for r in json.load(open(f))["runs"]:
        w=n.get(r["time"],0); n[r["time"]]=w+1
        if r["time"] not in("dusk","night"): continue
        c=r["columns"]; rows=[dict(zip(c,x)) for x in r["rows"]]
        for s in range(len(r["stageNames"])+1):
            g=[x["interval"] for x in rows if x["interval"] and (s==len(r["stageNames"]) or x["stage"]==s)]
            name=(r["stageNames"]+["Entire route"])[s]
            D.setdefault((k,r["time"],"warm" if w else "first",name),{}).setdefault(b,{})[int(i)]=1000*len(g)/sum(g)
for key,b in sorted(D.items(),key=lambda x:(x[0][0],x[0][2])):
    L=lambda n:[round(100*(b["main"][i]-b[n][i])/b["main"][i],1) for i in sorted(b[n])]
    a,c=L("all"),L("clouds")
    print(f"{key[1]:5} {key[2]:5} {key[3]:30}",*(f"{n} {[round(b[n][i],1) for i in sorted(b[n])]}" for n in("main","clouds","all")),f"| loss all med {median(a):.1f} mean {mean(a):.1f} {a} clouds {c}","<<<" if median(a)>5 else "")
