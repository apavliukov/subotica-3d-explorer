# Stage 3.4 garden sculptures at e797117

Run `node docs/performance/audits/2026-12-27-gardens/control.mjs`
from the root. [Results](control.txt) include the snapshot hash, camera
coordinates and target height. Aim at the artwork centre from 1.65 m.
Use the walk camera at 1280 × 720. Multiply pixel spans by 1.5 for 1080p.

Search rings from 1 mm outside each player exclusion circle in 1 cm
steps. Sample every degree starting at the model front for the south
garden and +Z for the northwest. Keep the first point accepted by both
walk and furniture checks. Centre the vertical angular extent. If clipped,
continue to the first fully framed pose. These are sampled minima.
The probe checks local standing space only. Route connectivity, occlusion
and actual shading still need verification.

Count figure triangles and project their vertices before clipping.
Exclude supports and include the fountain vessels as a separate comparison.
The [south busts](../../../../site/src/environment/city-hall-gardens.js)
share one instanced geometry. The [northwest garden](../../../../site/src/environment/northwest-garden.js)
merges the figures with the rest of the garden. The probe relies on the
current primitive order. Recheck offsets if the model changes.

| Figure | Triangles | Distance (m) | Width × height (px) |
| --- | ---: | ---: | ---: |
| S1 Geza Čat | 212 | 4.561 | 49 × 77 |
| S2 Споменик Данилу Кишу | 212 | 4.321 | 71 × 82 |
| S3 Balint Vujkov | 212 | 0.721 | 441 × 510 |
| S4 Dr. Munk Artúr | 212 | 0.721 | 441 × 510 |
| Ћупови vessels | 348 | 2.261 | 129 × 111 |
| Жетелац | 136 | 2.791 | 112 × 332 |
| Northwest bust 1 | 40 | 4.821 | 36 × 69 |
| Northwest bust 2 | 40 | 4.301 | 40 × 78 |
| Trinity figures | 60 | 1.401 | 122 × 70 |
| Standing | 136 | 5.411 | 57 × 170 |
| Bíró Károly (clipped) | 136 | 0.951 | 424 × 804 |
| Bíró Károly (full) | 136 | 1.101 | 366 × 715 |

Prioritize Bíró Károly for production captures. The 136 triangles
include a 20-triangle head and four capped rods for limbs. Check the
head and shoulder silhouette in three lights before choosing a change.
Use S3 as a separate close bust reference. S1 and S2 share the same
mesh but project under 82 px tall at the sampled positions.

Offline only. No runtime edits, UHD 620 captures or timing evidence.

## Production controls at 07bfadd

Reproduce from the repository root with the [capture script](../2026-12-27-portal/capture.py)
and [camera driver](../2026-12-27-portal/capture.mjs).

```sh
flock -n build/bench/lock xvfb-run -a -s "-screen 0 1280x720x24" env PYTHONPATH=scripts/performance python3 docs/performance/audits/2026-12-27-portal/capture.py --gardens
```

All six [camera records](frames.json) passed position, light, walking mode
and UHD 620 checks in Chrome 159.0.8154.112 under Xvfb (ANGLE Mesa ES 3.2).
The temporary production build uses fixed scale, DPR 1 and water time 6 s.
Each third draw passed a lossless RGB round trip at 1280 × 720.

| View | Noon | Golden hour | Dusk |
| --- | --- | --- | --- |
| Bíró Károly, 1.101 m | [noon](noon-biro.webp) | [golden](golden-biro.webp) | [dusk](dusk-biro.webp) |
| S3, 0.721 m | [noon](noon-s3.webp) | [golden](golden-s3.webp) | [dusk](dusk-s3.webp) |

Neither view has a foreground obstruction. Bíró Károly barely fits.
The head meets a flat shelf above the arms, which end in straight cuts.
Golden hour emphasizes the triangular planes. At dusk the head partly
blends into the dark windows but the shoulder steps remain visible.
S3 has a narrower neck and sloping shoulders. The nose catches light
at golden hour and is hard to distinguish at noon and dusk.

Test a sloped shoulder contour on Bíró Károly alone in a temporary
build. Keep the head, limbs, material, batch and collider fixed.
Compare these three views and use S3 as an unchanged control.
These stills establish visibility only. No runtime changes, route
connectivity check, desktop timing or budget claim.

## Sloping shoulders at 093109b

Repeat the production command above with `--shoulders` in place of
`--gardens`. The [temporary edit](shoulders.js) lowers both ends of the
torso's top edge from about 1.656 to 1.59 m and inserts a centre vertex
at 1.69 m. Splitting the two adjacent faces takes the figure from 136 to
138 triangles in the same batch. Head, limbs, material and collider stay
fixed. The aim is to remove the shelf visible from 1.101 m.

The [camera records](shoulders/frames.json) match production byte for
byte on UHD 620 under Xvfb. Count a pixel once if any decoded RGB channel
differs from its production frame above.

| Light | Changed Bíró Károly pixels | Changed S3 pixels |
| --- | ---: | ---: |
| Noon | [19,819](shoulders/noon-biro.webp) | [0](shoulders/noon-s3.webp) |
| Golden hour | [22,818](shoulders/golden-biro.webp) | [0](shoulders/golden-s3.webp) |
| Dusk | [18,260](shoulders/dusk-biro.webp) | [0](shoulders/dusk-s3.webp) |

