# Liberty Square daylight comparison

Chrome 159, production Vite build, 1280 × 720 at DPR 1. The viewport fills
the frame with the interface hidden. The default 72° camera looks from
(-30, 1.65, -61) toward (0, 30, -23). Each frame includes the preceding changes.

| P3 at b1f905d | P4.1 · Sun and sky fill |
| --- | --- |
| ![Original City Hall](baseline.jpg) | ![Tower shadow on the facade](shadows.jpg) |
| P4.2 · HDR sky and fog | P4.3 · First surface pass |
| ![Clear sky above the square](sky.jpg) | ![Glazing, copper, stone and tile](finishes.jpg) |

The sun casts a shadow to the right of the tower. A fixed 4096² PCF
shadow map covers the study square. Rebuild it if the sun or casters move.
The procedural sky supplies the background and reflections. The fog shares
its horizon color. Reflections include the sky and a ground tint only.

The shared finish texture uses the existing masonry palette and roof vertex
range. Custom facade colors default to plaster. Check those colors against field photos.

The gzip estimate for JavaScript rose from 184.51 to 186.06 kB. The sky
and finish map require no network requests. These captures used software
WebGL. The [Chrome and Firefox walk benchmark](../PERFORMANCE.md) on Intel
UHD 620 remains open, including cold starts, frame times and rendering counts.

## P4.3 relief and P4.4 GTAO trial

| Direct rendering | Street view with `?gtao=1` |
| --- | --- |
| ![Square with masonry grain](grain.jpg) | ![Square with GTAO](gtao.jpg) |
| ![Arcade pier](near-grain.jpg) | ![Contact shading at the pier](near-gtao.jpg) |

Chromium with SwiftShader, production build, 1280 × 720 at DPR 1.
The first pair uses the square camera above. The second looks from
(4.14, 1.65, -139.82) toward (6.5, 1.3, -139.9) under the arcade.
Both pairs use a shared, mipmapped normal texture repeating every 64 cm
on plaster and 128 cm on stone. Glazing, metal and roof tiles stay smooth.

The difference is small across the square. At the near pier a soft shadow
anchors the base without an obvious second outline. Check for halos in
motion on hardware before enabling GTAO by default. The overhead view
always renders directly. The main JavaScript bundle is 187.73 kB gzip.
The optional pass adds 9.98 kB gzip and requires floating-point render targets.

## P4.5 stone paving

| Before | With grain, relief and variable roughness |
| --- | --- |
| ![Original plaza slabs](slabs-before.jpg) | ![Plaza slabs in daylight](slabs.jpg) |
| ![Original road pavers](road-before.jpg) | ![Road pavers crossing a shadow](road.jpg) |

Chromium with SwiftShader, production build, 1280 × 720 at DPR 1.
The cameras at (-78, 1.65, -61) and (-59, 1.65, -140) look at ground
level one metre east and two metres south of each position.

Slabs remain 40 × 30 cm and interlocking pavers 20 × 16 cm, estimated
from frames 054 and 075. Color variation now repeats every eight courses.
The joints stay aligned across texture boundaries in both views.
Height and roughness share a linear texture. The two patterns together
use about 5.3 MiB of RGBA8 textures including mipmaps. The main bundle
grew from 187.96 to 188.07 kB gzip with no additional downloads.
Check distant repetition and frame times on the Intel UHD 620 walk.
