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
