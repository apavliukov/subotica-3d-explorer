# Night square, 28 December 2026

Candidate: 934f001 plus the uncommitted night work. It adds a tone curve that
keeps hue, City Hall floodlights, a night preset and light pools under the
12 square lamps. Sources are in [City Hall model](../../../CITY_HALL_MODEL.md#evening-lighting).

## Visual evidence

Chrome under Xvfb on UHD 620, Vite, 1200 × 675, `?lens=1`.
[Night opening](night-open.jpg), [night tower](night-tower.jpg),
[dusk opening](dusk-open.jpg) and [dusk tower](dusk-tower.jpg).
Night without effects, a 390 × 844 viewport, golden hour, and switching the
time in one session with sky shading on were also checked. No shader or
page errors appeared.

## Cost

One 17 s sample of the opening flight per row, UHD 620 under Xvfb,
production builds, 1280 × 720. [Raw lines](flight.jsonl).

| Build | Query | GPU mean / p95 | FPS | Draws |
| --- | --- | ---: | ---: | ---: |
| 934f001 | `noon` | 15.97 / 24.52 ms | 53.6 | 117 |
| Candidate | `noon` | 14.04 / 20.17 ms | 52.3 | 117 |
| 934f001 | `dusk` | 12.55 / 15.95 ms | 53.8 | 137 |
| Candidate | `dusk` | 12.6 / 16.32 ms | 53.8 | 136 |
| Candidate | `night` | 11.11 / 17.11 ms | 50.9 | 121 |
| Candidate | `night&lens=1` | 11.11 / 14.67 ms | 57.3 | 136 |

One run per row cannot establish a gain or a small loss. Noon keeps the
plain shaders. In the evening every lit material reads one 512 × 512
two-channel map (0.5 MB), and light sources carry four bytes per vertex.
No light objects or draw calls were added.

## More street lamps

The first review led to 72 more lamps in three instanced meshes, dark ground
floors in the surrounding buildings, and more registered glass colors.
See [lamp evidence](../../../WALK.md) for the survey frames.
[Opening](lamps-open.jpg), [tower](lamps-tower.jpg), [Korzo](lamps-korzo.jpg),
[Strossmayerova](lamps-stros.jpg) and [Liberty Square](lamps-lib.jpg).
The first two frames precede a small increase of the light on the ground.
Same method and limits as above. [Raw lines](lamps-flight.jsonl).

| Build | Query | Megapixels | GPU mean / p95 | FPS | Draws |
| --- | --- | ---: | ---: | ---: | ---: |
| 934f001 | `noon` | 0.392 | 12.87 / 21.75 ms | 44.5 | 113 |
| Candidate + lamps | `noon` | 0.781 | 16.55 / 18.7 ms | 54.5 | 122 |
| Candidate + lamps | `night&lens=1` | 0.781 | 13.67 / 15.29 ms | 55.7 | 139 |
| Candidate + lamps | `noon` | 0.781 | 13.2 / 15.66 ms | 55 | 121 |
| 934f001 | `noon` | 0.781 | 15.78 / 22.6 ms | 50.9 | 117 |
| Candidate + lamps | `night&lens=1` | 0.781 | 16.83 / 18.61 ms | 54.5 | 140 |

The first control row ran at half the pixels under outside load. Do not compare it.
The lamps are also drawn by day, so noon now carries their geometry.

## Not covered

Iris Xe and Samsung checks are outstanding, and so are walking sections,
first use, heat and idle under the [v2 budget](../../README.md#acceptance-budget-v2).
The loading posters are out of date until the interface stream regenerates them.
