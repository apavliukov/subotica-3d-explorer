# Winter fair specification

The main part of the [release 1.4 plan](V1_4_PLAN.md), which has the order, owners and budget. It was task 8 of the
[release 1.3 plan](V1_3_PLAN.md#8-winter-fair).

![Map of the fair with 46 numbered places](v1.4/fair-map.png)

## Problem

In winter the centre of Subotica holds a fair: rows of wooden stalls, garlands, tables and people from
Трг републике to Liberty Square. The winter walk shows empty paving there. The owner photographed the
fair on 29 December 2026 and wants it in the walk.

## Solution

A winter fair that is part of the winter season, not a dated event. It is built in two steps with a
measurement between them, because it is the most expensive addition planned with release 1.3.

## Contents

The owner approved the [map](v1.4/fair-map.html) on 30 December 2026. Counts are estimates from photos. D-numbers are frames of the
[photo review](V1_3_PHOTOS.md). Drawings: [stall bodies](v1.4/STALLS.md), [goods, furniture, lights and people](v1.4/GOODS.md).

The earlier stall and goods research was written before the map and numbers the stalls in its own way (H1, L3). Where it differs, this
specification and the map decide.

| Stretch | Places on the map | Step |
| --- | --- | --- |
| Main row on Трг републике, house side | 1–17 | 1, 9, 13, 14 and 16 first, then the rest |
| Main row, lawn side | 18–30 | 20, 22, 23, 25 and 29 first, then the rest |
| Holy Trinity: grills, tables, parasols | 31–37 | 2 |
| By the kiosks | 38–40 | 2 |
| City Hall, arcade and east front | 41–46 | 2 |

- **Across the street.** The [working section](v1.4/WIDTH.md#agreed-working-section) is 19.2 m from house wall to lawn rail.
  House stalls stand beyond the trees, 5.1–7.5 m from the wall. Lawn stalls fit between trunks, 15.0–17.4 m from the wall.
  This leaves 7.5 m between typical bodies and 1.8 m behind the lawn row. The current 19 m scene leaves 8.1 m and 1 m respectively.
- The stand with hot cherry wine and chocolate (9) is in the middle of the house side, with its advertising board (D22, D81) in our own lettering.
- Grills at the Holy Trinity are trailers and tents with tables, not huts, except the timber hut (37) and the doughnuts (34).
- **Four stall bodies:** log hut with a pink or grey roof, plank hut, wooden frame with a white
  pyramid tent, red grill or food trailer.
- **Goods:** honey, cheese, toys, sweet rolls and poppy pastries, mulled wine, sausages, textiles, ceramics,
  wreaths, knitwear. One nativity stall.
- **Chimney cake stall (D13):** brown plank hut with a low green gable roof and a deep porch. Counter of
  vertical boards with cut-out hearts and a scalloped edge, fir garland with red bows on the gable, oval sign,
  two price boards. On the counter: finished cakes in paper and trays of coatings, such as cinnamon,
  sugar and poppy seed. A small grill turns the dough on spits. A work table at the back. Keep it this simple.
- **Between the stalls:** parasols, tables in black covers, barrel tables with checked cloths, gas
  heaters, crates. Warm scalloped strings cross the aisle between tree crowns. Mix warm trim with
  cool counter lights and leave some fir dark. See the [night survey](v1.4/NIGHT.md).
- The hut with firs (46), closed in the day survey, has an open hatch with bottles and urns in N11.
- **People:** sellers and standing visitors from the existing figure kit.
- Stalls have a modelled back, because visitors walk behind them.
- No brand names. Signs name the goods or use our own lettering. The sign over the chimney cakes says "Kürtőskalács".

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
- The snow cover is baked once at the start. Stalls that load later take part in it, or their roofs stay bare and snow lies under them.
- Settled snow lies on roofs, tents and parasols, and not under them.
- `/map` follows [its rules](MAP_PAGE.md), if the fair gets a place, find or sound of its own.

## Two steps

1. The ten outlined stalls on Трг републике with all four bodies, the chimney cake stall, garlands and people. Show the
   owner day and night pictures. Measure on the local Intel GPU with snow on: winter with and without the
   fair, same viewpoints, alternating runs, plus the pause on a season change. Report GPU and frame time,
   draw calls, triangles, memory and download size, and an estimate for the full fair.
2. The other stretches, only after the owner accepts the look and the cost.

The [plan](V1_4_PLAN.md#budget) has the budget, the threshold of the early run and what is cut first.

## Implementation notes

- New files `site/src/environment/winter-fair*.js` and one call in `world.js`.
- Merge or instance per material. One stall must not mean its own draw calls.
- Load it with a dynamic `import()`. The entry is close to the start-up limit of [issue 25](https://github.com/apavliukov/subotica-3d-explorer/issues/25).
- Starts after the width of the street is corrected.
- Spread the work of a season change over several frames: the first change in 1.3 took 83–133 ms on Iris Xe.

## Acceptance

- Step 1 has the measurements and the owner's word before step 2 starts.
- Tests cover collisions in winter only, a free aisle and passer-by paths, a season change in both directions with
  release of geometry, a visitor standing inside a future stall, and night without people.
- Before and after pictures by day and at night from the viewpoints of D08, D13, D16, D32 and D78.
- [P6_PLAN.md](P6_PLAN.md) and [ARCHITECTURE.md](ARCHITECTURE.md) describe the result.

## Device risk

Iris Xe: high, drawing cost and the pause on a season change. Samsung: memory, download and heat.
The Iris Xe is checked in an early run after step 1 and both in the release 1.4 run.

## Out of scope

Trading, dialogue, smoke simulation, real lights, dated events, brand names.
