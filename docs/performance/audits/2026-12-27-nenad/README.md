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
