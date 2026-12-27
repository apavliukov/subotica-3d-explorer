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

## Depth visibility at c6e0db0

The same command now casts a ray through each pixel centre in the rib's
bounding rectangle. It matches front-facing hits on the eight candidate triangles
by buffer offset in the generated roof and checks the nearest hit against
all visible meshes in createWorld, including the rest of the roof.
The canvas stub skips texture painting. Counts describe geometric coverage
with material sidedness, before antialiasing, shader effects and lighting.
Two runs produced identical [counts](reference.txt) and preserved the
original projection output.

| View | Lower visible | Upper visible | Blocked centres | Nearest blocker |
| --- | ---: | ---: | ---: | --- |
| Square | 7 | 62 | 5 | Roof |
| Square aimed | 6 | 42 | 3 | Roof |
| Flight 15.5 s | 0 | 0 | 59 | Roof |
| Flight 17.5 s | 7 | 37 | 0 | None |
| Doorway aimed | 0 | 0 | 41 | Facade |
| Lateral aimed | 0 | 0 | 39 | Facade |

Use the unmodified square and 17.5 s flight cameras for the offline
Blender comparison. Aiming up from the doorway or lateral approach
cannot reveal this rib through the facade. Keep the hidden views as
negative controls. No UHD 620 measurement or production change.

## Blender normals at 9b046f8

Hypothesis: rounding the fold could preserve a different surface normal
even after filtering to one pixel across. Run [profile.py](profile.py)
with Blender 4.5.18 LTS from this directory.

```sh
blender -b -t 2 --factory-startup --disable-autoexec --python-exit-code 1 -P profile.py
```

The probe reads unrounded positions and camera rays from the Node
reference. It replaces the eight triangles with 64 flat triangles
following a quadratic through both flanks and the crest at each height.
The bend stays sharp. This is a trial shape. Only the front faces of
the generated roof participate in Blender BVH depth tests. At one ray
per pixel the folded counts must match the full scene in both views.

[Results](profile.txt) use regular N × N subpixel grids at 1280 × 720.
Shared, lost and gained areas count samples divided by N². Raw angles
average over all shared samples. To isolate normals from silhouette
changes, sum each profile's normals over identical shared samples in
each pixel, then measure the angle between the sums. Mean and maximum
use pixels with at least half shared coverage, weighted equally.

At 32 × 32 the roughly 15° raw difference fell to 3.64° across 69
square pixels (peak 12.22°) and 1.88° across 44 flight pixels (peak
5.19°). Both means changed by less than 0.03° from 16 × 16. Total
changed coverage stayed under 0.3 pixel per view. A normal signal
survives, strongest from the square. This does not establish visible
shading improvement or predict browser texture filtering. Test mip
filtering offline before considering a runtime asset. No directional
lighting, texture bake, production change, UHD 620 run or timing claim.

## Rib mip filtering at fb91b78

Can a small normal texture approximate the rounded reference on the
existing fold? Run [mips.py](mips.py) in place of profile.py with the
same Blender command. Two runs matched and all previous profile rows
reproduced. [Raw results](mips.txt) include both grid sizes and peaks.

Use one 16 × 1 object-space RGB normal strip per course, taking the
first triangle of each rounded segment. Map the two planar flanks to
equal halves. Average adjacent encoded bytes with rounding at each
reduction. Clamp at the ends, interpolate linearly within levels and
normalize after filtering. Auto blends adjacent levels at the clamped
log2 of the larger absolute screen derivative of the texel coordinate,
computed analytically on the hit plane at each shared subpixel.
Use the same majority mask and angular comparison as above.

| Mean error at 32 × 32 | Fold | 16 | 8 | 4 | 2 | 1 texel | Auto |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Square | 3.64° | 4.44° | 4.83° | 5.91° | 8.92° | 27.77° | 11.77° |
| Flight 17.5 s | 1.88° | 4.08° | 4.47° | 5.52° | 8.28° | 23.59° | 16.17° |

Auto sampled levels 2.97–4 and 3.56–4 respectively. Its mean changed
by less than 0.02° on grid refinement. Coarse levels mix opposite
flanks even where only one contributes to the pixel. The finest level
reduced the square peak from 12.22° to 7.20° but increased both means.

Two standalone RGBA8 strips would add two requests and 248 bytes of
logical texels including mips (2 × 31 × 4), excluding allocation
overhead. Inline generation would add zero requests. Keep the fold
with zero added bytes or requests. This offline spatial estimate omits
hardware derivatives, temporal motion and shading. No UHD 620 run,
browser change or timing claim.

## Local occlusion at 3a7496b

Would rounding add enough local shading on the rib to justify a bake?
Run [ao.py](ao.py) instead of profile.py with the same Blender command.
Use the previous camera hits and shared majority mask. At each shared
sample, offset the hit 0.1 mm along its face normal. Count the fraction
of cosine-weighted hemisphere rays blocked within 18 cm (twice the flank
width). Use a deterministic equal-area disk spiral and the corresponding
profile plus the rest of the roof as two-sided blockers. No directional
light, distance falloff or material response.

