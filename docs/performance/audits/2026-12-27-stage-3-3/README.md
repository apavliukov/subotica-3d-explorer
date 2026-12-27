# City Hall projected detail at dd29b17

Keep the current geometry throughout flight and walking. Retain no
new tier. None of the four trials demonstrated a walking benefit
at equal quality. The 0.9 px threshold screens candidates for image
comparison. It cannot predict the contrast of a narrow feature.

| Section | Evidence at 720p and 1080p | Decision |
| --- | --- | --- |
| [Entrance](../2026-12-27-portal/README.md#stage-33-displacement-bound-at-fb88e42) | The displacement bound passed only at 4.850–7.483 s of flight. Six separate-build pairs matched at 6 s. | Skip replacing the entire facade to defer 238 extra triangles for this interval. |
| [Windows](../2026-12-27-windows/README.md#live-extension-at-39253e7) | All 18 stepped pairs matched around the 11.400 s extension with a full cached shadow. | Keep all 82 strips. Omitting 164 triangles early in flight saves no draws or startup bytes. |
| [Roof](../2026-12-27-ceramic/README.md#flight-comparison-at-19f9d0d) | All 12 flight pairs differed despite subpixel rib widths. Peak channel change reached 120/255. | Keep the four ribs and their 32 triangles. |
| [Tower](../2026-12-27-tower/README.md) | The smallest in-frame group maximum diameter was 0.915 px at 720p and 1.373 px at 1080p. | Keep the 32 minor marks and their 64 triangles. No removal trial warranted. |

## First turn

Warm-up disables frustum culling. Visible attached geometry can
upload before the camera turns. Hidden or unattached replacements
can still incur the full cost on first submission. The [entrance
probe](../2026-12-27-portal/README.md#stage-33-entrance-buffers-at-ab3d3f1)
recorded five new buffers totalling 1,126,944 bytes, or 2,216,760
bytes with both facades retained. These are offline logical sizes.
No live entrance switch was measured.

The [window replay](../2026-12-27-windows/README.md#window-buffers-at-96531be)
uploaded all 1,089,816 bytes during warm-up. In the live trial both
builds made seven buffer calls on sample 683 and zero on samples
684 and 685. Only the latter two cover extension and its aftermath.
Neither result establishes stall-free first turns on the desktop.

## Acceptance gaps

This synthesis changes no rendering or collisions. Image comparisons
used Intel UHD 620 under Xvfb. The [desktop walking deficit](../2026-12-27-stage-2/README.md)
remains open. Before adopting any future tier, verify a visible gain
on foot, continuous transitions and updated shadows across light
changes, and unchanged navigation. Measure first encounters separately
from warm returns in alternating fixed and adaptive desktop pairs
under the [protocol](../../README.md). Stage 3 remains open.
