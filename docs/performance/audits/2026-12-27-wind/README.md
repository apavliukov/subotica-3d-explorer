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

## Dry holds at 4256c88

One fixed noon pair on AC, i7-8550U, Chrome 159.0.8154.112, Mesa UHD 620
via ANGLE GL-EGL. Xvfb 1920 × 1080, viewport 1280 × 720 DPR 1,
buffer 1201 × 650. Starting one-minute loads 3.66 and 3.92.
Both builds used scene.json SHA-256
`38b709cf5c72c432071a156df4e410e664ae5b45dc8b3ed7f25c2a4f3fd47e09`.
[Probe](probe.cjs), [vertex displacement and visibility](trial.mjs),
[static](static.json) and [sway](sway.json). From the repository root
with the benchmark lock held, run the following twice, adding
`--sway` only on the second invocation.

```sh
PLAYWRIGHT_PACKAGE=$(npm root -g)/@playwright/cli/node_modules/playwright \
  xvfb-run -a -s "-screen 0 1920x1080x24" node docs/performance/audits/2026-12-27-birds/idle.cjs --wind --capture --fixed
```

After one second to settle, count renders over the next two seconds.
Water stayed inactive. Facing the trees (+1), static drew zero twice.
Wind kept one subscriber and drew 60 in 2.026 s on entry and 92 in
2.025 s on return. Facing away (−1), both variants met the zero
draw target twice with zero subscribers. Last frame submissions
matched at 54 calls / 143,009 triangles facing the row and
78 / 212,755 away. The trial adds a material variant and time uniform
without new geometry or per-frame matrix uploads.

Separately, freeze the clock at 30 Hz steps and read the final WebGL
buffer for phases −1 through 120. At phase zero both PNGs matched
byte for byte. Over 120 steps the static green channel never changed.
Wind produced 72,208 pixel steps of at least 16/255 and 1,275 local
extrema with both adjacent differences at least that large. This
diagnostic threshold measures contrast, not human perception. The
strongest reversal was 118 → 70 → 114 at (496, 167) in frames 6–8.
Counts include repeat events and differ from binary coverage above.

![Static and sway frames 0, 1 and 2 at the same branch](edges.png)

Each 110 × 110 crop starts at (484, 166) from top left. At (539, 221)
green went 80 → 49 → 79 across the three sway frames. Full captures
remain under build/bench as static0.png through static2.png and
sway0.png through sway2.png.

Reject this continuous sway. The exit gate worked, but the dry view
lost idle sleep while visible and thin edges showed transient contrast
spikes. Keep production static. No conclusion about perceived flicker
at live cadence, walking budgets, GPU time, adaptive desktop, shadows,
pause, map or hidden tabs. No further runs for this variant.
