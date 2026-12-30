# Switching the season during the walk

Question: is a live switch cheap enough, or should the page reload? Base d0e9b08,
branch `1.3.0/season-switch`. The scene of one season draws the same meshes as before.

Muted headless Chrome 1280 × 800 on Intel UHD 620, dev server, golden hour, standing at
the start. A script pressed `G` and `T`, recorded the gaps between frames for 1.5 s, and
counted the WebGL objects created and deleted. One run; the numbers show the order of
magnitude, not a comparison of builds.

| Press | Longest gap between frames |
| --- | --- |
| `G`, first return to winter | 217 ms |
| `G`, the next nine | 50–150 ms |
| `T`, a light seen for the first time | 0.35 s, and 2.6 s and 3.4 s for a change between lights with and without shadows |
| `T`, a light seen before | 83–300 ms |

The picture fades from a still copy of the old one, so the gap reads as a slightly longer
fade.

**Memory.** Winter returned to 855 buffers and autumn to 866 on each of the first four
switches, and to 862 and 873 after all four lights. Textures stayed at 51. Nothing of the
old season remains on the GPU.

**With snow.** The same run on a local merge with `1.3.0/snow` at 604cd56, where winter
also covers the ground and roofs: 33–133 ms, and once 1.1 s, when the bare materials
compiled for a light seen only with snow. That is less than the first change of light in
the same run (1.6–1.7 s). The fair and the New Year decoration do not exist yet; their
geometry adds to the switch to winter only.

Decision: switch live.

Not covered: Samsung and Iris Xe, a production build, a paired timing run.
