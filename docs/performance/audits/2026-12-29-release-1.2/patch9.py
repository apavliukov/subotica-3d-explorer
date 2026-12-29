"""1.2 (all) and 1.1.1 (main): adds the places-v1 and circle-v1 routes and a lights parameter, and draws the finds in the automatic walk."""
import sys
def edit(f, *rs):
    s = open(f).read()
    for a, b in rs:
        assert s.count(a) == 1, (f, s.count(a), a)
        s = s.replace(a, b)
    open(f, "w").write(s)
for n in ("main", "all"):
    d = f"{sys.argv[1]}/src9/{n}/site/src/"
    edit(d + "profile/tour.js", ("...(stage.pitch ? { pitch: stage.pitch } : {}) })", "...(stage.pitch ? { pitch: stage.pitch } : {}), y: stage.y })"))
    with open(d + "profile/tour.js", "a") as f: f.write("""
/** @type {any[]} */
export const CIRCLE_TOUR = [
    { name: 'Approach to the circle', along: [[60, -36], [54, -48], [53, -58]], look: [52, -77], speed: 4 },
    { name: 'Circle from above', at: [60, -41], look: [52, -61], y: 35, pitch: -0.95, seconds: 4 },
    { name: 'Biro, standing', at: [23.7, -64.5], look: [13.59, -68.21], seconds: 5 },
];
/** @type {any[]} */
export const PLACES_TOUR = [
    ...CIRCLE_TOUR,
    { name: 'Holy Trinity, standing', at: [-74, -54], look: [-78.24, -63.98], pitch: 0.2, seconds: 5 },
    { name: 'Reaper, standing', at: [-105.5, -23.5], look: [-102.71, -21.43], seconds: 4 },
    { name: 'Reaper, turned to City Hall', at: [-105.5, -23.5], look: [-20, -20], seconds: 5 },
    { name: 'Approach to the library', along: [[112, 0], [133, 12]], look: [138.2, 21.1], speed: 4 },
    { name: 'Library, standing', at: [133, 12], look: [138.2, 21.1], pitch: 0.22, seconds: 5 },
    { name: 'Car park, standing', at: [50, 8], look: [34, 23], seconds: 5 },
];
""")
    edit(d + "profile/profiler.js",
        ("import { createTourPath, DETAIL_TOUR }", "import { createTourPath, DETAIL_TOUR, CIRCLE_TOUR, PLACES_TOUR }"),
        ("createTourPath(detail ? DETAIL_TOUR : undefined)", "createTourPath({ places: PLACES_TOUR, circle: CIRCLE_TOUR }[options.get('route')] ?? (detail ? DETAIL_TOUR : undefined))"),
        ("(detail ? 'detail-v1' : 'classic-v1')", "({ places: 'places-v1', circle: 'circle-v1' }[options.get('route')] ?? (detail ? 'detail-v1' : 'classic-v1'))"),
        ("camera.position.set(x, EYE_HEIGHT, z);", "camera.position.set(x, pose.y ?? EYE_HEIGHT, z);"),
        ("const lights = traceNoon || thermal ? ['noon'] : READY_TIMES;", "const lights = options.get('lights')?.split(',') ?? (traceNoon || thermal ? ['noon'] : READY_TIMES);"))
    edit(d + "main.js",
        ("        const moving =\n", "        const touring = Boolean(flight) && new URLSearchParams(location.search).get('profile') === '1';\n        const moving =\n"),
        ("const exploring = (walks || placeCard.open) && !flight && !document.hidden;", "const exploring = (((walks || placeCard.open) && !flight) || touring) && !document.hidden;"),
        ("if (walks && !flight && !document.hidden && !presets.cinema) {", "if (((walks && !flight) || touring) && !document.hidden && !presets.cinema) {"))
