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
