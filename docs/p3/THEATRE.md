# National Theatre — P3.1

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

Edges follow [the facade definitions](../../site/src/landmark-facades.js)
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

Keep the shared level count open. Do not apply either figure to the entire
building or scale the portico from the new wing. Next, match a dimensioned
section or roof plan to the two street fronts and verify the ground datum.
Until then retain the fallback and keep the skyline discrepancy open.
Any split must preserve the parent footprint and collision boundary. Check
the union and overlaps before rounding, then align the cladding and glazing
with the supported roof steps and repeat both views.
