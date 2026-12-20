# Liberty Square daylight comparison

Chrome 159, production Vite build, 1280 × 720 at DPR 1. The viewport fills
the frame with the interface hidden. The default 72° camera looks from
(-30, 1.65, -61) toward (0, 30, -23). Each frame includes the preceding changes.

The first two columns of each detail show matching crops at the same scale.
The third shows the absolute difference in each RGB channel multiplied by
four. Black means no change. Faint speckles can come from JPEG compression.

## P4.1 sun and sky fill

![Tower shadow appearing beside the ground-floor window](light-detail.png)

Full frames · [P3 at b1f905d](baseline.jpg) · [P4.1](shadows.jpg)

The sun casts a shadow to the right of the tower. A fixed 4096² PCF
shadow map covers the study square. Rebuild it if the sun or casters move.

## P4.2 HDR sky and fog

| P4.1 · Uniform sky | P4.2 · Blue gradient and bright horizon |
| --- | --- |
| ![Pale sky](shadows.jpg) | ![Blue sky fading toward the horizon](sky.jpg) |

The procedural sky supplies the background and reflections. The fog shares
its horizon color. Reflections include the sky and a ground tint only.

## P4.3 surface finishes

![Darker copper cap and cooler glazing above the arcade](finishes-detail.png)

Full frames · [Before finishes](sky.jpg) · [With finishes](finishes.jpg)

The shared finish texture uses the existing masonry palette and roof vertex
range. Custom facade colors default to plaster. Check those colors against field photos.

The gzip estimate for JavaScript rose from 184.51 to 186.06 kB. The sky
and finish map require no network requests. These captures used software
WebGL. The [Chrome and Firefox walk benchmark](../PERFORMANCE.md) on Intel
UHD 620 remains open, including cold starts, frame times and rendering counts.

## P4.3 relief and P4.4 GTAO trial

Look where the pier meets the paving. The narrow shadow fades toward the left.

![GTAO darkens the ground along the base of the pier](ao-detail.png)

| Full frames | Direct rendering | With `?gtao=1` |
| --- | --- | --- |
| Arcade | [Pier](near-grain.jpg) | [Pier with GTAO](near-gtao.jpg) |
| Square | [Masonry grain](grain.jpg) | [Masonry grain with GTAO](gtao.jpg) |

Chromium with SwiftShader, production build, 1280 × 720 at DPR 1.
The arcade camera looks from (4.14, 1.65, -139.82) toward (6.5, 1.3, -139.9).
The square uses the camera above.

Both pairs use a shared, mipmapped normal texture repeating every 64 cm
on plaster and 128 cm on stone. Glazing, metal and roof tiles stay smooth.

The difference is small across the square. At the near pier a soft shadow
anchors the base without an obvious second outline. Check for halos in
motion on hardware before enabling GTAO by default. The overhead view
always renders directly. The main JavaScript bundle is 187.73 kB gzip.
The optional pass adds 9.98 kB gzip and requires floating-point render targets.

## P4.5 stone paving

![Slab grain and the recessed edges of interlocking pavers](paving-detail.png)

| Full frames | Original | Grain, relief and variable roughness |
| --- | --- | --- |
| Plaza | [Slabs](slabs-before.jpg) | [Textured slabs](slabs.jpg) |
| Road | [Pavers](road-before.jpg) | [Textured pavers](road.jpg) |

Chromium with SwiftShader, production build, 1280 × 720 at DPR 1.
The cameras at (-78, 1.65, -61) and (-59, 1.65, -140) look at ground
level one metre east and two metres south of each position.

