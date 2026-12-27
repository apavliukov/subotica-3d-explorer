# Stage 3.4 Jovan Nenad control at 055854a

A closer mesh could improve the cloak and sword outline on foot. Keep the
existing flight model and solid planter. Reproduce from the repository
root with `node docs/performance/audits/2026-12-27-nenad/control.mjs`.
[Raw projections and snapshot hash](control.txt) matched on two runs.

[addMonument](../../../../site/src/environment/jovan-nenad.js) merges
5,468 non-indexed triangles into one draw per submitted colour pass.
The ruler accounts for 876 and the attendants together for 1,128.
The other 3,464 include the planter, seats, planting, pedestal and ledges.
The probe skips the fixed primitive prefix and removes the two low ledges
by height. Browser UVs and the 512 × 512 canvas map are absent in Node.
Keep the slab order for the inscription UVs. No upload measurement.

[Street furniture](../../../../site/src/environment/street-furniture.js)
uses monumentObstacle with the snapshot player radius of 0.3 m. The
6.2 m circle at (70.77, −36.41) excludes player centres within 6.5 m.
All four 7 m positions passed both collision checks. The city walk and
camera flight test files passed.

## Comparison frames

At 1280 × 720, aim from eye height 1.65 m at (70.77, 5, −36.41).
Angles are offsets from the model's forward bearing. Bounds include all
three figures, excluding the base. Multiply by 1.5 at 1920 × 1080.

| Pose | Width × height in pixels | Use |
| --- | --- | --- |
| Front | 181 × 307 | Sword and separation from attendants |
| 45° | 145 × 312 | Cloak depth and guard |
| 90° | 63 × 315 | Profile and overlapping figures |
| Rear | 181 × 307 | Cloak outline |
| Flight 8.5 s | 18 × 24 | High pass |
| Flight 17 s | 26 × 38 | Largest fully framed height sampled |

Flight samples every 0.5 s retain only frames with all figure vertices
inside the frustum. These are projected bounds before occlusion. Check
actual visibility in production captures before judging silhouette changes.
Offline only. No UHD 620 coverage, timing claim or runtime change.

## Production controls at e1573a6

All 18 [camera records](frames.json) passed the position and UHD 620
checks in Chrome 159.0.8154.112 under Xvfb (ANGLE Mesa ES 3.2).
The [temporary build](../2026-12-27-portal/capture.py) uses the production
mesh, fixed scale, DPR 1 and water time 6 s. The [driver](../2026-12-27-portal/capture.mjs)
reads the third draw at each pose. All 1280 × 720 WebPs passed a lossless
RGB round trip. Reproduce from the repository root.

```sh
flock -n build/bench/lock xvfb-run -a -s "-screen 0 1280x720x24" env PYTHONPATH=scripts/performance python3 docs/performance/audits/2026-12-27-portal/capture.py --nenad
```

| Pose | Noon | Golden hour | Dusk |
| --- | --- | --- | --- |
| walk-0 | [noon](noon-walk-0.webp) | [golden](golden-walk-0.webp) | [dusk](dusk-walk-0.webp) |
| walk-45 | [noon](noon-walk-45.webp) | [golden](golden-walk-45.webp) | [dusk](dusk-walk-45.webp) |
| walk-90 | [noon](noon-walk-90.webp) | [golden](golden-walk-90.webp) | [dusk](dusk-walk-90.webp) |
| walk-180 | [noon](noon-walk-180.webp) | [golden](golden-walk-180.webp) | [dusk](dusk-walk-180.webp) |
| flight-8.5 | [noon](noon-flight-8.5.webp) | [golden](golden-flight-8.5.webp) | [dusk](dusk-flight-8.5.webp) |
| flight-17 | [noon](noon-flight-17.webp) | [golden](golden-flight-17.webp) | [dusk](dusk-flight-17.webp) |

The ruler clears the skyline in all four walking views. The front
separates both attendants. At 45° the pedestal hides much of the far
attendant and at 90° the figures overlap below the ruler. The sword
stands clear in profile. At 8.5 s the high view shows the group against
the paving. At 17 s branches cross the lower group and the pale upper
figure blends into the building behind it.

From the rear the cloak reads as a straight-sided panel with an even
hem under all three lights. Its five parallel rods end at the same
height. Test a flared outline with staggered folds on the close mesh.
Use rear and profile for the outline and front and 45° to check sword
clearance. Keep flight geometry and collision unchanged. This is a
visual hypothesis only. No desktop pacing data or runtime change.

## Flared cloak at b42ee8d

The temporary walking build fans the five lower fold centres from
0.12 to 0.17 m spacing, varies their height and alternates their depth.
The mesh check passed at 5,468 triangles, a delta of zero. No extra
batch or material. Reproduce with the control command above replacing
`--nenad` with `--cloak`. Flight is excluded. No runtime or collider edits.

All twelve [camera and GPU records](cloak/frames.json) matched the
walking controls exactly, including Chrome version and UHD 620 under
Xvfb. [Paired crops](cloak/pairs.png) show control then trial at each
angle, with noon, golden hour and dusk from top to bottom. Counts below
use the maximum absolute RGB channel difference ≥ 8/255 in the 120 × 220
crop starting at (580, 170) in each lossless frame.

