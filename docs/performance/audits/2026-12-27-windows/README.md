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

## Flight comparison at 819767c

Hypothesis: omitting only the two vertical wood rectangles per pane
preserves the image at 6 s and near the end of the shared interval at
11 s. The [capture script](../2026-12-27-portal/capture.py) builds
temporary site copies. Both report facade geometry counts. Full has
6,986 triangles and stripped has 6,822. Horizontal rails, navigation
and production sources remain unchanged.

Run from the repository root with the portal capture dependencies.
The lock covers all eight builds. Each records noon, golden and dusk
at fixed scale, DPR 1, with water frozen at 6 s in both poses.

```sh
flock -n build/bench/lock xvfb-run -a -s "-screen 0 1920x1080x24" env PYTHONPATH=scripts/performance bash -ec '
  for s in 6 11; do
    for h in 720 1080; do
      for v in full stripped; do
        python3 docs/performance/audits/2026-12-27-portal/capture.py "$v" --windows="$s" --orbit="$h"
      done
    done
  done'
python3 docs/performance/audits/2026-12-27-windows/compare.py
```

Core i7-8550U, AC online, one-minute load 0.84 sampled during capture.
Chrome 159.0.8154.112 on Mesa Intel UHD 620 via ANGLE under Xvfb.
[Replay](compare.py) checks matching camera, fog, light, browser and
GPU metadata before comparing every RGB pixel. [Results](diff.txt)
include the largest absolute channel difference on a 0–255 scale and
counts at or above eight levels as a descriptive contrast measure.

All twelve pairs matched exactly, including shadows in the final image.

| Flight | 720p | 1080p | Changed pixels across all lights |
| --- | --- | --- | ---: |
| 6 s | [Full](6/720/full/) / [Stripped](6/720/stripped/) | [Full](6/1080/full/) / [Stripped](6/1080/stripped/) | 0 |
| 11 s | [Full](11/720/full/) / [Stripped](11/720/stripped/) | [Full](11/1080/full/) / [Stripped](11/1080/stripped/) | 0 |

Occlusion could account for the matches. Neither pose establishes
visibility between samples. Keep full detail by default. Before testing
a live switch, check whether putting all 164 triangles last allows a
shorter draw range with the same buffers and unchanged attributes for
the remaining triangles. Reject a second facade allocation. Separate
builds give no evidence about live shadow updates, stalls, desktop
pacing or GPU savings. The walking budget remains unmet.

## Window buffers at 96531be

Can the flight draw omit 164 triangles without a second facade or an
upload on approach? Run from the repository root with site dependencies
installed and the existing scene snapshot.

```sh
node docs/performance/audits/2026-12-27-windows/buffers.mjs
```

The [probe](buffers.mjs) builds temporary variants. Each north frontage
queues just the two vertical rectangle calls per pane and emits them
after all elevations using the original frontage coordinates. After
applyFinishes, the first 6,822 triangles match the independent stripped
build in order. All 6,986 match production as a multiset, preserving
vertex order within triangles, duplicate counts and every float bit
across position, normal, color, uv1 and uv2.

[Replay output](buffers.txt) uses the installed Three.js WebGL object,
geometry and attribute updates with a recording GL stub. Even with the
short range, warm-up uploads all five buffers (1,089,816 bytes, equal
to the full attribute payload). Both extensions and the intervening
return upload zero bytes. Disposal releases all five buffers.

Keep the single geometry for trials only. The shorter range saves
no startup bytes. Reordering coplanar strips and rails could change
depth ties. Check full detail from a close visible angle before a
live switch. No production change, UHD 620 run, shadow validation or
frame timing here. The desktop budget remains unmet.

## Close comparison at 5ff823c

Does moving the 164 triangles to the end of the draw change the visible
wood where the lower row's vertical and horizontal strips share depth?
Both use the same wood and 7 cm offset. The higher row has no crossing
rail. The [ordering transform](variant.mjs) is shared with the buffer
probe. Use the portal's left and right balcony views at walking eye
height (1.65 m), pitch 0.39 radians. Both show the two rows.
The stripped build checks that these views are sensitive to omission.

Run from the repository root with the portal capture dependencies.

