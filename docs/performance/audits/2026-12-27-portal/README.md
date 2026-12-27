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

## Baked trial at f127dce

Test whether filtering a single colour map preserves the distant grille.
Append `baked` to the capture command above, then run
`python3 docs/performance/audits/2026-12-27-portal/compare.py baked`
from the checkout. The [trial](baked.js) runs only in the temporary
build. The first build tried to record browser statistics during the
Node sky bake. Guarding that write fixed it. All twelve [records](baked/frames.json)
match the controls in Chrome version, UHD 620 renderer under Xvfb,
light, pose, fog and flight state.

The original batch retains 6,923 triangles. One opaque arch and its
narrower foot share a plane 7 cm out, replacing all four layers.
The new mesh has 13 triangles and 1,872 attribute bytes, saving 50
triangles and 7,956 bytes. It adds one visible colour draw, a shadow
caster and one cloned material sharing the finish and grain maps.
The 512 × 512 sRGB canvas adds no request. Estimated RGBA8 storage
is 1,048,576 bytes at level zero and 1,398,100 through level nine,
excluding canvas backing, driver overhead and transient uploads.
The bake runs at scene creation. Startup cost remains unmeasured.

[Comparison](compare.py) counts pixels with weighted absolute RGB
difference above eight in fixed crops. Counts show change, not quality.

| Light | Doorway | Lateral | Square | Flight |
| --- | ---: | ---: | ---: | ---: |
| Noon | [23652](baked/noon-doorway.webp) | [14657](baked/noon-lateral.webp) | [1609](baked/noon-square.webp) | [673](baked/noon-flight.webp) |
| Golden | [15954](baked/golden-doorway.webp) | [13557](baked/golden-lateral.webp) | [1625](baked/golden-square.webp) | [775](baked/golden-flight.webp) |
| Dusk | [10408](baked/dusk-doorway.webp) | [10806](baked/dusk-lateral.webp) | [1217](baked/dusk-square.webp) | [449](baked/dusk-flight.webp) |

At square row 370, divide x = 601 through 656 into fourteen four-pixel
spans. Count spans with grayscale range above eight. Noon stays at
14. Golden and dusk rise from 4 to 14 each. This single row suggests
better continuity. In dusk flight the lamp still obscures the grille
and bars are faint. Noon brackets remain in front. The lateral view
loses layer separation and the dark opening now takes the stone finish.

Keep as a visual comparison only. No desktop, motion, adaptive,
lifecycle or paired timing coverage here. The walk still misses budget.
Keep shipping detail frozen and test a hybrid with real trim next.

## Hybrid trial at d456d6a

Keep the two projecting borders and test whether a filtered grille
retains the baked square contrast without flattening the trim. Pass
`hybrid` to both commands used for the baked trial. All twelve
[frame records](hybrid/frames.json) match the original camera, fog,
light, flight state, Chrome version and UHD 620 renderer under Xvfb.

The [trial](baked.js) cuts out the centres of the two trim layers at
5 and 7 cm, leaving 5 cm of overlap at the sides and apex to allow
for parallax. Each band uses twelve quads. The inner band precedes the
outer one in the facade buffer. A separate opening at 9 cm carries
the grille, moving the bars back 2 cm. Scene insertion order alone
does not guarantee draw order across materials.

| Portal | Triangles | Attribute bytes | Extra colour draws | Extra RGBA8 with mips |
| --- | ---: | ---: | ---: | ---: |
| Procedural | 63 | 9,828 | 0 | 0 |
| Baked | 13 | 1,872 | 1 | 1,398,100 B |
| Hybrid | 59 | 9,072 | 1 | 1,398,100 B |

The hybrid facade contains 6,971 triangles including 48 for trim
(7,488 bytes). The opening adds 11 triangles and 1,584 bytes. Both
texture trials use one cloned material and no extra network request.
Changed pixels against production use the same crops and threshold
as the baked trial.

| Light | Doorway | Lateral | Square | Flight |
| --- | ---: | ---: | ---: | ---: |
| Noon | [10599](hybrid/noon-doorway.webp) | [8361](hybrid/noon-lateral.webp) | [1028](hybrid/noon-square.webp) | [462](hybrid/noon-flight.webp) |
| Golden | [10376](hybrid/golden-doorway.webp) | [7369](hybrid/golden-lateral.webp) | [1193](hybrid/golden-square.webp) | [564](hybrid/golden-flight.webp) |
| Dusk | [7130](hybrid/dusk-doorway.webp) | [5662](hybrid/dusk-lateral.webp) | [949](hybrid/dusk-square.webp) | [290](hybrid/dusk-flight.webp) |

