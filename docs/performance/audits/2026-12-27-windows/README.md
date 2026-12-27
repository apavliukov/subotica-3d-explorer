# Stage 3.3 City Hall upper windows at 688eff1

Can the vertical mullions in both rows of addUpperWindows share a
distant tier? The six Blue Fountain frontages have 41 panes per row.
Removing only their 7 cm and 6 cm strips would save 164 triangles in
one merged draw. Horizontal rails remain. No production change.

Run `node docs/performance/audits/2026-12-27-windows/widths.mjs` from
the repository root with the existing scene and site dependencies.
The [probe](widths.mjs) pairs top and bottom edges by coordinates in
the production mesh. It samples classic and detail legs at 60 Hz plus
the last millisecond before each cut, and the full 20 s flight including
landing. Both 16:9 projections use DPR 1 at full scale.

For each strip, reject only if all corners lie beyond one frustum
plane. Include partial strips in full and ignore occlusion and facing.
Bound projected width by the larger cross-multiplied endpoint norm
times focal length divided by the product of minimum depths on each
side. The numerator vector varies linearly up the strip. Check both
projected ends against the bound. A near-plane crossing forces hold.
[Runs](widths.txt) report peak bounds per row in pixels, zero when
absent. Eligible requires some coverage and both bounds below the
entrance trial's 0.9 px threshold. This tests sampled poses only.

At 720p the flight passes from 0 through 13.817 s. At 1080p it passes
through 11.433 s (687 samples, peaks 0.8915 and 0.7443 px), then
repeatedly crosses the threshold. On foot the longest shared run is
14.050–15.467 s on the fountain leg (86 samples). The opening view
reaches 2.1024 px at 1080p. Keep walking detail and avoid switching
on each crossing. Test omission in isolated flight captures at 6 and
11 s before considering any live transition. Thin strips can still
change contrast. The previous [upload probe](../2026-12-27-portal/README.md#stage-33-entrance-buffers-at-ab3d3f1)
rules out duplicating the facade for this saving.

Offline projection only. No UHD 620 frames, timing, uploads or visual
acceptance in this step. The desktop budget remains unmet.
