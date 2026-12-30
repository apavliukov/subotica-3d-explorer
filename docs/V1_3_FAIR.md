# Winter fair specification

Task 8 of the [release 1.3 plan](V1_3_PLAN.md#8-winter-fair). The owner moved it to release 1.4 on
30 December 2026.

## Problem

In winter the centre of Subotica holds a fair: rows of wooden stalls, garlands, tables and people from
Трг републике to Liberty Square. The winter walk shows empty paving there. The owner photographed the
fair on 29 December 2026 and wants it in the walk.

## Solution

A winter fair that is part of the winter season, not a dated event. It is built in two steps with a
measurement between them, because it is the most expensive addition planned with release 1.3.

## Contents

All counts are estimates from photos. D-numbers are frames of the
[photo review](V1_3_PHOTOS.md).

| Stretch | Stalls | Step |
| --- | ---: | --- |
| Трг републике, two rows facing an aisle | 24–28 | First ten, then the rest |
| Holy Trinity: grills, beer and plastic tables, parasols | 6 | 2 |
| Yellow house to the kiosks | 6–8 | 2 |
| East front of City Hall | 6 | 2 |
| North corner of City Hall | 2 | 2 |

- **Four stall bodies:** log hut with a pink or grey roof, plank hut, wooden frame with a white
  pyramid tent, red grill or food trailer.
- **Goods:** honey, cheese, toys, sweet rolls and poppy pastries, mulled wine, sausages, textiles, ceramics,
  wreaths, knitwear. One nativity stall.
- **Chimney cake stall (D13):** brown plank hut with a low green gable roof and a deep porch. Counter of
  vertical boards with cut-out hearts and a scalloped edge, fir garland with red bows on the gable, oval sign,
  two price boards. On the counter: finished cakes in paper and trays of coatings, such as cinnamon,
  sugar and poppy seed. A small grill turns the dough on spits. A work table at the back. Keep it this simple.
- **Between the stalls:** parasols, tables in black covers, barrel tables with checked cloths, gas
  heaters, crates. Garlands on the stalls and between tree crowns.
- **People:** sellers and standing visitors from the existing figure kit.
- Stalls have a modelled back, because visitors walk behind them.
- No brand names. Signs name the goods or use our own lettering.

## Behaviour

- Appears with winter and goes with any other season, through `environment/season.js`, also during a walk.
  Leaving winter frees its memory.
- Nobody ends up inside a stall when the season changes: a visitor standing there is moved to the nearest
  free paving.
- Morning, day and evening: stalls are open. At night sellers, visitors and moving parts are away, as
  `environment/square-events.js` requires, while bulbs and garlands glow. No real lights: use the
  existing night light map and `nightLight` attributes.
- Every stall blocks walking. The aisle, crossings, doors and passers-by paths stay open.
- Existing scenes stay reachable: the cat bench and paths along the east front, the visitor at (0, −77), the
  balloon at (−53, −72) and the Hausbrandt terrace. Move stalls first; move a scene only with the owner's word.
- Settled snow lies on roofs, tents and parasols, and not under them.
- `/map` follows [its rules](MAP_PAGE.md), if the fair gets a place, find or sound of its own.

## Two steps

1. About ten stalls on Трг републике with all four bodies, the chimney cake stall, garlands and people. Show the
   owner day and night pictures. Measure on the local Intel GPU with snow on: winter with and without the
   fair, same viewpoints, alternating runs, plus the pause on a season change. Report GPU and frame time,
   draw calls, triangles, memory and download size, and an estimate for the full fair.
2. The other stretches, only after the owner accepts the look and the cost.

If the full fair costs too much, keep Трг републике and the Holy Trinity and drop the rest.

## Implementation notes

- New files `site/src/environment/winter-fair*.js` and one call in `world.js`.
- Merge or instance per material. One stall must not mean its own draw calls.
- Load it with a dynamic `import()` if the entry would exceed the start-up limit of [issue 25](https://github.com/apavliukov/subotica-3d-explorer/issues/25).
- Starts after snow, the winter fountains (they add seasonal collisions) and the two tree rows.

## Acceptance

- Step 1 has the measurements and the owner's word before step 2 starts.
- Tests cover collisions in winter only, a free aisle and passer-by paths, a season change in both directions with
  release of geometry, a visitor standing inside a future stall, and night without people.
- Before and after pictures by day and at night from the viewpoints of D08, D13, D16, D32 and D78.
- [P6_PLAN.md](P6_PLAN.md) and [ARCHITECTURE.md](ARCHITECTURE.md) describe the result.

## Device risk

Iris Xe: high, drawing cost and the pause on a season change. Samsung: memory, download and heat.
Both are checked in the single release 1.3 run.

## Out of scope

Trading, dialogue, smoke simulation, real lights, dated events, brand names.