All three lateral crops show continuous borders without visible gaps.
Bars look softer up close. All fourteen square spans clear the contrast
threshold under each light, matching the bake. This row cannot establish
motion stability. Keep procedural detail in production. Saving four
triangles and 756 attribute bytes gives little reason to add a draw and
1.33 MiB while the desktop budget remains unmet. Static diagnostics only.
No paired timings, adaptive, desktop or lifecycle coverage for this trial.

## Lateral motion at e26dceb

Check whether filtered bars retain contrast as the camera moves. Run
the locked capture command above with `--motion`, then with
`--motion baked` and `--motion hybrid`. Replay with
`python3 docs/performance/audits/2026-12-27-portal/motion.py`.

Chrome 159.0.8154.112 on UHD 620 under Xvfb sampled the golden lateral
leg from 31.687537 through 32.187537 s every 25 ms at fixed 1280 × 720.
These are path times. Each pose settled for three draws. The 21 poses,
fog and renderer matched across builds. The lossless strips start at
(400, 350) and cover 560 × 20 pixels. Each middle strip matched its
archived lateral still pixel for pixel.

[Replay](motion.py) projects each bar centre at eye height using the
recorded camera and the variant's grille depth. Subtract the mean of
samples 10 cm either side from the centre in 8-bit grayscale. Interpolate
between pixel centres and average rows 359 and 360. Each series has
294 contrasts and 280 absolute changes between consecutive poses of
the same bar. Use nearest rank for p95.

| Series | Minimum contrast | Median contrast | Median change | p95 change | Max change |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Procedural](motion/control/frames.json) | 68.04 | 72.30 | 0.35 | 1.18 | 1.96 |
| [Baked](motion/baked/frames.json) | 58.97 | 69.58 | 0.96 | 4.42 | 9.54 |
| [Hybrid](motion/hybrid/frames.json) | 57.87 | 69.26 | 0.81 | 5.48 | 8.69 |

All bars stayed above eight levels at eye height. The procedural grille
had the steadiest centre contrast. Keep it in production. This short
close pass cannot resolve edge shimmer, distant motion or perceived
flicker. No desktop playback, adaptive or frame timing measurements.

## Stage 3.2 reveal at f12290b

Test whether a deeper arch makes the opening legible from the side
without gaps around the procedural grille. Append `recess` to the locked
capture command above and replay with `python3 docs/performance/audits/2026-12-27-portal/compare.py recess`.
The initial build tried to write browser telemetry during the Node sky
bake. Using globalThis fixed the build. All twelve [records](recess/frames.json)
matched the controls for Chrome, UHD 620 under Xvfb, camera, light and fog.

The [prototype](recess.js) projects the surround out from the intact wall.
The **estimated 30 cm** runs from the inner lip at 39 cm to the existing
back at 9 cm. The bars remain at 11 cm. Five strips of twelve quads
replace two filled arches. The stone legs now extend down to 4.5 cm
instead of 59 cm, covering part of the plinth. This also changes the
silhouette. The threshold stays open. Returns disable automatic depth
sorting on this frontage. The facade grows from 6,986 to 7,084 triangles
(+15,288 attribute bytes at the baseline stride), with no extra material,
draw, texture or request.

Changed pixels in the original crops above eight grayscale levels of
absolute RGB difference converted to luma follow the same replay as 3.1.

| Light | Doorway | Lateral | Square | Flight |
| --- | ---: | ---: | ---: | ---: |
| Noon | [39070](recess/noon-doorway.webp) | [22838](recess/noon-lateral.webp) | [1072](recess/noon-square.webp) | [399](recess/noon-flight.webp) |
| Golden | [48587](recess/golden-doorway.webp) | [24291](recess/golden-lateral.webp) | [1831](recess/golden-square.webp) | [720](recess/golden-flight.webp) |
| Dusk | [33544](recess/dusk-doorway.webp) | [17817](recess/dusk-lateral.webp) | [580](recess/dusk-square.webp) | [276](recess/dusk-flight.webp) |

The soffit and left jamb are visible in all six close frames, clearest
at golden hour. No visible cracks along the inner edge. The projected
crown hides the middle balcony bracket head-on and the thin bright
outer edge on the golden lateral frame needs a motion check. Square
contrast counts stayed at 14, 4 and 4. Keep this trial isolated.
No walking timings, adaptive, desktop or lifecycle coverage. The
desktop p95 deficit remains unresolved.