```sh
flock -n build/bench/lock xvfb-run -a -s "-screen 0 1920x1080x24" env PYTHONPATH=scripts/performance bash -ec '
cat /proc/loadavg /sys/class/power_supply/*/online
for h in 720 1080; do
  for v in full reordered stripped; do
    python3 docs/performance/audits/2026-12-27-portal/capture.py "$v" --windows=close --orbit="$h"
  done
done'
python3 docs/performance/audits/2026-12-27-windows/close.py
```

Core i7-8550U, AC online, initial one-minute load 0.99. Chrome
159.0.8154.112 on Mesa Intel UHD 620 via ANGLE under Xvfb. Fixed DPR 1,
water frozen at 6 s. [Replay](close.py) verifies matching metadata and
counts changed pixels by maximum absolute RGB channel difference.
[720p](close/720/) and [1080p](close/1080/) include lossless frames
for each build. Full and reordered submit 6,986 facade triangles each,
stripped 6,822. See [pixel counts](close.txt).

Seven of twelve reordered pairs matched exactly. The other five
differed by one level out of 255 at eight pixels total (one at 720p,
seven at 1080p). Inspection of 80 × 80 crops centered on each changed
pixel placed all eight at rail intersections, consistent with depth
ties. For example, the noon left pixel at (1239, 291) at 720p changed
from RGB (135, 121, 95) to (135, 121, 94). Removing the strips changed
at least 1,305 pixels by eight or more levels in every view. Counts
include indirect effects such as bloom.

Allow a live range trial. Close images are not bit-identical, but no
crossing shifted by more than one channel level in these stills.
Separate builds leave temporal stability, shadow refresh, desktop
pacing and GPU savings untested. Keep production unchanged while the
desktop walking budget remains unmet.

## Live extension at 39253e7

Test whether restoring the 164 vertical-strip triangles at 11.400 s
changes the image or uploads buffers. Keep the initial full draw for
the cached sun shadow (daylight disables automatic shadow updates).
Only shorten the camera draw during flight. Dusk disables sun shadows.
No walking, collision or default detail changes.

Run the [temporary builds](../2026-12-27-portal/capture.py) from the
repository root with the same dependencies as the close comparison.

```sh
flock -n build/bench/lock xvfb-run -a -s "-screen 0 1920x1080x24" env PYTHONPATH=scripts/performance bash -ec '
cat /proc/loadavg /sys/class/power_supply/*/online
for h in 720 1080; do
  for v in full reordered; do
    python3 docs/performance/audits/2026-12-27-portal/capture.py "$v" --windows=live --orbit="$h"
  done
done'
python3 docs/performance/audits/2026-12-27-windows/live.py
```

Chrome 159.0.8154.112, ANGLE Mesa Intel UHD 620 on Core i7-8550U
under Xvfb, AC online. Initial one-minute load 1.03, repeat 1.59.
The first full controls at [720p](initial-720-full.json) and
[1080p](initial-1080-full.json) started dusk before warm-up with 559
buffer calls. Discard both controls and repeat with an explicit wait
for a full facade draw. Both candidates already had full warm-up draws.

Each light uses one page and one flight per build. Hold each pose
until readback, stepping through ticks 683, 684 and 685 at 60 Hz
route time. Record the first render of each pose with water frozen
at 6 s, fixed scale and DPR 1. The WebGL probe identifies facade
drawArrays calls by vertex count and counts all bufferData and
bufferSubData calls during each sampled draw. Warm lists include
all matching preflight draws. The [replay](live.py) checks camera,
fog, browser, renderer, light, draw counts and lossless RGB frames
at [720p](live/720/) and [1080p](live/1080/).

[All 18 pairs](live.txt) matched pixel for pixel, including visible
shadows. Each candidate submitted 6,822 then 6,986 then 6,986 facade
triangles in one matching draw per sample. Both builds made seven
buffer calls on entry and zero on extension and the following frame.
This checks the final image with a full cached shadow. It does not
compare raw shadow maps or cover a light change during flight.

Keep this as a trial only. Saving 164 triangles for part of the intro
removes no draws or startup bytes. Stepped captures cannot establish
GPU savings, desktop frame pacing or adaptive behavior. The walking
budget remains unmet. Proceed to roof ceramics.
