# Stage 4.6 wind screen at c7b53b1

[Issue 3](https://github.com/apavliukov/subotica-3d-explorer/issues/3).
Can the bare branches of one south garden row move gently while a dry
view looking away still sleeps? Keep production static. Run
`node docs/performance/audits/2026-12-27-wind/wind.mjs` with Node 24
and site dependencies. [Replay](wind.mjs) and [scene hash and counts](wind.txt).

Use instances 4 through 9 (zero based) of the 18-tree batch. Displace
vertices along world X by a four-second sine at 30 samples/s, capped
at 40 mm and weighted quadratically from 2 to 7.5 m above ground.
The base stays fixed. Compare the union of projected triangles at pixel
centres against the same six static trees. The last pose reproduces the
rest mask exactly. Count a reversal when coverage changes for just one
sample, including across the loop seam. Check each event at an occupied
sample with front-facing triangle rays against the rest of the world.
Repeated events at a pixel count separately.

The walk camera at (29, 1.65, 42) clears both collision checks. Aim at
(39, 6, 56) to see all six padded bounds or (19, 6, 28) to exclude all
six. Both exclude water at both sizes. A visibility gate could therefore
sleep on exit. Continuous wind would keep the first view awake even
when standing still. Production has no wind subscriber in either view.

| Buffer | Rest pixels | Changes per cycle | Peak per step | Reversals | Clear rays |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1201 × 650 | 27,337 | 21,550 | 295 | 51 | 51 |
| 1920 × 1080 | 75,527 | 59,528 | 818 | 130 | 130 |

Static coverage has zero changes by construction. These isolated edge
reversals indicate shimmer risk. They cannot establish perceptible
flicker after antialiasing, lighting or compositing. No GPU device
was exposed in this session. UHD 620 timing, browser pixels, shadows,
pause, map, hidden tab and actual idle frames remain unverified.

Keep wind off. Before moving to 4.7, compare the two dry holds with
and without the trial on UHD 620. Inspect consecutive frames around
branch edges and count draws for two settled seconds after turning
away (target zero). Use the same camera and keep other trials disabled.
