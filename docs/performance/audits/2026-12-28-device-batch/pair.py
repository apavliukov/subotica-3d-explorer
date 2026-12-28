import json,sys,shutil,hashlib,subprocess
from pathlib import Path
sys.path.insert(0,"scripts/performance"); from benchmark_report import report
src=Path("build/bench/20261228-iris-series"); B=Path(sys.argv[1])
rev={"night":"344f2197efcb9446a0b7152ce012e02e121d6923","fair":"e8677b887ff6fc2dafe1197c242cc64be3e051be","seasons":"c722f288d30c254755015ea5cfe8f17508e1845f","finds":"0a76ee9e296bd21ca0fb094ff362005f0a4d3ea8","all":"trial merge of 0a76ee9 + 344f219 + e8677b8"}
cond={e["file"]:e for e in map(json.loads,(src/"conditions.jsonl").open())}
def bundles(n): return {p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted((B/n/"assets").glob("*.js"))}
for n,r in rev.items():
    d=src/f"pair-{n}"; d.mkdir(exist_ok=True); runs=[]
    for i in (1,2,3):
        for side,b in (("control","main"),("candidate",n)):
            f=f"adaptive-{i}-{b}.json"; g=f"full-adaptive-{i}-{side}.json"; shutil.copyfile(src/f,d/g)
            runs.append({"file":g,"source":f,"before":cond[f]["before"],"after":cond[f]["after"]})
    runs.sort(key=lambda x:x["before"]["time"])
    json.dump({"note":"Interleaved series, the control recordings are shared by all five candidates","control":"934f001a6bcc056342228b21255cc97891010b02","candidate":r,"dirty":False,"scene":hashlib.sha256(Path("site/public/scene.json").read_bytes()).hexdigest(),"route":"classic-v1","pairs":3,"modes":["adaptive"],"screens":["full"],"device":"iris","budget":"standard","bundles":{"control":bundles("main"),"candidate":bundles(n)},"runs":runs},open(d/"manifest.json","w"),indent=2)
    print(n,"exit",report(d))
    for x in json.load(open(d/"report.json")):
        if x["regressions"]: print("  REG",x["phase"],x["light"],x["stage"],{k:[round(v,3) for v in x["values"][k]] for k in x["regressions"]})
        if x["phase"]=="warm" and x["fpsLossPercent"]>3: print("  loss",x["light"],x["stage"],round(x["fpsLossPercent"],1))
