"""Cause of the loss in the opening view. After patch9.py: adds the opening-v1 route to main, all and copies of all without the sculptures or the cars."""
import sys
S = sys.argv[1]
def edit(f, a, b):
    s = open(f).read(); assert s.count(a) == 1, (f, s.count(a), a); open(f, "w").write(s.replace(a, b))
for n in ("main", "all", "nosculptures", "nocars"):
    d = f"{S}/src10/{n}/site/src/"
    edit(d + "profile/tour.js", "export const PLACES_TOUR = [", "export const OPENING_TOUR = [\n    { name: 'Opening view, standing', at: [-28.26, -55.83], look: [-20.06, -26.99], seconds: 12 },\n];\n/** @type {any[]} */\nexport const PLACES_TOUR = [")
    edit(d + "profile/profiler.js", "CIRCLE_TOUR, PLACES_TOUR }", "CIRCLE_TOUR, PLACES_TOUR, OPENING_TOUR }")
    edit(d + "profile/profiler.js", "{ places: PLACES_TOUR,", "{ opening: OPENING_TOUR, places: PLACES_TOUR,")
    edit(d + "profile/profiler.js", "({ places: 'places-v1',", "({ opening: 'opening-v1', places: 'places-v1',")
edit(f"{S}/src10/nosculptures/site/src/buildings/library.js", "    if (mesh) addSculptures(mesh.geometry, outline[8], outline[0]);\n", "")
edit(f"{S}/src10/nocars/site/src/environment/parked-cars.js", "    const cars = parkedCars\n", "    const cars = parkedCars.slice(0, 0)\n")
