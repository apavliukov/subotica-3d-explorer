import json,sys,glob,os
for f in sorted(glob.glob(sys.argv[1]+"/*.json")):
    d=json.load(open(f)); n=os.path.basename(f)[:-5]
    if n.startswith("switch"):
        l=d["load"]; r=l["ready"]
        print(n,"ready",round(r),"idle-after-ready gaps",sorted((round(g) for t,g in l["first"] if t>r),reverse=True)[:4],"| T",[(x["time"],round(x["max"])) for x in d["rows"]],"|",{k:(round(v) if isinstance(v,(int,float)) else v) for k,v in l.items() if k not in("first","tasks","ready")},d["errors"])
    elif n.startswith("early"):
        p=d["pressed"]; print(n,"ready",round(d["ready"]),"pressed",round(p),"gaps after press",[(round(t-p),round(g)) for t,g in sorted((x for x in d["first"] if x[0]>p),key=lambda x:-x[1])[:4]])