| Angle | Noon | Golden | Dusk | Observation |
| --- | ---: | ---: | ---: | --- |
| 0° | 669 | 484 | 494 | Wider edges beside legs. Sword stays clear. |
| 45° | 1308 | 1044 | 1005 | Rear edge projects past the base. Guard remains visible. |
| 90° | 1645 | 1037 | 1024 | Gap behind legs and exposed outer cap. |
| 180° | 1812 | 1979 | 1955 | Stronger taper but distinct round ends along the hem. |

Only noon at 90° also changed outside the crop, with 184 pixels at
x 1052–1115 and y 688–700, peak 32/255. Cause unverified. Excluded
from the figure counts.

Reject the exposed caps in all three lights. Try a continuous folded
hem before considering a switch. These stills establish visibility only.
Desktop timing, adaptive scale, transitions and lifecycle remain untested.

## Continuous hem at c475a41

The [closed strip](hem.js) replaces five capped rods (140 triangles)
with ten sections of eight triangles and four end triangles. The
temporary build asserted 5,412 monument triangles, down 56 in the same
batch. Repeat the production control command with `--hem`. All twelve
[walking records](hem/frames.json) matched the archived camera, light,
Chrome and UHD 620 metadata under Xvfb. Flight and collision unchanged.

[Paired crops](hem/pairs.png) use the flared trial layout and threshold.
Only the noon profile changed outside the crop, with 98 pixels reaching
the threshold outside it. Those pixels are excluded below.

| Angle | Noon | Golden | Dusk |
| --- | ---: | ---: | ---: |
| 0° | 630 | 538 | 466 |
| 45° | 1113 | 969 | 681 |
| 90° | 1623 | 1106 | 952 |
| 180° | 2276 | 2635 | 2357 |

The sword and guard remain clear. No round tips appear in any light.
The profile shows a thick underside and a narrow gap behind the legs.
The rear hem is continuous, but at noon the ridges merge into a flat
panel. Golden hour and dusk retain subtle folds. Test alternating relief
on the same rear faces to recover noon contrast before considering a
switch. No runtime change or timing claim. Desktop, adaptive scale,
motion and lifecycle remain untested.

## Alternating relief at e9646d1

Repeat the production command with `--relief`. Five of ten rear quads
use the existing relief colour to separate the folds at noon. The
temporary mesh passed the 5,412 triangle check. Each quad is coloured
before merging into the same batch. Flight and collision are untouched.

All twelve [records](relief/frames.json) matched both walking references
on UHD 620 under Xvfb. [Crops](relief/triples.png) show production,
plain hem and tinted hem from left to right for each angle. Rows are
noon, golden hour and dusk. Each cell counts pixels differing from
production / plain using the same crop and 8/255 threshold as above.

| Angle | Noon | Golden | Dusk |
| --- | ---: | ---: | ---: |
| 0° | 630 / 0 | 538 / 0 | 466 / 0 |
| 45° | 1113 / 0 | 969 / 0 | 681 / 0 |
| 90° | 1623 / 364 | 1083 / 375 | 901 / 386 |
| 180° | 2992 / 2239 | 2999 / 2194 | 2907 / 2191 |

No differences reached threshold outside the crop against plain.
Against production the noon profile retains the same 98 outside pixels.
Front and 45° crops match plain exactly. At noon the rear folds now
separate down to the hem, with a peak change of 26/255 against plain.
The five regular bands remain conspicuous at dusk (peak 39/255).
Proceed to a rear approach and retreat test because the band spacing
and outline both change from production and could pop during a switch.
Stills only. Desktop timing, adaptive scale, motion and lifecycle remain
untested. No runtime change.

## Rear transition at 0225bbb

Can distance alone hide a hard switch to the tinted hem? Run
`node docs/performance/audits/2026-12-27-nenad/transition.mjs` from
the root. Two runs of the [probe](transition.mjs) produced identical
[results](transition.txt). All 216 rear positions from 7 to 17.75 m
passed both collision checks. Use the control aim and eye height.

At each interior position compare the previous pose 5 cm away with
the new pose, once switching meshes and once keeping the previous mesh.
Approach starts with production, retreat with tinted. Test each possible
switch independently. On a horizontal line through the projected axis
at 6.55 m elevation, resolve the nearest ruler triangle at pixel centres.
Count coverage changes at the outline and red vertex colour changes
inside shared coverage separately. Subtract the corresponding count
for ordinary motion at the same step. Minima are independent.

| Resolution | Direction | Switch positions | Minimum extra outline samples | Minimum extra shade samples |
| --- | --- | ---: | ---: | ---: |
| 1280 × 720 | Approach | 214 | 4 | 9 |
| 1280 × 720 | Retreat | 214 | 4 | 9 |
| 1920 × 1080 | Approach | 214 | 4 | 15 |
| 1920 × 1080 | Retreat | 214 | 4 | 14 |

Reject a hard switch on this stretch. Even at 17.7 m, both directions
change four outline and eleven shade samples at 720p against zero for
ordinary motion. Keep production on foot and in flight. Collision and
runtime unchanged. This isolates a geometric discontinuity on one line.
It excludes scene occlusion, lighting, antialiasing and presentation.
No perceptual or timing claim. No UHD 620 device exposed in this session
(`/dev/dri` absent), desktop or adaptive coverage.
