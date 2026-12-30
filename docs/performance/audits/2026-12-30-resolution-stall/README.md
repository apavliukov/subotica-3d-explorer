# Stall when the adaptive resolution changes, 30 December 2026

Question: why does the walk stop for about 0.1 s on Iris Xe, and how to avoid it without a softer picture?

**Mostly resizing the canvas, which blocks the page.** The adaptive resolution now resizes only the effect chain and
leaves the canvas alone. On Iris Xe the gaps from 95 ms fall from 157 in 398 steps to 2 in 396. **The stall is shorter, not
gone:** a gap of about 50 ms remains at the third frame after a step. It comes from resizing the effect targets.

## Evidence in the 1.2 recordings

[recorded.py](recorded.py) reads the Iris Xe archives of the [release 1.2 run](../2026-12-29-release-1.2/README.md):
146,012 frames, 170 resolution steps, 43 gaps of 95 ms or more, in 1.1.1 and 1.2 alike. All 43 directly follow the frame that
changed the size, and that frame spent 95 to 126 ms in JavaScript. The median gap after a step is 66.6 ms.

In all adaptive Iris Xe recordings of the repository, noon without effects has no steps in 157,137 frames.

## Cause

[split.mjs](split.mjs) times each part of a step on UHD 620, 1280 × 720 at golden hour, 11 or 12 steps each:

| Resized | Median | 90th percentile |
| --- | ---: | ---: |
| Canvas and effect targets, as in 1.2 | 71 ms | 98 ms |
| Effect targets only | 0.3 ms | 0.5 ms |

Setting the canvas width took 55 ms and the height 18 ms: each reallocates the canvas. After an explicit wait for the GPU (36 ms) the
two still took 31 ms. So the block is about half waiting for queued frames and half allocation. Recreating the effect targets was the
first guess, and it is wrong. On Iris Xe the JavaScript of the step falls
from 90 to 4 ms with an unchanged canvas, which confirms the cause there.

## Change

`frameRatios()` in `render-scale.js`: in motion the canvas keeps its size, the effect chain follows the
adaptive scale, and the last pass stretches the picture. The browser stretched it before. The scale steps, their
thresholds and the pixel limit are the same. [Pictures at scale 0.72](picture.png), 1.2 on the left.

Rejected: setting both sides at once (about half of the stall stays), and rarer steps (the stall stays, slow or
soft periods last longer).

## Result

[steps.py](steps.py) forces the same steps in both builds. [gaps.py](gaps.py) takes the longest gap in the nine frames
from a step on. Its first version looked at one interval only and missed the late gap: an earlier text of this audit
said 33 ms for UHD 620. The dispatcher found it with [after11.py](after11.py).

**Iris Xe**, 7fa6d5d against ece9370, native full screen, AC, classic route, two rounds in reversed order ([stall11.py](stall11.py)):

| Light | Median, control | Median, change | Longest | From 95 ms |
| --- | ---: | ---: | ---: | ---: |
| Golden | 83 ms | 50 ms | 117 to 83 ms | 49 to 0 |
| Dusk | 83 ms | 50 ms | 117 to 83 ms | 51 to 0 |
| Night | 83 ms | 50 ms | 117 to 100 ms | 57 to 2 |
| Noon, not changed | 83 ms | 83 ms | 133 to 117 ms | 36 to 40 |

At the same scale the GPU time differs by −0.4% in the median of 18 pairs, from −10.5 to +7.9%. Noon, where drawing did not change,
spreads from −8 to +19%, so a small cost of the larger last pass stays unknown. Without forced steps, one recording each: 3 steps with
gaps up to 100 ms in the control, 10 steps up to 67 ms in the change.

**UHD 620**, opening view at golden hour ([local.mjs](local.mjs)):

| | Steps | Median | Longest | From 95 ms |
| --- | ---: | ---: | ---: | ---: |
| Busy machine, control | 29 | 100 ms | 183 ms | 20 |
| Busy machine, change | 29 | 50 ms | 100 ms | 1 |
| Quiet machine, control | 14 | 75 ms | 100 ms | 1 |
| Quiet machine, change | 19 | 33 ms | 67 ms | 0 |

## The gap that remains

On Iris Xe it comes at the third frame, with 3 ms of JavaScript and an ordinary GPU time. It grows with the new size: 50 ms
up to 1815 pixels of width, 67 ms at 1960 and 2153. On UHD 620 the parts
differ too little to tell where it comes from.

[variants.py](variants.py) makes a build that takes turns between no change, all targets, the two full targets, bloom with
SMAA, and a chain prepared in advance that allocates nothing. On Iris Xe, two recordings, golden to night
([variants_report.py](variants_report.py)):

| Variant | Events | Median longest gap | From 50 ms | Mean at the third frame |
| --- | ---: | ---: | ---: | ---: |
| Nothing | 98 | 33 ms | 3 | 20 ms |
| All targets | 98 | 50 ms | 72 | 53 ms |
| Two full targets with depth | 103 | 50 ms | 54 | 35 ms |
| Bloom and SMAA | 99 | 34 ms | 44 | 38 ms |
| Prepared chain | 100 | 33 ms | 0 | 22 ms |

**Resizing the targets causes the rest, and both groups add to it.** Reusing existing targets costs nothing visible. That the time goes into
the allocation itself is an inference, not traced. Steps were forced every 1.2 s, so the counts say nothing about a real walk.

Ways to remove it, not built. The memory is calculated from the target formats for 2153 × 1346, not measured:

- **Targets of a constant size, drawn in part.** About 137 MB at every scale, now 41 to 137 MB. Bloom, SMAA and the last
  pass of three.js need changed shaders that stay inside the drawn part.
- **A prepared chain for each scale.** About 410 MB for five scales, and a slower start.

## Not solved

- Noon without effects and the overhead map draw straight to the canvas, so a step there still stalls: 100 ms at noon on UHD 620.
- Opening or closing the overhead map while the scale is lowered now resizes the canvas once. Before, both views shared one size.
- The sharp frame of a still view, and the first frame in motion after it, still resize the canvas when the view exceeds the pixel limit.

## Reading later recordings

`width` and `height` in a profile are now the pixels of the drawn scene. The canvas can be larger.

Raw: [iris.tar.xz](iris.tar.xz), [iris-variants.tar.xz](iris-variants.tar.xz), [uhd620.tar.xz](uhd620.tar.xz).
