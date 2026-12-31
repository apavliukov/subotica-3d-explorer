# Ground below Republic Square, 31 December 2026

The base plane extends under the whole city. It used to draw before the paving.
Draw it after opaque streets and buildings so depth testing can reject covered
fragments before shading snow and lighting. Keep it before the sky dome so
the dome still benefits from the ground depth. No changes to geometry, materials,
shadow passes, resolution or effects.

## Local GPU diagnostic

Production build of c6a6578 with the ground order change and a temporary hook
to draw the same scene twice. Control sets the plane's renderOrder to 0,
candidate restores 0.5. Same imported scene (SHA-256 starts with 6f6bc862800c).
Local UHD 620, Linux, AC, Chrome 159 under Xvfb, muted, ANGLE gl-egl verified,
1280 × 720 viewport at DPR 1, 1201 × 650 buffer, fixed scale. Shared machine,
one-minute load around 1.6 to 2.6 during the final comparison.

Use winter, cumulus clouds, full moon, default effects. After lazy loading,
sample winter-v1 at eye height 1.65 m, level pitch. Stand at (−52, −97)
looking at (91, −54.6), then face along the leg at (−26, −89.3) and (0, −81.6).
Warm both orders at each pose. Each of five rounds repeats ABBA three times,
starting with B on alternate rounds. Each [sample](samples.txt) is elapsed GPU
time per frame in ms for two consecutive draws using EXT_disjoint_timer_query_webgl2.
Subtract the two six-sample medians within each round. Positive saves time.

| Winter view | Five paired savings (ms) | Median | Draws / triangles, both |
| --- | --- | ---: | ---: |
| Golden, standing | 2.64, 0.13, 0.59, 0.65, 1.05 | 0.65 | 186 / 494684 |
| Golden, midpoint | 1.07, 0.98, 1.78, 0.41, 0.87 | 0.98 | 153 / 458554 |
| Golden, end | 2.07, 0.84, 0.43, 0.54, 1.23 | 0.84 | 145 / 447336 |
| Night, standing | 1.33, −0.06, 1.77, 0.94, 0.31 | 0.94 | 174 / 473386 |
| Night, midpoint | 0.45, 0.35, 1.67, −0.21, 0.63 | 0.45 | 154 / 454076 |
| Night, end | 0.97, 0.46, 0.85, 0.68, 0.18 | 0.68 | 146 / 442858 |

28 of 30 pairs improved. Night at the midpoint is the weakest result.
[Earlier trials](trials.txt) list light, leg fraction, round, probe, control,
probe and saving in ms. The first 80 comparisons were noisy sequential batches.
The next 60 tested plane last (order 3), moving paving too and depth sorting.
The last 48 repeated individual probes with interleaving. Removing SMAA,
trees, bloom or golden shadows changed the picture. Moving paving too was
inconsistent. Sorting all opaque meshes changes many more depth ties.

## Scope

Entry gzip 274,249 bytes. No new draws, textures or uploads. This measures
warm GPU work only. Presentation, pacing, CPU, idle, map, pause, first entry
and adaptive resolution were not benchmarked. Iris Xe and Samsung unmeasured.
Check the walking route on Iris Xe at release before judging budget v2 or
claiming 1 ms there. Revert the order if surfaces flicker or timing regresses.

All 12 RGBA image pairs matched pixel for pixel with animation and cloud time
frozen. Reviewed the three views in autumn at golden hour and in winter at
noon, golden hour and night. The first comparison let clouds advance between
draws and showed sky differences in autumn. Screenshots stay local.

## After widening the street

Repeated the same protocol on d9535df plus the order change after the
street merge (scene SHA-256 starts with 6d1f52ee). Entry gzip 274,505 bytes.
[Raw samples](widened.txt). The cloud clock was fixed for the pictures only.

| Winter view | Five paired savings (ms) | Median | Draws / triangles, both |
| --- | --- | ---: | ---: |
| Golden, standing | 1.92, 0.76, 0.66, 0.67, 1.15 | 0.76 | 187 / 493770 |
| Golden, midpoint | 1.61, -0.18, 1.19, 0.50, 1.02 | 1.02 | 154 / 457640 |
| Golden, end | 1.09, 0.73, 1.00, -0.09, 1.72 | 1.00 | 146 / 446422 |
| Night, standing | 2.05, 0.10, 0.69, -0.04, 1.24 | 0.69 | 175 / 472472 |
| Night, midpoint | 0.70, -0.84, 0.69, 1.01, 0.96 | 0.70 | 155 / 453162 |
| Night, end | 1.13, 0.05, 1.34, -0.36, 0.91 | 0.91 | 147 / 441944 |

25 of 30 pairs improved.
All 12 frozen image pairs still matched. Individual runs varied enough that the size of the gain remains uncertain.
