import sys
d=sys.argv[1]+"/site/src/profile/"
t=open(d+"tour.js").read()
t+='''
// Measurement only: passes the kiosks, the finds and Korzo.
/** @type {(Stand | Leg)[]} */
export const FEATURES_TOUR = [
    { name: 'Kiosks, standing', at: [71, 0.8], look: [66.8, 4.1], seconds: 5 },
    { name: 'Kiosks to musician', along: [[71, 0.8], [66, -14], [57, -33], [45, -65]] },
    { name: 'Musician to restorer', along: [[45, -65], [21, -56], [3, -70], [-9, -47], [-16, -36]] },
    { name: 'Wedding, standing', at: [-17, -30], look: [-20, -26.7], seconds: 6 },
    { name: 'Balloon, standing', at: [-53, -76], look: [-53, -72], seconds: 6 },
    { name: 'Korzo', along: [[78, -63], [110, -69.5], [140, -75]] },
];
'''
open(d+"tour.js","w").write(t)
p=open(d+"profiler.js").read()
def r(a,b):
    global p
    assert p.count(a)==1,a
    p=p.replace(a,b)
r("import { createTourPath, DETAIL_TOUR }","import { createTourPath, DETAIL_TOUR, FEATURES_TOUR }")
r("createTourPath(detail ? DETAIL_TOUR : undefined)","createTourPath(options.get('route') === 'features' ? FEATURES_TOUR : detail ? DETAIL_TOUR : undefined)")
r("(detail ? 'detail-v1' : 'classic-v1')","(options.get('route') === 'features' ? 'features-v0' : detail ? 'detail-v1' : 'classic-v1')")
open(d+"profiler.js","w").write(p)