## Stage 3.2 cornice at 1d81eea

Test whether a projecting cornice restores the middle bracket without
losing balcony detail. Append `cornice` to the locked capture command.
From this audit directory run `python3 compare.py cornice` and
`python3 compare.py cornice recess`. All twelve [records](cornice/frames.json)
matched both references on UHD 620 under Xvfb after granting the local
server access outside the sandbox. No desktop, adaptive, lifecycle or
walking timings. The desktop p95 deficit remains.

All dimensions are estimates. The cornice starts at 4.38 m, leaving
4 cm above the 4.34 m crown. The central support touches the 37 cm
stone face and projects another 8 cm. All eleven brackets end flush
with the underside at 4.38 m, 4 cm behind the 49 cm leading edge.
Twelve closed blocks replace twelve quads. The facade reaches 7,204
triangles (+120 over recess, +218 over production), adding 18,720
attribute bytes over recess at the baseline stride. Same batch and
textures, no extra requests.

Pixels above the previous eight-level threshold in the 400 × 180
crop starting at (440, 55), comparing production / recess to cornice.
The higher crop includes the underside and balcony openings.

| Light | Doorway | Lateral |
| --- | ---: | ---: |
| Noon | [36477 / 18183](cornice/noon-doorway.webp) | [25506 / 17465](cornice/noon-lateral.webp) |
| Golden | [30966 / 18444](cornice/golden-doorway.webp) | [22392 / 17195](cornice/golden-lateral.webp) |
| Dusk | [21656 / 8092](cornice/dusk-doorway.webp) | [12854 / 6921](cornice/dusk-lateral.webp) |

The middle bracket is visible again in all six close views. The lateral
views show the bracket sides and a continuous soffit. However, the lip
hides the bottoms of the dark balcony rectangles, merging them into the
band at noon and golden hour. Compare the [production](golden-lateral.webp)
and [recess](recess/golden-lateral.webp) gaps. Keep this isolated.

## Stage 3.2 balcony at 95af495

Test whether moving the parapet forward clears the lip. Append
`balcony` to the locked capture command. The local server needed
permission outside the sandbox. From this directory run
`python3 compare.py balcony` and `python3 compare.py balcony cornice`.
All twelve shared [poses](balcony/frames.json) matched both references
in Chrome 159 on UHD 620 under Xvfb. Two additional golden views
look back at the ends from 13 m either side and 6 m out.

Estimated depths from the wall are 45 cm for stone, 46 cm for trim
and 47 cm for the dark rectangles, all behind the 49 cm lip. These
remain flat markings. Two closed blocks replace two quads, bringing
the facade to 7,224 triangles (+20 over cornice, +238 over production).
That adds 3,120 attribute bytes over cornice at the baseline stride.
Batch, textures and requests unchanged.

Changed pixels against production / cornice in the same upper crop
and threshold as the cornice trial.

| Light | Doorway | Lateral |
| --- | ---: | ---: |
| Noon | [44473 / 8613](balcony/noon-doorway.webp) | [37534 / 12572](balcony/noon-lateral.webp) |
| Golden | [39845 / 9207](balcony/golden-doorway.webp) | [34502 / 12558](balcony/golden-lateral.webp) |
| Dusk | [30060 / 8404](balcony/dusk-doorway.webp) | [24817 / 11963](balcony/dusk-lateral.webp) |

A visible strip of stone separates the rectangles from the band in
all six close crops. The centre bracket remains visible. Both
[negative](balcony/golden-left.webp) and [positive](balcony/golden-right.webp)
offset views show closed returns with no visible gaps at the red wall.
Square grille scores stayed at 14, 4 and 4. Retain for motion checks
only. No desktop, adaptive, lifecycle or walking measurements.
Desktop p95 still misses budget.

## Stage 3.2 upper motion at d54b625

Does the projecting stone flash or close the parapet gaps during the
golden lateral pass? Append `--upper` and then `--upper balcony` to the
locked command above. Run [upper.py](upper.py) here. Chrome 159 on UHD
620 under Xvfb required host GPU and loopback access. Both sequences
([control](upper/control/frames.json), [trial](upper/balcony/frames.json))
match the 21 grille poses and metadata. The 760 × 230 lossless crops
start at (320, 40). Both middle crops match their static views exactly.

At nine central markings per pose, sample the stone at 4.71 m against
the brighter of the marking and band centres on their respective planes.
Minimum grayscale separation across 189 samples was 30 levels in
production and 26 in the trial. No sampled gap closed.

