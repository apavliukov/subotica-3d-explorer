# City Hall tower and roof

[P2.1–P2.3](P2_P3_PLAN.md) · December 19, 2026 · [procedural model](../site/src/city-hall-facade.js)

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
(4 × 3.3 m) as the wall to eave height. Try a 6.8 m rise to a typical
20 m ridge, just below the pale strips. Give the entrance gable a separate
higher ridge. Terminate the adjacent slopes at the shaft faces and keep
all four courts open. Ridge levels, internal valleys and the exact gable
height need checking in P2.4. The prototype still uses the flat P1 roof.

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
the stepped dial rims and the solid cross are visual estimates. Recheck
the exposed red wall below the strips after fitting the main roof in P2.4.

The tower uses one mesh and one material with 6,932 triangles, up 6,156
from P1.5 against a 20,000 increase target. The four ground corners match
the exported anchors within 1 mm. The cross reaches 76 m. The retained
snapshot, scene boundaries and collision geometry are unchanged.
