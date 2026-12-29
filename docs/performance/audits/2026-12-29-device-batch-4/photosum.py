"""photosum.py DIR: gaps in photo mode, and how much a picture saved right after a change differs from one at rest."""
import json,sys,glob,os
from PIL import Image,ImageChops
for f in sorted(glob.glob(sys.argv[1]+"/*-*-?.json")):
    d=json.load(open(f)); print(os.path.basename(f)[:-5],d["environment"]["viewport"],"draws at rest",d["restDraws"],"errors",d["errors"])
    for r in d["rows"]: print("   turn",r["turn"],f"{r['light']:7}","longest",r["max"],"ms, over 100:",r["over100"],"frames",r["drawn"],"until",r["seconds"],"s")
    for r in d["saves"]: print("   save",r["name"],r.get("light",""),"longest",r["max"],"ms, file after",r["ready"],"ms, frames",r["drawn"])
    q=d["quick"]; print("   quick changes longest",q["max"],"frames",q["drawn"],"until",q["seconds"],"s")
    for i in "12":
        a,b=[Image.open(f[:-5]+f"-{n}{i}.png").convert("RGB") for n in("fresh","rest")]
        h=ImageChops.difference(a,b).convert("L").histogram(); print("   picture",i,a.size,"differs in",round(100*sum(h[9:])/sum(h),3),"% of pixels")