Both shoulders slope down from the head in all three front views.
The middle rises into a visible point below the chin, clearest at golden
hour. Check the head junction in profile before retaining the shape.
Diagnostic stills only. No runtime change, desktop timing or FPS claim.

## Shoulder profile at 16ad018

Check whether the raised centre leaves a gap or a projecting spike
under the head when seen along the shoulder line. Run the inventory
with `--profile` to restrict the search to +X. Both collision checks
pass at (14.851, −68.21), 1.261 m from the centre. The production
figure spans 190.3 × 718.8 px when aimed at 1.15968 m. This verifies
local standing room only.

Repeat the production capture command above with `--profile`, then
`--profile-shoulders`, replacing `--gardens` each time. The [control](profile/frames.json)
and [trial](shoulders/profile/frames.json) records match byte for byte
in Chrome 159.0.8154.112 on UHD 620 under Xvfb. Same RGB comparison as
the front views.

| Light | Production | Sloping shoulders | Changed pixels |
| --- | --- | --- | ---: |
| Noon | [control](profile/noon-profile.webp) | [trial](shoulders/profile/noon-profile.webp) | 9,984 |
| Golden hour | [control](profile/golden-profile.webp) | [trial](shoulders/profile/golden-profile.webp) | 10,369 |
| Dusk | [control](profile/dusk-profile.webp) | [trial](shoulders/profile/dusk-profile.webp) | 8,380 |

The head meets the torso across a wider strip in profile. No background
gap or exposed tip appears at the junction in any light. Noon reveals a
lighter triangular facet on the right shoulder. At dusk the change reads
mostly as a wider silhouette below the chin. Keep the ridge for one
oblique comparison to see whether the point visible from the front
projects beyond the head as the viewer moves sideways. Production stays
unchanged. No desktop timing, motion or budget evidence.

## Oblique shoulders at 0ce696c

Test whether the centre point protrudes past the chin halfway from
front to profile. Run the inventory with `--oblique` for the +X, +Z
diagonal. Both collision checks pass at (14.45338, −67.34662), 1.221 m
from the centre. Aiming at 1.184 m gives a 265.6 × 715.2 px production
figure. The check establishes local standing space only.

Run the production command above with `--oblique` and then
`--oblique-shoulders` instead of `--gardens`. The [control](oblique/frames.json)
and [trial](shoulders/oblique/frames.json) records match byte for byte
in Chrome 159.0.8154.112 on UHD 620 under Xvfb. Count pixels with any
decoded RGB difference at 1280 × 720.

| Light | Production | Sloping shoulders | Changed pixels |
| --- | --- | --- | ---: |
| Noon | [control](oblique/noon-oblique.webp) | [trial](shoulders/oblique/noon-oblique.webp) | 11,708 |
| Golden hour | [control](oblique/golden-oblique.webp) | [trial](shoulders/oblique/golden-oblique.webp) | 14,182 |
| Dusk | [control](oblique/dusk-oblique.webp) | [trial](shoulders/oblique/dusk-oblique.webp) | 11,347 |

The point meets the underside of the head inside its outline in all
three lights. The lit left facet ends at the chin at golden hour.
Neither shoulder forms a spike against the background and no gap opens.
Keep the ridge for transition testing. The three sampled angles cannot
establish continuity during motion. No production change, desktop timing
or budget claim.

## Shoulder transition at f2d775d

Run `node docs/performance/audits/2026-12-27-gardens/transition.mjs`
from the root. The [probe](transition.mjs) applies the archived edit in
memory. Compare 136 and 138 figure triangles at identical eye-level
poses looking horizontally at the centre. Start 1 mm beyond the exclusion
circle and step 5 cm until either collision check fails or 60 m of
travel. These are sampled standing positions without a visibility or
route connectivity test.

At each pose intersect 2,049 vertical lines across the projected 1.30 m
plinth width with all figure edges. Take the largest absolute difference
between the two upper outlines at matching columns. This gives a lower
bound on maximum vertical displacement. Scale by 1.5 for 1080p at the
same aspect ratio. [Raw ranges](transition.txt) include the scene hash.

| View | Samples | Distance (m) | 720p range (px) | 1080p range (px) |
| --- | ---: | ---: | ---: | ---: |
| Front | 428 | 0.951–22.301 | 1.460–34.233 | 2.190–51.349 |
| 45° | 1,201 | 0.951–60.951 | 0.221–28.766 | 0.331–43.149 |
| Profile | 1,201 | 0.951–60.951 | 0.043–2.685 | 0.065–4.027 |

A 513-line check gave the same frontal extrema. At 45° the first
720p sample below 1 px moved from 10.801 to 13.151 m with denser
sampling. Treat subpixel samples as inconclusive. Every tested frontal
switch exceeds one pixel in both directions at both sizes. Reject a
hard switch on that approach. Keep production throughout and skip a
live tier. No browser, UHD 620, shading, motion or timing test in this
offline step. The desktop budget remains unmet.
