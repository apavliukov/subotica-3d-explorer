# Park monuments, 29 December 2026

The test was whether the silhouettes read from the paths at eye height.
The control was 7f891e1 and the candidate was the uncommitted
`visual/park-monuments` work on the same 18 December snapshot. Both used the
same imported scene. No field photographs or third-party images are stored here.

## Visual checks

The reaper now stands on the lawn and holds the scythe by its shaft and side
grip. The hat reaches 1.78 m. The two bronze busts reach 2.25 m on 1.46 m
plinths. The south garden uses the same bust at 90% scale. The jug group
reaches 1.25 m. Its stone ring has a 3.12 m radius and seats 0.48 m high.
These are estimates from frames 20261220_133129 and 20261220_133138.
The dry grille replaces both the animated water and its local sound.
Summer operation is unconfirmed.

In the [scale reference](https://commons.wikimedia.org/wiki/File:Spomenik_Svetog_Trojstva_u_Subotici.jpg)
the column spans roughly 1,060 pixels, about six times the height of the
adults beside it (170–180 pixels). Allowing for perspective and assuming
1.7–1.75 m adults, the model uses 10.5 m to the highest ray and a 3.65 m
outer radius. The [front](https://commons.wikimedia.org/wiki/File:Wiki.Vojvodina_VII_Subotica_4530_08.jpg)
and [rear](https://commons.wikimedia.org/wiki/File:Wiki.Vojvodina_VII_Subotica_4530_02.jpg)
guided proportions. Poses, ornament, bearings and panel lines are schematic.

## Matched frames

Local Chrome 159 on Ubuntu, WebGL 2, Vite development server,
`?time=noon&mute=1`, DPR 1, viewport and drawing buffer 1200 × 900.
Used `site/scripts/photo-studio.mjs` with a temporary camera and renderer
counter hook in a separate copy. Verified the actual eye positions at 1.65 m
against the collision check. Each row reports a single frame from
`renderer.info.render`, including instances. Links open full frames.

| View | Camera X, Z | Aim X, Y, Z | Calls before → after | Triangles before → after |
| --- | --- | --- | ---: | ---: |
| Trinity [before](facade-before.webp) · [after](facade-final.webp) | −74, −54 | −78.24, 4.24, −63.98 | 39 → 39 | 133,714 → 144,137 |
| Approach [before](distant-before.webp) · [after](distant-final.webp) | −75, −42 | −78.24, 4, −63.98 | 44 → 44 | 144,829 → 155,252 |
| Reaper [before](reaper-before.webp) · [after](reaper-final.webp) | −105.5, −23.5 | −102.71, 1, −21.43 | 116 → 116 | 282,163 → 293,626 |
| Architects [before](pair-before.webp) · [after](pair-final.webp) | −78.5, −51 | −83.9, 1.3, −50 | 31 → 30 | 130,715 → 141,090 |
| Jugs [before](jugs-before.webp) · [after](jugs-final.webp) | −102.8, −30.3 | −99.06, 0.45, −33.94 | 99 → 98 | 232,051 → 242,426 |
| South bust [before](south-before.webp) · [after](south-final.webp) | 58.6, 34.4 | 57.49, 1.48, 32.83 | 117 → 116 | 272,662 → 284,077 |

The northwest batch grew from 16,216 to 26,639 triangles. The separate
48-triangle water draw disappeared. The south garden remains one instanced
draw, from 276 to 536 triangles per bust, four instances. Together that is
11,415 more submitted triangles when all three original draws were visible.
The extra vertices add about 1.1 MiB of static position, normal and colour
attributes before accounting for the removed water. No new textures, shaders
or animation. A first draft had 29,002 northwest triangles. Simpler flowers,
smaller facial details and fewer seat sections reduced this cost.

Visual and collision review only. The walk tests cover both ways around
the larger footprints, the four field viewpoints and silence at the grille.
The poster fingerprint is intentionally unchanged until release preparation.
Iris Xe and Samsung timings are both missing. No FPS, idle or v2 budget
verdict. Review the approach and the turn from the reaper towards City Hall
in the combined pre-release check.

## Bíró Károly follow-up

The control here includes the six views' changes above. Same browser, noon
lighting and 1.65 m eye height. All cameras aim at (13.59, 1.1, −68.21).
The [unveiling photographs](https://www.subotica.com/vesti/otkriven-spomenik-karolju-birou-id41214.html)
informed the stride, folded coat and separate domed column. Heights of
2.12 m and 2.89 m respectively are estimates. Walk tests cover both
footprints and the gap between them.

| View | Camera X, Z | Calls before → after | Triangles before → after |
| --- | --- | ---: | ---: |
| East [before](biro-east-old.webp) · [after](biro-east-ready.webp) | 17.05, −68.21 | 82 → 82 | 216,177 → 218,989 |
| Northeast [before](biro-ne-old.webp) · [after](biro-ne-ready.webp) | 16.27, −70.02 | 102 → 102 | 257,727 → 260,539 |
| Street [before](biro-street-old.webp) · [after](biro-street-ready.webp) | 23.7, −64.5 | 73 → 73 | 208,577 → 211,389 |

The original 184 triangles became 1,384 for the figure and plate plus
1,612 for the column. The northwest batch now contains 29,451 triangles.
Add 2,812 triangles to the earlier after counts wherever this batch is
visible. Draw counts remain unchanged. Device timings are still pending.
