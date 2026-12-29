"""1.1.1 (all) and 1.0.0 (main): adds the features-v3 route and a lights parameter, and draws the finds in the automatic walk."""
import sys
def edit(f, *rs):
    s = open(f).read()
    for a, b in rs:
        assert s.count(a) == 1, (f, s.count(a), a)
        s = s.replace(a, b)
    open(f, "w").write(s)
for n in ("main", "all"):
    d = f"{sys.argv[1]}/src8/{n}/site/src/"
    with open(d + "profile/tour.js", "a") as f: f.write("""
/** @type {(Stand | Leg)[]} */
export const FEATURES_TOUR = [
    { name: 'Wedding and band, standing', at: [-27, -31], look: [-20, -26], seconds: 7 },
    { name: 'Passers-by at the fountain', at: [-29, -44], look: [-10, -47], seconds: 5 },
    { name: 'Selfie, standing', at: [4, -72], look: [0, -77], seconds: 5 },
    { name: 'Tour group, standing', at: [56, -29], look: [51, -33], seconds: 5 },
    { name: 'Cyclists and musicians', along: [[60, -30], [45, -65], [21, -56], [3, -70], [-9, -47], [-16, -36]] },
    { name: 'West sky over the fountain', at: [-28.26, -55.83], look: [-60, -55.83], pitch: 0.15, seconds: 5 },
    { name: 'Straight up', at: [-28.26, -55.83], look: [-60, -55.83], pitch: 1.45, seconds: 5 },
];
""")
    edit(d + "profile/profiler.js",
        ("import { createTourPath, DETAIL_TOUR }", "import { createTourPath, DETAIL_TOUR, FEATURES_TOUR }"),
        ("createTourPath(detail ? DETAIL_TOUR : undefined)", "createTourPath(options.get('route') === 'features' ? FEATURES_TOUR : detail ? DETAIL_TOUR : undefined)"),
        ("(detail ? 'detail-v1' : 'classic-v1')", "(options.get('route') === 'features' ? 'features-v3' : detail ? 'detail-v1' : 'classic-v1')"),
        ("const lights = traceNoon || thermal ? ['noon'] : READY_TIMES;", "const lights = options.get('lights')?.split(',') ?? (traceNoon || thermal ? ['noon'] : READY_TIMES);"))
    if n == "all": edit(d + "main.js",
        ("        const moving =\n", "        const touring = Boolean(flight) && new URLSearchParams(location.search).get('profile') === '1';\n        const moving =\n"),
        ("const exploring = (walks || placeCard.open) && !flight && !document.hidden;", "const exploring = (((walks || placeCard.open) && !flight) || touring) && !document.hidden;"),
        ("if (walks && !flight && !document.hidden && !presets.cinema) {", "if (((walks && !flight) || touring) && !document.hidden && !presets.cinema) {"))
