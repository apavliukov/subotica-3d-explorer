"""1.2.0 (main) and 1.3 (all): the winter-v1 and opening-v1 routes, a lights parameter and falling snow for the automatic walk, and the finds drawn in it.
allfar and nofigures are copies of all for issue 25. patch13.py DIR, on temporary clones only."""
import math, shutil, sys
from pathlib import Path
D = Path(sys.argv[1])
def edit(f, *rs):
    s = f.read_text()
    for a, b in rs:
        assert s.count(a) == 1, (f, s.count(a), a)
        s = s.replace(a, b)
    f.write_text(s)
for n in ("main", "all"):
    d = D / n / "site/src"
    edit(d / "profile/tour.js", ("...(stage.pitch ? { pitch: stage.pitch } : {}) })", "...(stage.pitch ? { pitch: stage.pitch } : {}) })"))
    if n == "main": edit(d / "profile/tour.js", ("[-8, -48],", "[-8, -46],"))
    with (d / "profile/tour.js").open("a") as f: f.write("""
/** @type {any[]} */
export const OPENING_TOUR = [
    { name: 'Opening view, standing', at: [-28.26, -55.83], look: [-20.06, -26.99], seconds: 12 },
];
/** @type {any[]} */
export const WINTER_TOUR = [
    { name: 'Main front, standing', at: [-25, -28], look: [15, -59], seconds: 5 },
    { name: 'Along the main front', along: [[-25, -28], [10, -55]], speed: 5 },
    { name: 'Republic Square trees, standing', at: [-52, -97], look: [91, -54.6], seconds: 5 },
    { name: 'Under the trees', along: [[-52, -97], [0, -81.6]], speed: 8 },
    { name: 'City model and Biro, standing', at: [18, -64], look: [0, -73], seconds: 5 },
    { name: 'Theatre fir, standing', at: [78, -45], look: [91, -54.6], pitch: 0.15, seconds: 5 },
    { name: 'Hanging year, standing', at: [54, -64], look: [54, -92], seconds: 4 },
    { name: 'Library, standing', at: [133, 12], look: [138.2, 21.1], pitch: 0.22, seconds: 5 },
];
""")
    edit(d / "profile/profiler.js",
        ("import { createTourPath, DETAIL_TOUR }", "import { createTourPath, DETAIL_TOUR, OPENING_TOUR, WINTER_TOUR }"),
        ("createTourPath(detail ? DETAIL_TOUR : undefined)", "createTourPath({ opening: OPENING_TOUR, winter: WINTER_TOUR }[options.get('route')] ?? (detail ? DETAIL_TOUR : undefined))"),
        ("(detail ? 'detail-v1' : 'classic-v1')", "({ opening: 'opening-v1', winter: 'winter-v1' }[options.get('route')] ?? (detail ? 'detail-v1' : 'classic-v1'))"),
        ("const lights = traceNoon || thermal ? ['noon'] : READY_TIMES;", "const lights = options.get('lights')?.split(',') ?? (traceNoon || thermal ? ['noon'] : READY_TIMES);"))
    edit(d / "main.js",
        ("        const moving =\n", "        const touring = Boolean(flight) && new URLSearchParams(location.search).get('profile') === '1';\n        const moving =\n"),
        ("const exploring = (walks || placeCard.open) && !flight && !document.hidden;", "const exploring = (((walks || placeCard.open) && !flight) || touring) && !document.hidden;"),
        ("if (walks && !flight && !document.hidden && !presets.cinema) {", "if (((walks && !flight) || touring) && !document.hidden && !presets.cinema) {"))
main = D / "all/site/src/main.js"
edit(main, ("        const { createProfiler } = await import('./profile/profiler.js');\n", "        const { createProfiler } = await import('./profile/profiler.js');\n        if (query.get('flakes') === '1') snow.toggle();\n"))
for n, change in (("allfar", ("        range: 150,\n", "        range: Infinity,\n")), ("nofigures", ("(scene, onAdded = () => {}, models = MODELS)", "(scene, onAdded = () => {}, models = MODELS.slice(1))"))):
    shutil.copytree(D / "all/site", D / n / "site", ignore=shutil.ignore_patterns("node_modules"))
    edit(D / n / "site/src/render/lazy-models.js", change)