Scan ±10 pixels around the projected right outer facet (0–18 degrees)
per visible row, excluding endpoints. No control row reached 175/255.
Trial rows reaching 175 fell from [39/39](upper/balcony/golden-09.webp)
to [34/39](upper/balcony/golden-10.webp), [14/39](upper/balcony/golden-11.webp)
and [0/40](upper/balcony/golden-12.webp). At 190 the highlight disappears
two poses earlier. Neither threshold shows a return through pose 20.
The narrowing sunlit side becomes intermittent near grazing incidence.
This leaves a potential shimmer risk. Keep the +238 triangles experimental.
No desktop playback, adaptive, lifecycle or timing evidence. Desktop p95
remains over budget.

## Stage 3.3 entrance projection at 10d02ae

Can the balcony trial switch to production during a walk without a
visible jump? Run `node docs/performance/audits/2026-12-27-portal/transition.mjs`
from the checkout. The [probe](transition.mjs) samples the detail tour
at 60 Hz plus 1 ms before each leg ends. [Results](transition.txt)
use route seconds and 1280 × 720 pixels at DPR 1, fixed scale.

The first 34 approach samples (26.091–26.641 s) place the whole
16.4 m section at depths 0.02–0.49 m outside a horizontal frustum
plane. At 26.658 s that guarantee ends. During the one-second turn
some endpoints pass behind the eye, so only test the envelope there.

| After the turn | Poses | Arch width | Cornice width | Rim shift | Cornice shift |
| --- | ---: | ---: | ---: | ---: | ---: |
| Approach | 232 | 126–469 | 386–1461 | 2.09–11.82 | 4.34–41.68 |
| Lateral | 247 | 140–432 | 627–1495 | 9.91–13.71 | 15.78–41.10 |

Widths span unclipped trial endpoints at the outer stone spring and
lower cornice edge. Shifts are ranges of per-pose maximum displacement
between corresponding production and trial points inside both frames.
Sample the two outer rim spring points and the bottom of the cornice
every 10 cm. Occlusion, shadows, changes in shading and the extended
stone base are outside this test. These are geometric risk estimates.

No sampled settled pose keeps both edge shifts below one pixel.
Test selecting relief while the entrance is offscreen and holding it
through the lateral pass. Check distant approaches before choosing an
exit threshold. The tour cut between legs cannot protect a free walk.
Offline only. No UHD 620 run, performance claim or runtime change.

## Stage 3.3 distant entrance at fecdd43

Can the projected cornice span identify a safe swap? Run
`node docs/performance/audits/2026-12-27-portal/distant.mjs` from the
checkout. The [probe](distant.mjs) repeats the two edge measurements
above for every classic leg and the opening spline, including landing.
[Intervals](distant.txt) give inclusive sample times at 60 Hz with one
extra pose 1 ms before each walk leg ends. Fixed 1280 × 720, DPR 1.

Outside requires all eight envelope corners (height 0.03–5.27 m)
beyond a common frustum plane. Partial means incomplete edge coverage
or depth clipping. Partial-above already exceeds the limit on at least
one retained pair. Only complete samples qualify for the below test.
Span is the screen distance between the trial lip endpoints.

- Classic has 893 complete poses. All exceed one pixel. Of 54 partial
  poses, 51 already exceed it and three remain uncertain. The envelope
  is outside at 0–5.833, 10.233–12.200 and 18.600–26.090 s and throughout
  the park leg. The cut to the opening view reveals a 2.68 px lip shift.
- Flight never leaves the frame by this test. Both maxima stay below
  one pixel for 462 samples from 1.700 to 9.383 s. The lip reaches
  0.9991 px there. At 9.400 s it reaches 1.0045 px. At landing the
  opening view uses a different pitch from the classic standing pose.

Reject a span-only threshold. Flight spans of 38.43–48.87 px pass
during the middle interval, yet a foreshortened 9.51 px span on the
walk fails. Test a conservative projected depth displacement bound
with a margin for resolution changes. Hold the selected tier through
uncertain poses. Even passing samples say nothing about occlusion,
shading or shadow discontinuity. Offline only, no UHD 620 measurement,
timing claim or change to default detail.

## Stage 3.3 displacement bound at fb88e42

Run `node docs/performance/audits/2026-12-27-portal/distant.mjs --bounds`
for the [intervals](bounds.txt). Same poses and clipping rules as above,
plus the detail tour. At fixed 16:9 and DPR 1, 1080p multiplies all
720p displacements by 1.5.

