# Fountains in winter

[Tent at noon](tent-winter-noon.webp) and [at night](tent-winter-night.webp), the same place in
[autumn](tent-autumn-noon.webp). New Fountain in [winter](new-fountain-winter.webp),
[at night](new-fountain-winter-night.webp) and in [autumn](new-fountain-autumn.webp), and
[the swans at night](swans-winter-night.webp). Local Chrome on Intel UHD 620.

The tent is one mesh of flat triangles on the material that benches and lamps share, so it adds
no shader. The light frames (23,600 triangles) and the swans (15,500) are two meshes on one new
material, which reuses the shader code of the lit windows. Building them took about 90 ms in Node
on a busy laptop. Both fountains stay in the scene but are hidden in winter, with their GPU buffers
freed. Winter then draws none of the seven fountain meshes and no longer keeps
the walk drawing for moving water. Autumn draws the same as before.

## Season switch

Muted headless Chrome on Intel UHD 620, Vite, 1280 × 800, golden hour, fixed people and mixed
clouds. Start in winter, press G four times. Largest gap between animation frames in the
1.5 seconds after each press, in ms. Builds ran in turn on a busy laptop, so compare the rows
and not the absolute values.

| Build | Run | 1st | 2nd | 3rd | 4th |
| --- | --- | ---: | ---: | ---: | ---: |
| c6da6ed | 1 | 517 | 167 | 167 | 50 |
| Winter fountains | 1 | 233 | 150 | 67 | 33 |
| c6da6ed | 2 | 417 | 183 | 83 | 50 |
| Winter fountains | 2 | 367 | 67 | 100 | 50 |

After the light frames and the swans were added, one more pair ran the same way: c6da6ed 233, 50,
100 and 50 ms, this build 250, 50, 67 and 50 ms.

A first version compiled the water shaders at the switch and stalled for 817 ms, against 183 ms
for c6da6ed measured just before it. The warm-up frame now prepares the shaders of a waiting
season without drawing it.

Iris Xe and Samsung are unmeasured. On both, check the first switch in each light, and on
Iris Xe the view across the tent from the start. At the New Fountain, check on both whether the
thin wires and diodes shimmer while walking.
