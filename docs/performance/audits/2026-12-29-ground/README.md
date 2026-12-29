# South parking and Liberty Square · 29 December 2026

The two driveways should remain visible from the street, with clear pedestrian
and cycle crossings. The parking rows and the yellow circle should be readable
on foot and from above. Compare the working tree on `feature/ground-1-2` with
`7f891e1` using the same December 18 snapshot.

## Paired views

Each sheet shows the control on the left and the change on the right.
The upper pair is at 1.65 m eye height and the lower pair looks straight down.
Local Vite with `?flight=0`, default opening light, headless Chrome with
SwiftShader, 960 × 610 at DPR 1. Names and positions below are in scene metres.

| Location | Overhead centre (east, south) | Height | Eye position → target |
| --- | --- | ---: | --- |
| [City Hall exit](exit.jpg) | −26.6, 62 | 25 | −34.3, 67.8 → −22.7, 59.3 |
| [School entrance](entry.jpg) | −18.4, 73.5 | 25 | −26, 79.2 → −14.5, 70.65 |
| [Turn by the kiosks](turn.jpg) | 51, 7 | 32 | 43.8, 9.6 → 53, 4.8 |
| [South garden junction](junction.jpg) | 31.5, 40 | 27 | 26.8, 46.1 → 35.8, 39.3 |
| [City Hall row](hall.jpg) | 1, 43 | 48 | −9, 48.74 → 19, 28.2 |
| [School row](school.jpg) | 9, 54 | 45 | −10, 68 → 19, 46 |
| [Central rows](middle.jpg) | 38, 21 | 45 | 24.7, 31.8 → 49, 13.8 |
| [Вука Караџића](edge.jpg) | 148, −142 | 19 | 148.5, −149 → 148, −136 |
| [Yellow circle](circle.jpg) | 52, −61 | 46 | 60, −41 → 52, −61 |
| [Jovan Nenad](monument.jpg) | 71, −36 | 35 | 85, −41 → 71, −35 |

## Findings

- Import and movement checks cover both driveways. The walking mask, street
  frontage and building data are byte-equivalent after JSON serialization.
  The 36 bay footprints clear the existing collision objects. The two-minute
  walking and cycling test passes. See [source notes](../../../DATA_SOURCES.md#south-parking-and-liberty-square).
- Scene size grew from 983,090 to 1,216,283 bytes (95,630 to 114,110 with
  local gzip). The interlocking pavement shares the street material. Brick
  and cobbles each add two 256 × 256 RGBA maps, about 1.33 MiB together
  including mipmaps. All new surfaces are static.
- Visual and functional checks only. No local timing or hardware run.
  Iris Xe and Samsung coverage, frame pacing, power and memory measurements
  remain pending. The release budget decision is open. Check the approach
  to the circle and the overhead view for added draw calls and texture cost.
