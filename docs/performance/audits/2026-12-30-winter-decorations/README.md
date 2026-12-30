# Theatre fir and north lawn

The theatre at noon [without](before.webp) and [with](tree.webp) the decorations,
[at night](tree-night.webp) and [after switching to autumn](autumn.webp).
The north lawn [at noon](lawn.webp), [at night](lawn-night.webp) and
[Santa from the path](santa.webp). The figures leave room for the deer.

The fir and its fence add 12,120 triangles, their lights and ornaments 17,062.
The lawn adds 436 for the solid parts and 5,236 for Santa and the illuminated
sleigh. Each site uses two meshes on the existing detail and glow materials.
Snow collects on the branches, rails and parcels. No new light, shader,
texture or frame callback. Autumn releases the GPU buffers and removes
the fence collision. The lawn remains closed year round.

The optional module loads in parallel with initialisation and joins the scene
before lighting and snow preparation. The static entry measured 273,508 bytes
gzip against a 275,000 byte limit. Iris Xe and Samsung remain unmeasured.

## Season changes

Muted Chrome on Intel UHD 620, Vite, 1280 × 820, noon, fixed people, facing
the theatre. Press G four times starting in winter. The control replaced the
decoration module with an empty function. Largest frame gap in milliseconds
after each press, including the transition.

| Scene | Autumn | Winter | Autumn | Winter |
| --- | ---: | ---: | ---: | ---: |
| Decorations | 533 | 117 | 133 | 100 |
| Control | 267 | 567 | 2317 | 517 |

The machine was heavily loaded during the control, including a concurrent
test build. These gaps cannot establish the cost of the decorations.

A repeat after the build, sampling the first 1.5 seconds after each press,
gave 700, 283, 117, 83 ms with decorations and 1850, 250, 367, 250 ms
without. The first change still stalled in both cases. Check the transition
on Iris Xe at release time.
