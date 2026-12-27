# Stage 3.1 doorway framing at db9d351

Use the central arch of City Hall facing the Blue Fountain. The
[field review](../../../WALK.md#p12-blue-fountain-facade-pilot) identifies
frame 005 for the three arches and balcony, 002 for context and 006–007
for adjoining bays. The wider middle opening gives a close look at the
bars and curved trim while both smaller arches remain controls.

In [addEntrance](../../../../site/src/buildings/city-hall-facade.js)
the zero offset opening is 4.30 m wide. The wall midpoint is
(x, z) = (−18.505, −24.06) m, also the detail tour target. Bound the
trim by a 5.38 m wide rectangle from pavement to 4.34 m on that plane.
These are model dimensions. The field review supplies no depth measurement.

## Control frames

Repeat each row with `?time=noon`, `?time=golden` and `?time=dusk` at
1280 × 720, DPR 1, fixed scale. Sample path time directly in seconds.
The [tour](../../../../site/src/profile/tour.js) uses a 1.65 m eye,
zero pitch here and 72° vertical field of view. Keep the actual
[flight](../../../../site/src/render/camera-flight.js) fog and aim.

| View | Path and sample | Seconds | Projected bounds in pixels from top left |
| --- | --- | ---: | --- |
| Doorway | Detail, Portal approach end minus 1 ms | 30.936537 | (418,138)–(859,496) |
| Across square | Classic, Opening view standing + 2 s | 28.091393 | (591,319)–(667,385) |
| Lateral | Detail, Along the facade + 1 s | 31.937537 | (496,138)–(840,496) |
| Flight | Glide key (−33,6,−80) toward (−12,14,−40) | 17.5 | (735,463)–(783,504) |

The exact approach end cuts to another position. Freeze just before it.
Keep the lateral leg in motion as well when checking depth and shimmer.

Run `node docs/performance/audits/2026-12-27-portal/views.mjs` from
the checkout. The [offline check](views.mjs) passed for all four
rectangles and verified the three enabled presets. Projection is independent
of light. Occlusion, actual visible pixels and lighting remain unchecked.
No desktop captures or UHD 620 timings in this step. Keep default detail frozen.

## Production controls at 4d831b1

Chrome 159.0.8154.112 reported Intel UHD 620 via ANGLE Mesa ES 3.2
under Xvfb in all twelve [frame records](frames.json). The first run
failed the size assertion because the page margins reduced the canvas.
The [driver](capture.mjs) now sizes the viewport element to 1280 × 720
without borders. The [temporary Vite build](capture.py) fixes scale at
one and water time at six seconds. It reads the canvas after the third
draw at each pose, before browser overlays. Each lossless WebP decoded
to the original RGB pixels. Reproduce from the checkout with Chrome,
Playwright and Pillow installed.

```sh
flock -n build/bench/lock xvfb-run -a -s "-screen 0 1280x720x24" env PYTHONPATH=scripts/performance python3 docs/performance/audits/2026-12-27-portal/capture.py
```

| View | Noon | Golden hour | Dusk |
| --- | --- | --- | --- |
| Doorway | [noon](noon-doorway.webp) | [golden](golden-doorway.webp) | [dusk](dusk-doorway.webp) |
| Lateral | [noon](noon-lateral.webp) | [golden](golden-lateral.webp) | [dusk](dusk-lateral.webp) |
| Square | [noon](noon-square.webp) | [golden](golden-square.webp) | [dusk](dusk-square.webp) |
| Flight | [noon](noon-flight.webp) | [golden](golden-flight.webp) | [dusk](dusk-flight.webp) |

The full arch and individual vertical bars are visible in both close
views under every light. The lateral view exposes the flat appearance
of the opening. Across the square the arch remains clear, but several
central bars disappear at golden hour and dusk. In flight a lamp covers
part of the lower grille and the remaining bars look broken. Use that
frame for the arch silhouette and surrounding trim. Use the square for
distant grille continuity. Static frames cannot establish shimmer,
frame pacing or desktop presentation. No change to shipping detail.

## Procedural baseline at df39736

Run `node docs/performance/audits/2026-12-27-portal/baseline.mjs` from
the checkout with site dependencies installed. The [probe](baseline.mjs)
reads the generated scene and selects the central opening in the actual
facade buffer after finishes. Keep the shared backing, plinth courses,
balcony, brackets and both smaller arches outside the replacement.

The opening contributes 63 of 6,986 facade triangles, 189 unindexed
vertices and 9,828 bytes of attribute data. Each vertex carries three
float triples (position, normal, colour) and two float pairs (finish
and grain). The shared MeshStandardMaterial uses vertex colours, a
normal map and one finish texture for both roughness and metalness.
There is no separate portal draw, material, texture or request. Count
any extra batch and mip chain against that baseline.

| Buffer order, outward cm | Triangles | Submitted m² | Exposed m² |
| --- | ---: | ---: | ---: |
| Grille 11 | 30 | 1.935 | 1.891 |
| Dark opening 9 | 11 | 14.810 | 12.919 |
| Inner border 7 | 11 | 16.393 | 1.582 |
| Outer stone 5 | 11 | 18.095 | 4.142 |

A 2 mm grid normal to the wall counts each cell once for exposure,
including three foreground brackets at 14 cm in the mask. Equal-depth
overlap counts once. The rail overlaps the tops of 14 bars by 7 cm.
Every triangle contributes samples. Removing whole triangles would
leave gaps. Trim bars at the rail and cut covered interiors when
rebuilding layers, checking lateral parallax before accepting cuts.
Keep projecting faces first. These areas estimate overlap only.
No GPU timing or new hardware run for this offline inspection.

For both trials preserve the ten-segment curves, outer stone starting
at 0.59 m, inner border down to 0.045 m and the dark opening. Match
the three apex heights (4.34, 3.93 and 3.77 m), the 4.30 m rail at
2.48–2.57 m and 45 mm bars on 280 mm centres starting 1.92 m left
of centre in frontage coordinates. Use the same masonry colours and
scene lighting. Compare against all twelve frames above, checking
bracket overlap, lateral depth, distant bar continuity and the lamp
occlusion. Check shimmer during motion separately.
