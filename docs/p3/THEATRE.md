# National Theatre — P3.1

See the [current entrance](#right-wing-and-portico) and [three-footprint
plan](../p5/REAR.md#theatre-photo-check). The P3.1 studies below document
the earlier two-footprint model.

## P3.1a — Baseline

At Корзо 2, [survey ref 16](../survey/buildings.csv) matches one selected
polygon, `way/77810121` v15. The December 18 snapshot and the register
supply no levels or height. The P2.8 scene uses the estimated 9 m fallback
across the whole footprint. Frame 046 shows the pale extension rising
well above the historic cornice. The shared roof misses this step.

These captures use the P2.8 world at `8178fa8` and the P1.3 comparison
cameras. Render at 1280 × 720, vertical FOV 56°, near/far 0.15/620 m,
with no HUD. Coordinates are east, up, south in meters. Both camera
positions passed the collision check. The photos use different viewpoints.

| View | Camera | Look at | Check |
|---|---|---|---|
| [New Fountain](theatre-square.png) | 83.19, 1.65, −2.22 | 107, 4.6, −47 | Glass and cladding meet at nearly the same screen height. |
| [Portico](theatre-portico.png) | 103, 1.65, −74 | 106, 4.2, −58 | A solid wall fills the space above and behind the pediment. |

### Facade checks

Edges follow [the facade definitions](../../site/src/buildings/landmark-facades.js)
in east/south meters. The frame numbers refer to the December 19 field
review. All dimensions below describe the model.

| Element and edge | Comparison | Missing evidence |
|---|---|---|
| Historic side (101.17, −60.26) to (97.17, −42.20) | 048 shows two window tiers and a projecting cornice below the extension. The model places the upper trim at 8.15–8.47 m. | Ground-to-cornice measurement and roof profile behind it. |
| Portico (113.13, −57.62) to (101.17, −60.26) | 048 and 049 show a deep shadow behind the columns. The relief projects only 0.22 m at the bases. | A frontal view and a side measurement from column line to doors. |
| Glazed return (97.17, −42.20) to (106.86, −40.07) | 046 shows a dark oblique face above the low frontage. The model puts glass between 4.14 and 8.86 m. | A corner view to locate the glazing relative to the old wall and upper block. |
| Pale extension (106.21, −37.16) to (120.51, −23.59) | 046 shows panel courses continuing far above the neighboring cornice. The model ends the cladding at 8.91 m. | An elevation and roof plan to locate the upper wall and setback. |

## P3.1b — Height evidence

[Subotica official gazette no. 30, 17 October 2013, p. 7](https://subotica.ls.gov.rs/web/wp-content/uploads/2025/08/Sluzbeni-list-broj-30.pdf#page=7)
records revised heights for the new construction based on work already
built at that date. It gives **22.43 m toward Trg Slobode** and **18.3 m
toward Korzo**, replacing the earlier 28.83 m design. These are historical
construction references. The passage does not establish today's finished
roof edges, the vertical datum relative to the walk, or the dividing line
inside the mapped polygon.

The [envelope schedule on page 8](https://subotica.ls.gov.rs/web/wp-content/uploads/2025/08/Sluzbeni-list-broj-30.pdf#page=8)
also assigns **22.43 m to the central section**. Use one high zone for
the centre and square frontage. The documented step down to Korzo is
**4.13 m** assuming a common project datum. The walk uses a flat ground
plane at y = 0. Equating that plane with project zero is a modelling
assumption. No tolerance for the finished heights is available.

### Roof zones and orientation

![North-up theatre footprint with two proposed roof breaks](theatre-volumes.svg)

The [elevated view published by B92](https://www.b92.net/data/images/2024-04-05/14311_shutterstock-1989820907_orig.jpg)
shows a continuous upper roof behind a long glazed wall, a lower flat
wing along Korzo and a pitched roof over the entrance. The pale end wall
faces the square as in frame 046. The [university catalogue, PDF p. 81](https://kabinet505.ftn.uns.ac.rs/wp-content/uploads/PDF/newness.pdf#page=81)
shows the auditorium in isolation and cannot locate the roof breaks.

**Facade correction.** The [historical study, PDF p. 70](https://scen.uns.ac.rs/h-content/uploads/2024/06/Javni-objekti-i-javni-prostori-Subotice-kao-ambijentalne-pozornice-KPGT-a-Specijalisticki-rad_Renata-Balzam-scen.pdf#page=70)
places the entrance facing the junction. In the snapshot Korzo approaches
that junction from the east along H–G. A–B faces west towards the junction,
while I–A faces north towards Korzo. Test the portico on A–B, currently
occupied by the side windows. Its exact span and recess remain open.
Check the side bays around B–C against frame 048 before moving them.
The upper glazing belongs along the internal roof step, so extending the
existing B–C glass straight up would obscure the historic frontage.

### Candidate geometry

A through I follow the original node order of way 77810121 v15, starting
at node 914835724. Join D (893434946) to G (6306169433) to approximate
the glazed wall between the square and Korzo. Extend A–I to meet D–G at
J, approximately (123.79, −55.28) m east/south. This extends a mapped
direction without adding a surveyed node. Both dashed lines are inferred.

| Zone | Ring | Plan area | Height decision |
|---|---|---:|---|
| Historic frontage | A B C D J I | 325.62 m² | Keep 9 m as the temporary base extrusion. Eaves, ridge and pediment heights remain unknown. |
| Korzo | I J G H | 103.35 m² | 18.30 m project reference for the lower flat roof |
| Centre and square | D E F G J | 652.71 m² | 22.43 m project reference for the upper flat roof |

J lies 36.54% of the way from G to D. Moving it to the midpoint shifts it
5.35 m and increases the Korzo zone to 128.20 m². This sensitivity check
illustrates the uncertainty of the smaller roof. The photograph supports
the arrangement but cannot establish J to survey precision.

**Geometry check.** Project the [retained nodes](../survey/README.md)
to EPSG:32634 before rounding. All references resolved and both the theatre
and adjoining way 673392489 v4 closed as valid rings. The three valid zones
cover 1,081.68 m². The union's symmetric difference from the parent and
maximum pairwise overlap were both 0 m² (acceptance tolerance 0.000001 m²).
E–F shares 26.62 m with the neighbour and overlaps it by 0 m². Keep the
parent for collisions and selection. Recompute J from the actual vertices
when rendering to avoid a crack along D–G.

### Handoff to P3.1c

Use the two municipal references in a visual prototype with the assumed
ground datum documented. Keep the survey count open and preserve the
original tags. Check the two baseline views plus a west-facing-facade
view from the junction and a raised view showing both roof breaks.
Before treating the model as measured, obtain a section tying project
zero to paving, an overhead plan locating J and a scaled entrance view
showing the column bases, cornice and ridge. Exclude rooftop equipment
from the reference heights until its dimensions are known.

## P3.1c — Walk comparison

The [theatre renderer](../../site/src/buildings/theatre.js) replaces the generic
extrusion and old relief with one mesh for the pinned fallback only.
The upper and lower roofs use 22.43 and 18.30 m above walk ground.
The historic block keeps 9 m eaves. Its 10.85 m ridge, 12.2 m portico span
and 2.65 m recess are visual estimates. The six columns sit inside A–B.
The original parent still blocks entry, including the recessed porch.

| P2.8 | P3.1c |
|---|---|
| ![New Fountain before](theatre-square.png) | ![New Fountain after](theatre/theatre-square.png) |
| ![Korzo before](theatre-portico.png) | ![Korzo after](theatre/theatre-portico.png) |

The same P3.1a camera settings apply throughout. The second camera now
sees the portico in profile. The junction view faces the entrance directly.

![Theatre from the junction](theatre/oblique.png)

### Photo review

| View | Camera → target | Finding |
|---|---|---|
| [Fountain edge](theatre/fountain.png) | (94, 1.65, −16) → (112, 10, −37) | Frame 046 shows the pale upper wall rising above the historic windows and a dark lower opening to the right. Both read in the walk. The lower wall still lacks the photograph's panel detail and the joint between wings is simplified. |
| [Oblique](theatre/oblique.png) | (66, 1.65, −30) → (107, 9, −47) | Frames 048–049 show the portico at the end of the two-tier frontage. The recess now separates the columns from the doors. The upper windows and cornice remain simplified. |
| [Junction](theatre/junction.png) | (70, 1.65, −55) → (106, 7, −51) | All six columns and the pediment are visible. The aerial reference shows a deeper side setback and more ornament around the capitals. The entrance inscription is omitted. |
| [Raised](theatre/raised.png) | (58, 40, −35) → (116, 8, −45) | As in the B92 view, the pitched roof ends at the upper glazing and the lower Korzo roof meets the same wall. The side roof is flat and the glazing opaque. |
| [Overhead](theatre/overhead.png) | (118, 65, −45) → (118, 0, −45.01) | The high roof follows the shared edge with ref 29. The diagonal step and the wing junction remain inferred. Perspective shifts the apparent edges of the higher roofs. |

### Verification

Chrome with SwiftShader rendered all seven views without page errors.
The New Fountain view changed from 27,082 to 28,290 submitted triangles
at 18 calls. Korzo changed from 36,625 to 37,833 at 23 calls. These counts
do not measure hardware frame times. Repeat the hardware route in P3.3c.

From `site/`, run `node --test --test-isolation=none` with the imported
scene present, then `pnpm build`. The [tests](../../site/test/buildings/theatre.test.js)
check the split, roof areas and heights, column contacts, camera access
and fallback on changed input. The built scene JSON matches the import.

## Right wing and portico

The December 20 follow-up image `theatre.png` shows one bay to the
right of the last column. Frames 100–102 show the open side of the
porch, a short wall behind the doors, then the front bay parallel to
the columns. The long side turns toward the modern cladding. Frames
048 and 104 help locate the doors. Frame 101 shows a blind upper
surround nearest the corner. Trees partially obscure the other bays.

| Front | Oblique | Corner | Fountain |
|---|---|---|---|
| [View](theatre-wing-0.jpg) | [View](theatre-wing-1.jpg) | [View](theatre-wing-2.jpg) | [View](theatre-wing-3.jpg) |
| (77, −59) | (83, −28) | (94, −37) | (89, −19) |
| (104, 5, −51) | (107, 5, −43) | (103, 4, −46) | (110, 7, −42) |

The cameras use eye height 1.65 m. The column line stays inside A–B.
The 14.9 m portico projects in front of the doors by 3.2 m. The short
front bay begins 4.65 m behind the column frontage and spans about 3.4 m.

Frame 102 (`20261220_131434.jpg`) shows a straight run from that corner
through the material change. Extending D–E back to the short front bay
fills the roughly 7.86 m² triangular notch by C. The five bays run about
13.6 m to the estimated colour break 38% along D–E. The white cladding
continues on the same line. The high glass wall follows the line toward G from that break
as far as the ridge, then turns toward the rear of the Korzo wing. The low hip rises from 8.1 m to 9 m. Dimensions are visual estimates.

The walk opens the paving behind the columns and blocks the filled
triangle, doors and column bases. The imported survey outline remains
unchanged. Ref 50 now closes the gap on Korzo and supplies the lower
modern roof. The historic frontage along G–H stays at 9 m.
