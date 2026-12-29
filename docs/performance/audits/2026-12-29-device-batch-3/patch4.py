"""Batch 3: adds the features-v2 route and a lights parameter, and draws the finds in the automatic walk."""
import sys
def edit(f, *rs):
    s = open(f).read()
    for a, b in rs:
        assert s.count(a) == 1, (f, s.count(a), a)
        s = s.replace(a, b)
    open(f, "w").write(s)
for n in ("main", "all"):
    d = f"{sys.argv[1]}/src4-{n}/site/src/"
    with open(d + "profile/tour.js", "a") as f: f.write("""
/** @type {(Stand | Leg)[]} */
export const FEATURES_TOUR = [
    { name: 'Band, standing', at: [-26, -29], look: [-23.6, -25], seconds: 10 },
    { name: 'Kiosks, standing', at: [71, 0.8], look: [66.8, 4.1], seconds: 4 },
    { name: 'Signs by New Fountain', at: [72, -32], look: [90, -43], seconds: 5 },
    { name: 'Cyclists and musicians', along: [[60, -30], [45, -65], [21, -56], [3, -70], [-9, -47], [-16, -36]] },
    { name: 'Balloon, standing', at: [-53, -76], look: [-53, -72], seconds: 4 },
    { name: 'West sky over the fountain', at: [-28.26, -55.83], look: [-60, -55.83], pitch: 0.15, seconds: 5 },
    { name: 'Straight up', at: [-28.26, -55.83], look: [-60, -55.83], pitch: 1.45, seconds: 5 },
];
""")
    edit(d + "profile/profiler.js",
        ("import { createTourPath, DETAIL_TOUR }", "import { createTourPath, DETAIL_TOUR, FEATURES_TOUR }"),
        ("createTourPath(detail ? DETAIL_TOUR : undefined)", "createTourPath(options.get('route') === 'features' ? FEATURES_TOUR : detail ? DETAIL_TOUR : undefined)"),
        ("(detail ? 'detail-v1' : 'classic-v1')", "(options.get('route') === 'features' ? 'features-v2' : detail ? 'detail-v1' : 'classic-v1')"),
        ("const lights = traceNoon || thermal ? ['noon'] : READY_TIMES;", "const lights = options.get('lights')?.split(',') ?? (traceNoon || thermal ? ['noon'] : READY_TIMES);"))
edit(f"{sys.argv[1]}/src4-all/site/src/main.js",
    ("        const moving =\n", "        const touring = Boolean(flight) && new URLSearchParams(location.search).get('profile') === '1';\n        const moving =\n"),
    ("const exploring = (walks || placeCard.open) && !flight && !document.hidden;", "const exploring = (((walks || placeCard.open) && !flight) || touring) && !document.hidden;"),
    ("            walks &&\n            !flight &&\n            !photographing", "            ((walks && !flight) || touring) &&\n            !photographing"),
    ("(lock.isLocked || gamepadUsed)\n", "(lock.isLocked || gamepadUsed || touring)\n"))