For camera-space transverse position p and positive depth z, the shift
to (q, w) is focal length in pixels times ‖pw − qz‖ / (zw). A constant
translation makes the numerator vector affine along each edge. Take the
larger endpoint norm and divide by the product of the separate minimum
depths. Use the larger bound across rim and lip. This can overestimate
strongly at grazing angles. Reject incomplete views for visible swaps.

The bound covered direct samples in all 5,924 complete pose-resolution
pairs. With a 0.1 px reserve, neither walk qualified. Flight alone passed.

| Height | Inclusive seconds | Samples | Peak bound px | Peak observed px |
| --- | --- | ---: | ---: | ---: |
| 720 | 2.6000–8.7333 | 369 | 0.8991 | 0.8243 |
| 1080 | 4.8500–7.4833 | 159 | 0.8995 | 0.8657 |

Use the higher resolution for both when testing a single flight upgrade.
Hold through landing. For walking, select before the entrance enters the
frame and hold through partial views. No eligible sample reached one pixel
on either measured edge. Other geometry, shading and shadows could still
pop. Check matched frames before adding runtime logic. Offline only.
No UHD 620 coverage, timing claim or production change.

## Stage 3.3 flight comparison at 23c4271

Hypothesis: selecting the projected entrance at 6 s inside the shared
bound could hide the change in relief, including any shadow footprint.
Repeated the locked capture above with a 1920×1080 Xvfb screen, first
with `--orbit=720`, then `balcony --orbit=720`, then both at 1080.
Fixed scale, DPR 1, Chrome 159.0.8154.112, Mesa Intel UHD 620 via ANGLE.
Each pair used the same pose, aerial fog and light. The trial reported
7,224 facade triangles (+238). Run `python3 orbit.py` here to verify
metadata and compare the lossless RGB frames.

| Frames | Noon changed pixels | Golden | Dusk | Max channel delta |
| --- | ---: | ---: | ---: | ---: |
| [720p control](orbit/720/control/) / [trial](orbit/720/balcony/) | 0 | 0 | 0 | 0 |
| [1080p control](orbit/1080/control/) / [trial](orbit/1080/balcony/) | 0 | 0 | 0 | 0 |

No visible shading or shadow difference anywhere in these frames.
The camera is on the far side of City Hall. Occlusion could explain the
match even with larger displacements. Keep 6 s as a possible one-way
upgrade point through landing. Do not infer that the entire interval is
safe. Separate builds cannot expose upload stalls or stale shadow maps
during a live switch. Check warm-up and first use before introducing one.
No desktop pacing measurement or production change.

## Stage 3.3 entrance buffers at ab3d3f1

Would a one-way upgrade at 6 s upload only the extra 238 triangles?
Run from the checkout with the generated scene and installed site dependencies.

```sh
PYTHONPATH=scripts/performance python3 docs/performance/audits/2026-12-27-portal/capture.py balcony --buffers
```

The [probe](buffers.mjs) uses the same temporary balcony edits as the
flight captures. It submits each finished geometry twice through Three.js
r187 WebGLObjects, WebGLGeometries and WebGLAttributes with a recording GL
stub, then disposes the control. Both are unindexed with zero groups.

| Facade | Triangles | Bytes each for position, color, normal | Bytes each for uv2, uv1 | First upload bytes | Repeat bytes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Control | 6,986 | 251,496 | 167,664 | 1,089,816 | 0 |
| Balcony | 7,224 | 260,064 | 173,376 | 1,126,944 | 0 |

[World construction](../../../../site/src/world.js) adds one relief mesh
and applies finishes. [Warm-up](../../../../site/src/render/warm-up.js)
disables frustum culling on the first non-overhead draw. WebGLRenderer
and WebGLShadowMap skip invisible objects. An unattached or hidden
replacement therefore stays cold. Ordinary depth occlusion behind the
building does not prevent upload once the mesh passes the frustum test.
The first qualifying submission after replacement pays for all five new
arrays even if the material and textures are reused.

Holding both tiers leaves ten buffers totalling 2,216,760 bytes. Explicit
control disposal issued five deletes, leaving 1,126,944 bytes. Each retained
geometry also has its CPU arrays. These are logical sizes only. The probe
cannot establish physical residency, driver reclamation or UHD 620 timing.
[Daylight](../../../../site/src/render/daylight.js) disables automatic sun
shadow updates. A live change would also need shadow invalidation when lit.

Skip the whole-facade switch. It would upload over 30 times the 37,128-byte
net increase to defer only 238 triangles until mid-flight. Revisit a shared
static mesh and separate detail meshes only if later trials justify another
draw. No production, navigation or rendering change.
