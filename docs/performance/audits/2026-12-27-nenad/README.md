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
