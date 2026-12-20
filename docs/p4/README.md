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
range. Custom facade colors default to plaster. The next material pass
should check those colors against field photos and add close-range normal
detail. Check contact shadows from walking height on the way out of the arcade.

The gzip estimate for JavaScript rose from 184.51 to 186.06 kB. The sky
and finish map require no network requests. These captures used software
WebGL. The [Chrome and Firefox walk benchmark](../PERFORMANCE.md) on Intel
UHD 620 remains open, including cold starts, frame times and rendering counts.
