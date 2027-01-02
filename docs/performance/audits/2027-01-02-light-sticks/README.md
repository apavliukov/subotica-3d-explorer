# Falling lights over the north walk

On a8dc434 with the [N13 reconstruction](../../../v1.4/NIGHT.md#falling-lights-at-city-hall).
[Before](before.jpg) and [after](after.jpg) from the Bíró end. The pale tubes
stay still by day. At dusk and night separate blue-white heads descend through
the crowns. Checked up close and along the row. Bloom stays around each head.
The far view loses the tails first. A minimum screen width and a fade from
32 to 70 m limit shimmer. Reduced motion leaves a steady glow.

## Main front at night

Muted Chrome under Xvfb, ANGLE on Mesa Intel UHD 620, 1280 × 720 drawing
buffer, DPR 1, winter, bloom on. Fixed eye (-25, 1.7, -28) towards (15, 1.7, -59).
Same production scene, toggling the batch, advancing its phase each frame.
One draw per animation callback, discard eight, median of 56 available
WebGL timer queries per pass. Reverse order each pair. Desktop load varied.
An earlier software run and a mis-sized canvas were discarded before timing
the final shader.

| First | Off GPU ms | On GPU ms | Off interval ms | On interval ms |
| --- | ---: | ---: | ---: | ---: |
| Off | 13.17 | 14.16 | 50.0 | 50.0 |
| On | 14.45 | 13.16 | 66.6 | 50.0 |
| Off | 12.58 | 13.19 | 49.9 | 50.0 |
| On | 17.28 | 15.46 | 83.4 | 83.3 |
| Off | 16.94 | 15.24 | 83.3 | 83.3 |
| On | 14.75 | 15.15 | 50.0 | 50.0 |

Median pass times 14.60 ms off and 14.66 ms on. Three pairs in each direction.
The spread hides a 0.2 ms change. No FPS conclusion. A separate timer around
the mesh alone gave 0.011 ms median and 0.022 ms p95 over 79 available samples
after five warm frames, one call and 48 triangles throughout. This excludes
downstream bloom and CPU work. No additional lights, textures or frame requests.
The shared clock advances during active viewing, including standing still.
Pause and hidden tabs do not get a new animation source. The living square
loads dynamically. Entry gzip level 9 is 274,399 B of 275,000 B.

## First switches

The first implementation let the screen and bloom target compile separate
programs. The final shader selects the output transform by uniform. It linked
once during warm-up, including on a direct autumn start. No further links for
this shader on any switch. Switching seasons linked zero programs overall.

Largest gap in the first 15 animation callbacks, one fresh page per column.
The control removes the mesh after warm-up.

| Change | Without ms | With ms |
| --- | ---: | ---: |
| Noon to night | 3663 | 2877 |
| Winter to autumn | 52 | 84 |
| Return to winter | 55 | 63 |

The first night still loads effects and links 67 other programs in both runs.
The long pause remains a risk. A single pair cannot attribute the differences.
Starting in autumn at night, the first winter took 60 ms.
Keep for release testing. Iris Xe and Samsung are unmeasured. Check both for
pacing, heat and the first light change.