In [the output](ao.txt), fold and rounded are mean blocked percentages
over majority pixels, each normalized by its own shared sample count.
For the absolute change, subtract blocked counts within each pixel and
divide by all N² × rays trials, treating unshared areas as unchanged.
Report mean and peak in percentage points. The last column counts
changes of at least 1/255 of unit linear intensity. This scale is a
reference for an 8-bit map, not a display visibility threshold.

| 32 × 32, 512 rays | Mean change (pp) | Peak (pp) | Pixels ≥ 1/255 |
| --- | ---: | ---: | ---: |
| Square | 0.080 | 0.168 | 0 of 69 |
| Flight 17.5 s | 0.095 | 1.154 | 1 of 44 |

Shared areas match the normal probe at both grid sizes. At 512 rays,
doubling grid resolution changed means by less than 0.003 pp. Angular
sampling matters more. At 16 × 16 the 128-ray means were 0.160 and
0.167 pp, so the precise magnitude remains uncertain. All three settings
put only one flight pixel and no square pixels above the reference step.

A small signal survives filtering. Keep the fold and skip a dedicated
occlusion map (zero added bytes or requests). This measures the rib
only. It excludes shadows cast onto adjacent tiles, motion and final
display shading. Offline only. No browser change, UHD 620 run or timing
claim.

## Stage 3.3 roof widths at eb8c6b4

Can all four turret ribs share a distant tier? Removing the four
triangles per hip per course would take the roof from 1,488 to 1,456
triangles in the same draw. Keep the roof surfaces and finials intact.

Run `node docs/performance/audits/2026-12-27-ceramic/widths.mjs` from
the root. The [probe](widths.mjs) checks both courses and all four
shared bends in the production mesh. It uses the [window route
samples](../2026-12-27-windows/README.md) at 60 Hz, full scale and
DPR 1. Reject only whole fans outside a common frustum plane. Ignore
occlusion and facing. A near crossing forces hold.

Bound the folded width by adding both crest-to-flank bounds. Each
half has a diagonal from the low crest to the high flank. At fraction
t up the course, the two section vectors are t times the top edge
and (1−t) times the bottom edge. For each edge, the perspective
numerator divided by diagonal depth is a depth-weighted interpolation
of the endpoint vectors, so its norm cannot exceed the larger endpoint
norm. Divide by minimum depth on the opposite side and multiply by
focal length. The larger edge bound covers the weighted sum. Check
projected chords at foot, midpoint and tip. This measures width,
not contrast or the length of a pale line.

[Sample runs](widths.txt) stayed below 0.9 px from takeoff through
14.4667 s at 720p and 11.6500 s at 1080p. All 700 shared samples
passed, with 1080p maxima of 0.8648 and 0.8973 px. Neither walking
route had an eligible in-view sample. Keep walking detail. Compare
flight frames at 6 and 11 s before considering a switch. Offline
only, no UHD 620 capture, timing or production change.

## Flight comparison at 19f9d0d

Does a width below 0.9 px preserve the flight image when all four
pale ribs disappear? The [capture harness](../2026-12-27-portal/capture.py)
skips only the rib fans on the rectangular turret courses ending at
20.5 and 26.5 m in a temporary copy. The roof drops from 1,488 to
1,456 triangles. Both builds use the scene hash above, fixed scale,
DPR 1 and water frozen at 6 s. Run from the repository root.

```sh
flock -n build/bench/lock xvfb-run -a -s "-screen 0 1920x1080x24" env PYTHONPATH=scripts/performance bash -ec '
  cat /proc/loadavg /sys/class/power_supply/*/online || true
  for s in 6 11; do
    for h in 720 1080; do
      for v in full stripped; do
        echo "$s $h $v"
        python3 docs/performance/audits/2026-12-27-portal/capture.py "$v" --roof="$s" --orbit="$h"
      done
    done
  done'
python3 docs/performance/audits/2026-12-27-windows/compare.py --roof
```

Core i7-8550U, AC online, starting one-minute load 0.78. Chrome
159.0.8154.112 under Xvfb, ANGLE on Mesa Intel UHD 620. The
[replay](../2026-12-27-windows/compare.py) verifies triangle counts,
matching frame metadata and dimensions before comparing lossless RGB.
[Raw differences](diff.txt) include bounding boxes and counts with
at least eight levels of change on any channel.

| Flight | Frames | Changed pixels (noon / golden / dusk) | Peak channel difference out of 255 |
| --- | --- | --- | --- |
| 6 s | [720p](6/720/) | 50 / 53 / 22 | 50 / 118 / 62 |
| 6 s | [1080p](6/1080/) | 120 / 147 / 67 | 51 / 120 / 63 |
| 11 s | [720p](11/720/) | 60 / 61 / 28 | 74 / 87 / 84 |
| 11 s | [1080p](11/1080/) | 116 / 108 / 85 | 86 / 107 / 94 |

Reject the rib-free tier. Even the least affected pair has 18 pixels
changing by at least eight levels. Width alone misses the contrast
of these long lines. Keep the full roof throughout flight and walking.
Separate builds do not measure live transitions, uploads, desktop
pacing or GPU time. The walking budget remains unmet.
