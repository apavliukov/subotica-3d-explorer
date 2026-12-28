# City Hall tower and roof

[P2.1–P2.8](P2_P3_PLAN.md) · December 19, 2026 · [procedural model](../site/src/buildings/city-hall-facade.js)

## Evidence

Local IDs refer to `build/fieldwork/city-hall-review/index.csv`. The timestamped
screenshots were described in the accompanying `review.md` but unavailable
for direct inspection. The two linked aerial photographs below substitute
for them. No reference photographs are distributed with the model.

| View | Reading and limits |
| --- | --- |
| 002–004, Blue Fountain | Four pale vertical strips on the red shaft. The tower stands left of the broad central gable when facing the entrance. The top is cropped. 15:33:49 is the review's full-profile reference. |
| 032–033, park | The near roof hides the lower shaft. Above the projecting gallery, a short green skirt steps inward to a band below the clock. The shoulders curve into a slender spire with a cross. Branches obscure the rail and parts of the skirt. |
| 050, corner | The pitched side roof continues to a taller corner bay. Its small finial is separate from the clipped tower behind it. |
| [EUpravo zato aerial](https://staticeupravozato.mondo.rs/api/v3/images/5010?ts=2024-11-20T15%3A39%3A37) | Front view corresponding to the topics of 15:33:00 and 15:33:27. The transverse roof ends against the shaft. The adjoining gabled roof runs back toward the courts. Pale diamonds follow the ridges. The top is cropped. |
| [B92 oblique](https://www.b92.net/news/pics/2023/01/05/32247422963b6d0196d0c8516643911_640.jpg) | Full silhouette from the fountain side, two adjacent clock faces and an offset junction beside the gable. Complements the review entry for 15:35:09. The far valleys and flashing are hidden. |

## Section and scale

Heights are meters above scene ground. Widths are fractions of the two
shaft dimensions. Only the tip has a mapped elevation. Intermediate levels
are visual estimates from the order and relative widths in the photos.
There are no surveyed vertical measurements.

```text
76          +          mapped tip including cross
            |
66         / \         18%   metal finial starts
          /   \
54       /     \       74%   shoulders
51       |  o  |       80%   dial center
48       |_____|       88%   belt
        /       \
43     |=========|    114%   hood
       | | | | | |           gallery
39     |_________|    116%   balcony
38      |       |     100%   shaft
21      |IIIIIII|            pale strips start
        |       |    /\      proposed ridge 20
13.2    |       |___/  \___  estimated eave
 0      |_______|
```

The [retained snapshot](survey/README.md) places tower relation 21304031
v1 inside parent 1180039 v32. The four corner spans are approximately
9.66 × 8.82 m in the exported EPSG:32634 scene (east, south). The extra
vertex (4.26, −26.13) deviates from the straight edge by 0.43 mm after
coordinate rounding. Keep it in the import and use the four corners for
the shaft. The mesh reaches 76 m and the shaft corners agree within 1 mm.

For main block 21304032 v3, retain the existing four-floor estimate
(4 × 3.3 m) as the wall to eave height. Use a 6.8 m rise to a typical
20 m ridge, just below the pale strips. Give the entrance gable a separate
higher ridge. Terminate the adjacent slopes at the shaft faces and keep
all four courts open. The prototype still uses the flat P1 roof.
See [P2.4](#p24-main-roof-and-junction) for the fitted geometry.

## Prototype comparison

![P1 above and P2 below, from the Blue Fountain, park and above the square](city-hall-prototype.jpg)

Chrome, 450 × 560 per panel, solid fog-color background. Each camera
looks at (0.57, target height, −23.7) in scene XYZ. These are comparison
views, with approximate bearings independent of the original lenses.

| View | Camera XYZ | Target height | Vertical FOV |
| --- | --- | ---: | ---: |
| Blue Fountain | −51, 1.65, −94 | 33 | 53° |
| Park | 57, 1.65, 76 | 35 | 44° |
| Oblique | −10, 67, −111 | 36 | 62° |

From the fountain the four strips and projecting balcony now read separately.
From the park the clock sits above a visible step and the cross breaks the
skyline. The aerial view shows the narrower clock housing on both faces.
The flat roof still exposes too much of the lower shaft in all three views.

Keep procedural Three.js for the tower. Scaled rings reproduce the major
changes in width with 976 triangles versus 776 in P1.5, still one mesh
and one material. No new runtime assets or export pipeline are needed.
Revisit direct mesh editing if the roof valleys cannot be fitted cleanly.

## P2.3 tower geometry

![Blue Fountain, park, oblique and gallery detail in Chrome](city-hall-tower.png)

The first three panels repeat the prototype cameras with untextured tower
geometry. The detail camera at (−14, 41, −45) targets height 42 with a 56°
vertical FOV. The four pale strips match the grouping in 002–004. The
gallery, flared skirt and narrowing shoulders follow the visible profile
in 033. The cropped fountain views cannot confirm the upper proportions.

The front plinth and bands meet the current eave at 13.2 m. The arched
windows sit 0.245 m behind the plaster faces. Six bays per side and a core
62% of the shaft width leave a walk around the gallery. These dimensions,
the stepped dial rims and the solid cross are visual estimates. The roof
comparison below checks how much red wall remains below the strips.

The tower uses one mesh and one material with 6,932 triangles, up 6,156
from P1.5 against a 20,000 increase target. The four ground corners match
the exported anchors within 1 mm. The cross reaches 76 m. The retained
snapshot, scene boundaries and collision geometry are unchanged.

## P2.4 Main roof and junction

![Blue Fountain, park, oblique and north-up roof views in Chrome](city-hall-roof.png)

The [roof mesh](../site/src/buildings/city-hall-roof.js) follows the exported outer
ring and four court rings. The front and rear ridges connect across the
wings between courts. The two corner gables reach 20 m. The broad entrance
gable rises to 24 m and carries its ridge back to the front cross ridge.
These heights and the hidden valleys are visual estimates. The original
13.2 m extrusion closes the underside and remains available as a flat roof
if the version or ring checks fail.

The first three panels repeat the prototype cameras. The last looks down
from (0, 170, 0) with north up and a 55° vertical field of view. All four
courts remain open. From the fountain the red front of the shaft remains
exposed. From the park the near slope hides its base and the gallery still
clears the ridge. Two close views from (24, 36, −9) and (24.1, 36, −9)
toward (0.57, 18, −23.7) showed no visible gap or flicker at the rear
shaft edge. There the roof meets the wall at 20 m, a meter below the strips.

The roof adds one mesh and 101 triangles against a 12,000 triangle target.
After `make import` and installing site dependencies, run
`node --test site/test/buildings/city-hall-roof.test.js`. The projected area matches
the rounded scene footprint (4,465.145 m²) within 0.001 m². All internal
edges pair in opposite directions. The 59 remaining edges follow the wall,
shaft and court boundaries. The scene data and collision checks are unchanged.

## P2.5 Materials and detail

![P2.5 adds pale roof diamonds, clock marks and a green tile pattern](city-hall-detail.png)

The right column shows absolute RGB differences amplified fourfold.
[All seven Chrome views](city-hall-materials.png) show P2.4 on the left
and P2.5 on the right.

Each row uses the same 450 × 560 camera for both builds. The first four
repeat the Blue Fountain, park, oblique and north-up views from P2.4.
The last three target (0.57, y, −23.7).

| Detail | Camera (m) | Target y (m) | Vertical FOV |
| --- | --- | ---: | ---: |
| Shop | (−7, 1.65, −34) | 5 | 68° |
| Gallery | (−14, 41, −45) | 42 | 56° |
| Clock | (−10, 51, −39) | 50 | 55° |

The pale diamonds are easiest to read on the oblique view. The main
roof repeats every 4 m in plan along the ridge axes, so steep pitches
stretch the pattern. The clock housing has three repeats per face and
a green tint. The spacing, colors and fixed 10:10 hands are illustrative.
The shop view shows the new stone joints, glazed fanlight and copper
edge. The gallery adds copper rails above the pale plaster strips.
The four courts and the silhouette remain unchanged.

The tower and roof share one 128 × 128 canvas texture (64 KiB RGBA,
about 85 KiB with mipmaps) and one vertex-colored Lambert material.
There are no new asset requests. The Vite production JavaScript grew
from 605.95 to 607.38 kB (156.52 to 157.04 kB gzip) against P2.4
at `22b5ea6`. Tower geometry grew from 6,932 to 7,297 triangles.
The roof remains at 101 triangles. Both meshes still draw once each.
The comparison used Chrome with SwiftShader.
See the [hardware walk timings](PERFORMANCE.md#p26-city-hall-integration).

## P2.8 reference notes

Five user-supplied views prompted a second review after P2.7. Local copies
are in `build/fieldwork/city-hall-review/p2.8/`, outside Git. Each time
below completes the filename `AIR_Screenshot_2026-12-19_HH-MM-SS.png`.
The times identify screenshots. The original photography dates are unknown.

| File time | Evidence for the next model |
| --- | --- |
| 20-24-16 | Looking from the Blue Fountain, the clock tower stands left of the entrance. A separate narrow red bay immediately to the right rises above the eaves, with grouped arched windows and a steep faceted cap. The corner pavilion lies farther out. |
| 20-26-18 | The frontal silhouette separates the scalloped entrance crest from the small turret. Its ball finial sits just above the crest in this view. Pale edging follows the rounded steps around the central niche. |
| 20-26-53 | The close roof view shows pale hip ribs, a flared lower skirt, a curved dormer and dense patterned tiles near the tip. Lower hipped roofs carry smaller finials. |
| 20-27-40 | The raised view locates the turret beside the gable where the cross ridge meets it. Corner pavilions have distinct caps. Small green lanterns rise farther back over the side wings. |
| 20-28-01 | White lattice bands with green diamonds hang in descending points from the ridges. Broad lower slopes stay plain terracotta. Above the clock gallery, a curved copper skirt frames dormers below a dark vent band. Rounded clock shoulders taper into the spire. |

Use ridge-relative texture coordinates on the main slopes and denser
ornament near the tips of the caps. Preserve the distinct pale patterned
entrance roof. Treat new heights and hidden junctions as visual estimates.
Keep these details within the existing building model and preserve the
source geometry and survey register.

### P2.8 implementation

The [roof mesh](../site/src/buildings/city-hall-roof.js) keeps the mapped eaves.
The first 203 triangles form the continuous surface including the scalloped
24 m crest and two 22 m hips. The topology test checks this section against
the outer ring and four courts. The remaining triangles add relief and
overlapping caps. The turret axis is 15 m right of the local origin toward
the west wing. Its tip reaches 28.3 m. The side lanterns and turret share a profile builder with separate
side counts and depth ratios.

Two additional user photos in the same directory resolve the tower forms.
`20-41-36` shows the rectangular entrance turret, four roof slopes and
arched dormers. The model uses a 0.9 depth-to-width ratio. In `20-46-08`
the square clock shaft transitions to a gallery around a red core.
The model clips the corners to form eight faces. Above the shallow canopy
come the red window bays, curved copper hood and three rows of vent arches.
Each row has three arches on each broad face and two on each bevel.
Only the broad faces carry dials. The clock housing uses plain copper.

On typical slopes the tile map repeats every 4 m along the dominant
horizontal contour axis. Height below the ridge controls ornament depth.
The entrance uses a denser pale section of the same map. The clock skirt
and shoulders use additional copper courses around the original shaft.
The [camera review](PORTFOLIO.md#p28-camera-review) shows the result.
All new dimensions are visual estimates. OSM geometry, the 76 m tip,
collision boundaries and survey records are unchanged.

## Evening lighting

`eveningLights` assigns light by surface color, height and mesh. The
levels are visual estimates. Photographs below are references only and stay
outside the repository.

| Part | In the model | Source |
| --- | --- | --- |
| Upper windows | All lit, pale, with small differences | [Commons, 2009](https://commons.wikimedia.org/wiki/File:Subotica_townhall_at_night.jpg), [stock photo, October 2025](https://www.dreamstime.com/subotica-serbia-october-town-landscape-city-hall-building-night-image409247398) |
| Window frames and details | Warm white floodlight | Same photos and a [local article](https://gradsubotica.co.rs/nocni-sjaj-gradske-kuce/) that describes white light on details |
| Ground floor stone | Bright at the paving, fading upward | Same photos |
| Gables | Bright at the lower ledge, dark at the top | Same photos |
| Tower shaft | Bright plaster strips, glowing dials | Same photos |
| Spire | Dark | 2025 photo. It was blue-green in 2009 |
| Cross | Lit | **Owner's statement, 28 December 2026. No photo confirms it** |
| Brick and roof | Dark | Same photos |

An owner's photo of the current lighting should replace these estimates.
Other buildings light about a third of the rooms above the ground floor at
random. Ground floors stay dark because shops and offices are closed at
night, by the owner's request. Neither is an observation.
