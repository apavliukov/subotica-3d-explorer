# Stage 4.7 flag controls at dc819f3

[Issue 3](https://github.com/apavliukov/subotica-3d-explorer/issues/3).
Can one small flag show fabric motion up close without distant shimmer
or keeping the renderer awake after a turn? No existing flag was found
in the walk. Use a synthetic test fixture only. No field claim or
production change. Run `node docs/performance/audits/2026-12-27-flag/views.mjs`
with Node 24 and site dependencies. [Replay](views.mjs) and
[output with snapshot hash](views.txt).

Use south garden lamp index 1 of 3 at (42, 0, 42). Pin the west edge
at x = 42.08. Rest cloth spans 1.20 m east and y = 2.25 to 2.95 m
at z = 42. Aim at (42.68, 2.6, 42). Allow ±0.12 m in Z. Each eye
passes both collision checks. All 27 rays per eye to a 3 × 3 grid
at rest and both depth limits clear the visible world meshes.
These samples cannot exclude occlusion between rays.

| Eye | Rest span at 1201 × 650 (px) | At 1920 × 1080 (px) |
| --- | ---: | ---: |
| (45, 1.65, 38) | 100.3 × 76.6 | 166.6 × 127.3 |
| (48, 1.65, 12) | 17.3 × 10.4 | 28.8 × 17.2 |

The padded sphere fits fully in both views. Looking east from the
near eye included water. Instead turn toward (eye.x + 10, 2.6,
eye.z + 8) from each eye. Both exits exclude the sphere and all
four poses exclude active water at both sizes.

Retain these controls for a static versus moving cloth comparison.
Check successive frames and count draws over two settled seconds
after exit (target zero). Offline projection only. No GPU device
exposed. UHD 620 timing, actual pixels, motion and idle remain open.

## Dry holds at 6253098

One fixed noon pair on AC, i7-8550U, Chrome 159.0.8154.112,
Mesa UHD 620 via ANGLE GL-EGL under Xvfb. Starting one-minute
loads 2.34 and 2.33. Viewport 1280 × 720 DPR 1, buffer 1201 × 650.
Scene file SHA-256
`38b709cf5c72c432071a156df4e410e664ae5b45dc8b3ed7f25c2a4f3fd47e09`.
The [fixture](trial.mjs) adds one double-sided mesh of 128 triangles
in both builds. Freeze the travelling wave at phase zero for control.
The candidate advances one uniform with a two-second period. The
west edge stays pinned. Normals stay flat to isolate silhouette changes.

Run the [probe](probe.cjs) from the repository root with the benchmark
lock held. Repeat with `--flutter` appended for motion.

```sh
PLAYWRIGHT_PACKAGE=$(npm root -g)/@playwright/cli/node_modules/playwright \
  xvfb-run -a -s "-screen 0 1920x1080x24" node docs/performance/audits/2026-12-27-birds/idle.cjs --flag --capture --fixed
```

Allow one second to settle before each two-second count. Separately
[read the buffer](../2026-12-27-wind/pixels.cjs) at 30 Hz phase steps
from −1 through 60. Count green-channel differences of at least 16/255
over 60 steps and local extrema with both adjacent differences at
least that large. Counts can include repeat events at the same pixel.

| View | Visible frames, entry / return | Exit frames | Pixel steps | Extrema |
| --- | ---: | ---: | ---: | ---: |
| [Near static](nearStatic.json) | 0 / 0 | 0 / 0 | 0 | 0 |
| [Near moving](nearFlutter.json) | 92 / 43 | 0 / 0 | 4,049 | 4 |
| [Far static](farStatic.json) | 0 / 0 | 0 / 0 | 0 | 0 |
| [Far moving](farFlutter.json) | 102 / 119 | 0 / 0 | 30 | 0 |

Water stayed inactive. All eight exits met the zero-frame target
with no subscribers. Last visible submissions matched within each
pair at 55 calls / 142,599 triangles near and 59 / 150,046 far.
Phase-zero PNGs matched byte for byte in both views. Frames 0–2
remain in build/bench under the JSON stems with the frame number
appended. Near, the strongest reversal was 97 → 130 → 97 at
(572, 354) around frame 4. No distant reversal crossed the threshold.
This does not establish perceived stability at live cadence.

Reject continuous motion at all distances. At the far eye the visible
flag kept the whole scene awake for only 30 qualifying pixel steps
per sampled cycle. Visible animation is exempt from the idle target.
This is a cost versus detail decision. Keep the fixture out of production.
No walking, GPU timing, adaptive desktop, pause, map or hidden-tab
coverage. No further runs for this variant.
