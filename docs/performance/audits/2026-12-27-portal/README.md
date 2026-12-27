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
