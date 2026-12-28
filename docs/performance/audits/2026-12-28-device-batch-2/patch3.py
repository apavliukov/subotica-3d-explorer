import sys
for n in ("main","all"):
    d=f"{sys.argv[1]}/src3-{n}/site/src/"
    t=open(d+"profile/tour.js").read()
    a="    { name: 'Korzo', along: [[78, -63], [110, -69.5], [140, -75]] },\n"
    assert t.count(a)==1
    t=t.replace(a,"    { name: 'Cat, standing', at: [-78.5, -83.7], look: [-80.28, -86.34], seconds: 4 },\n    { name: 'Glove, standing', at: [-45.55, -18.92], look: [-46.24, -19.88], seconds: 4 },\n"+a)
    open(d+"profile/tour.js","w").write(t)
    p=open(d+"profile/profiler.js").read(); assert "features-v0" in p
    open(d+"profile/profiler.js","w").write(p.replace("features-v0","features-v1"))
d=f"{sys.argv[1]}/src3-all/site/src/main.js"; s=open(d).read()
def r(a,b):
    global s
    assert s.count(a)==1,a
    s=s.replace(a,b)
r("        const moving =\n","        const touring = Boolean(flight) && new URLSearchParams(location.search).get('profile') === '1';\n        const moving =\n")
r("const exploring = walks && !flight && !document.hidden;","const exploring = ((walks && !flight) || touring) && !document.hidden;")
r("if (walks && finds?.markers","if ((walks || touring) && finds?.markers")
r("            walks &&\n            !flight &&\n            !photographing","            ((walks && !flight) || touring) &&\n            !photographing")
open(d,"w").write(s)