Slabs remain 40 × 30 cm and interlocking pavers 20 × 16 cm, estimated
from frames 054 and 075. Color variation now repeats every eight courses.
The joints stay aligned across texture boundaries in both views.
Height and roughness share a linear texture. The two patterns together
use about 5.3 MiB of RGBA8 textures including mipmaps. The main bundle
grew from 187.96 to 188.07 kB gzip with no additional downloads.
The [hardware walk](../PERFORMANCE.md#p4-default-walk-on-intel-uhd-620) covers frame times. Distant repetition still needs visual review in motion.

## P4.6 ACES daylight

Look at the pale tiles along the ridge, the dark window recesses and
the contrast between the courtyard roofs and the paving.

![ACES softens the brightest tiles and deepens the window shadows](aces-detail.png)

| Full frames | Original daylight | ACES Filmic at 0.85 exposure |
| --- | --- | --- |
| Square | [City Hall](aces-before.jpg) | [City Hall with ACES](aces.jpg) |
| Overhead | [Roofs](aces-before-map.jpg) | [Roofs with ACES](aces-map.jpg) |

Chromium with SwiftShader, production build, 1280 × 720 at DPR 1.
The street pair uses the square camera above. The overhead pair shows
the contrast between terracotta, patterned tiles and pale stone.

The grade uses a deeper blue zenith, less yellow sunlight and stronger
hemisphere fill to keep the shaded arcade readable. At 0.85 exposure,
the pale roof tiles retain their pattern. In the lossless street captures,
3,492 pixels reached 255 in at least one RGB channel before tuning and
none did afterward. The JPEGs above are for visual comparison.

Direct rendering and GTAO's existing OutputPass share the renderer settings.
The main bundle grew from 188.07 to 188.09 kB gzip. No extra pass or
download is needed. Frame times on Intel UHD 620 remain unverified.

## P4.7 vegetation and street details

Frames 035, 037 and 045 show low planting and bare branches. The new
shrub clusters stay below one metre. Branches follow the leaning trunks
and split into finer twigs. Frames 060 and 067 inform the square tree
surrounds and dark lantern frames. The park keeps the triple lanterns
seen in 086–087. Dimensions are estimates. All positions and walking
obstacles are unchanged.

Chromium with SwiftShader, production build, 1280 × 720 at DPR 1.
Counts are for a stationary frame with cached shadows and GTAO off.

| View | Before | After | Draw calls (both) | Triangles before → after |
| --- | --- | --- | ---: | ---: |
| Garden | [P4.6](garden47-before.jpg) | [P4.7](garden47.jpg) | 32 | 98,462 → 106,830 |
| Single lantern | [P4.6](lamp47-before.jpg) | [P4.7](lamp47.jpg) | 30 | 100,427 → 105,827 |
| City Hall | [P4.6](square47-before.jpg) | [P4.7](square47.jpg) | 37 | 105,929 → 115,521 |

The garden camera at (41, 1.65, 48) faces (46, 1.8, 42). The bench and
path remain visible beyond the shrubs. The lantern camera at (85, 1.65, -19)
faces (82, 2, -22). The fixed square camera above still has a clear view
of the tower. Walking tests cover the route and check vertices below two
metres against the obstacle footprints with 1 mm tolerance.

The main bundle grew from 188.09 to 189.23 kB gzip. Initial HTML, CSS,
JavaScript and scene data total about 255 kB gzip. No new downloads.
See the [P4 default walk](../PERFORMANCE.md#p4-default-walk-on-intel-uhd-620) for Chrome and Firefox timings with the street details in place.

## P4.8 street lens trial

Use `?lens=1` for street view or `?lens=1&gtao=1` to include ambient
occlusion. Both effects default to off. The overhead camera always renders
directly.

![City Hall and the sun with effects off, on and the absolute difference amplified four times](lens.png)

| View | Direct | Lens |
| --- | --- | --- |
| Square | [Off](lens-square-off.jpg) | [On](lens-square-on.jpg) |
| Toward the sun | [Off](lens-sun-off.jpg) | [On](lens-sun-on.jpg) |

Chromium with SwiftShader, production build, 1280 × 720 at DPR 1.
The second pair uses the same position and looks at (-51, 27.65, -78.5).
The difference column uses lossless captures before resizing. Fine edges
also reflect differences between direct and offscreen antialiasing.

The strongest change at City Hall is the slight darkening of the corners.
The sun gains a narrow halo. Wider bloom levels approximate lens scatter.
The vignette reduces linear light by up to 12% before ACES. In all four
combinations of lens and GTAO, overhead PNGs were byte-identical and
switching back restored the original street frame for that combination.

The main bundle grew from 189.23 to 189.28 kB gzip. Lens alone loads
another 5.56 kB gzip including the shared composer. The small visual
change leaves little reason to add the blur passes to every frame.
Keep the trial optional. The hardware benchmark covers direct rendering only.
