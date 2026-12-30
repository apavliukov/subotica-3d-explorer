# Stall when the adaptive resolution changes, 30 December 2026

Question: why does the walk stop for about 0.1 s on Iris Xe, and how to avoid it without a softer picture?

**Resizing the canvas blocks the page.** The adaptive resolution now resizes only the effect chain and leaves the
canvas alone. On UHD 620 the gap after a step falls from 100 to 33 ms. **Iris Xe is pending.**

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
first guess, and it is wrong. The split was not measured on Iris Xe.

## Change

`frameRatios()` in `render-scale.js`: in motion the canvas keeps its size, the effect chain follows the
adaptive scale, and the last pass stretches the picture. The browser stretched it before. The scale steps, their
thresholds and the pixel limit are the same. [Pictures at scale 0.72](picture.png), 1.2 on the left.

Rejected: setting both sides at once (about half of the stall stays), and rarer steps (the stall stays, slow or
soft periods last longer).

## Result on UHD 620

[steps.py](steps.py) forces the same steps in both builds, [local.mjs](local.mjs) stands in the opening view,
[gaps.py](gaps.py) reads the result. Golden hour, two rounds in reversed order, control ece9370:

| | Steps | Median gap after a step | Longest | Over 95 ms |
| --- | ---: | ---: | ---: | ---: |
| Control | 16, 13 | 100, 100 ms | 183 ms | 11, 9 |
| Change | 16, 13 | 33, 33 ms | 83 ms | 0, 0 |

The last pass now covers the whole canvas. In a separate run at 1920 × 1080 and scale 0.72 the GPU median grew from
22.2 to 22.8 ms, with blocks of 16 to 28 ms: too noisy to call. Other programs were running, load 8 to 16.

## Not solved

- Noon without effects and the overhead map draw straight to the canvas, so a step there still stalls: 100 ms at noon on UHD 620.
- Opening or closing the overhead map while the scale is lowered now resizes the canvas once. Before, both views shared one size.
- The sharp frame of a still view, and the first frame in motion after it, still resize the canvas when the view exceeds the pixel limit.

## Reading later recordings

`width` and `height` in a profile are now the pixels of the drawn scene. The canvas can be larger.

Raw: [uhd620.tar.xz](uhd620.tar.xz).
