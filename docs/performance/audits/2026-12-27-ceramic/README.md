# Stage 3.2 ceramic rib at 3931c1e

Can a rounded ridge catch light at walking resolution? Use the first
hip (k = 0) of the rectangular entrance turret on City Hall relation
21304032 v3. The [roof generator](../../../../site/src/buildings/city-hall-roof.js)
builds two joined courses with a pale strip folded over the hip.
These dimensions describe the model only. No field measurement or
historical profile is inferred.

Run from the root with Node 24 and site dependencies installed.

```sh
node docs/performance/audits/2026-12-27-ceramic/rib.mjs
```

Scene SHA-256 is 38b709cf5c72c432071a156df4e410e664ae5b45dc8b3ed7f25c2a4f3fd47e09.
The [probe](rib.mjs) checks the four repeated fans per course and the
shared bend. One rib contributes eight triangles and 1,440 attribute
bytes after finishes in the 1,488-triangle roof, with no separate draw
or texture request. The [output](reference.txt) lists crest and two
flanks at foot, bend and tip in world metres. For Blender use the foot
as origin and map relative (x,y,z) to (x,-z,y). Each flank extends
90 mm horizontally along its own face edge and sits 10 mm below the
crest at the same station.

## Projection

Use the [portal samples](../2026-12-27-portal/README.md#control-frames)
at 1280 × 720 DPR 1. Aimed variants rotate in place toward the bend.
Lengths follow each projected crest segment. Width spans the three
section points perpendicular to that segment at each end. The output
prints bend coordinates then length and both widths per segment.

| View | Lower length px | Upper length px | Width range px |
| --- | ---: | ---: | ---: |
| Square | 9.62 | 49.56 | 1.21–1.31 |
| Flight 15.5 s | 9.71 | 48.50 | 1.02–1.05 |
| Flight 17.5 s | 7.60 | 37.59 | 0.87–0.92 |
| Doorway aimed | 2.38 | 19.42 | 1.34–2.29 |
| Lateral aimed | 6.03 | 22.64 | 1.31–1.68 |

Both normal close samples put the entire rib above frame. These are
geometric spans before depth testing, filtering, fog or lighting.
Check occlusion in the aimed views before treating them as close
controls. At roughly one pixel across, test whether a rounded profile
survives downsampling before spending texture memory on a bake.
Offline only. No renderer changes, UHD 620 run or timing conclusion.
