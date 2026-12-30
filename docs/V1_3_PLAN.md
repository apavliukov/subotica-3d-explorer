# Release 1.3 plan

Approved by the owner on 30 December 2026. It joins the shared plan of the release
with the review of 82 photos taken on 29 December. The [task list](#order-and-owners) gives the order.

The findings by place are in the [photo review](V1_3_PHOTOS.md). Photos are numbered D01–D82 and stay
outside Git. The index `build/v1.3/PHOTO_INDEX.md` on the owner's machine maps numbers to files.
Coordinates are local east/south metres. Sizes and counts are estimates from photos.

The contents are approved. The release thread and the owner may still cut the remaining tasks differently.

## Working rules

- Follow [RELEASING.md](RELEASING.md). Branches are `1.3.0/<task>`, cut from `release/1.3`.
- After taking `release/1.3` in, run `make import`: `scene.json` is not in Git.
- Do not run `make posters` or change the social preview, `fingerprint.json` or the changelog date.
- Local browser runs are muted and use the Intel GPU. The device run happens once, before release.
- Publish no photo, face, number plate or time of shooting. No brand names in the scene.
- Seasonal parts subscribe to `environment/season.js` and return their clean-up.
- Everything new that can carry snow is checked with snow on.
- `world.js` is shared: each task adds one call there. The later branch resolves the conflict.
- The entry stays under the start-up limit of [issue 25](https://github.com/apavliukov/subotica-3d-explorer/issues/25).
  Load a larger seasonal part with a dynamic `import()`.

## Decisions by the owner

- The fair and the New Year decorations always come with winter. They are not dated events.
- The fair is built in two steps, with a measurement between them. On 30 December the owner moved all of it to 1.4,
  and with it the optional tasks 9 and 10.
- Some lamps carry a snowflake or stars, not all of them. Decorations glow at night.
- There are no night photos. Most decorations use diodes. Make a version, and the owner judges it.
- In winter the Blue Fountain stands under its white tent. This replaces the earlier choice to
  show it open all year.
- Work that does not fit moves to 1.4.

## Already in progress or merged

| Task | Branch | State on 30 December |
| --- | --- | --- |
| Season and light switch | `1.3.0/season-switch` | Merged, PR #22 |
| Snowy winter | `1.3.0/snow` | Merged, PR #21 |
| Stars and the crescent | `1.3.0/stars` | Merged, PR #24 |
| Bíró Károly lawn | `1.3.0/biro-lawn` | Merged, PR #23 |
| Leftovers of the 1.2 review | `1.3.0/review-leftovers` | Merged, PR #18 |
| First sky and foot shadows | `1.3.0/small-bugs` | Merged, PR #19 |
| Sri Chinmoy memorial | `1.3.0/chinmoy-statue` | Merged, PR #20. Schematic until the owner has photos |
| Cycle strip at the circle, two service ways | `1.3.0/cycle-strip` | Merged, PR #27 |
| Lazy loading of heavy models | `1.3.0/lazy-models` | Merged, PR #26. Spec in issue 25 |
| New tasks 1–7 below | See each task | In progress |

## New tasks

### 1. Theatre

Branch `1.3.0/theatre`. File `buildings/theatre.js`. Frames D40–D43, D50.

- Three-line sign: НАРОДНО ПОЗОРИШТЕ / NÉPSZÍNHÁZ / NARODNO KAZALIŠTE.
- The portico is too low. The model ridge is at 10.85 m, photos suggest 13–16 m. Fit it to the photos and
  record the origin of the height, as in [ADR 0003](adr/0003-record-the-origin-of-heights.md).
- Corinthian capitals, ochre upper walls of the wings, light wooden doors and frames.

Done when the sign reads from the square, the portico proportions match D40–D43, and the glass block still
meets the portico without gaps.

### 2. City Hall cupola

Branch `1.3.0/cupola`. File `buildings/city-hall-roof.js`. Frame D46.

The cupola on the east side is light green with scalloped tiers, arched windows in the drum and an
openwork sun cross. Now it is a plain dark cone. Done when it matches D46 from the square and in the overhead map.

### 3. Paving

Branch `1.3.0/paving`. Files `scripts/osm_surfaces.py`, `kit/materials.js`.
Frames D01, D09, D13, D16, D34, D47–D63, D78.

- Small grey-brown pavers instead of pale slabs before the main front and on Трг републике.
- Yellow brick bands with cross strips every few metres there, and the curved band around the Holy Trinity.
- Double yellow lines on Liberty Square that cross diagonally, and the single yellow edge at the City Hall corner.
- Dark rings around the New Fountain. An asphalt pavement along the houses on Трг републике.

Done when the lines follow the photos, do not shimmer at a distance, and stay hidden under snow where
snow lies. The yellow circle, crossings and the new lawn keep their shape.

### 4. Small corrections

Branch `1.3.0/details`. Files `environment/street-lamps.js`, `biro.js`, `food-kiosks.js` and the post box in
`street-furniture.js`. Frames D06, D33, D71, D72, D74–D77.

- One-arm lamps along the main front of City Hall.
- Bíró Károly: dark brown bronze, nearly black in the folds, and a small irregular plate.
- Kiosks: dark boards, small glazed panes, white pizza sign, scale-pattern roof.
- Post box: two-step white stone base, brass flap and plate, arms, monograms, crest, tapering body.

The kiosks and the statue are now checked against the owner's own frames. Replace the earlier sources in
the documents, as [ADR 0004](adr/0004-own-photos-and-licensed-sources.md) asks.

### 5. Fountains in winter

Branch `1.3.0/winter-fountains`. Files `environment/fountains.js`, `water.js`, `soundscape.js`, new
`environment/fountain-tent.js`, `environment/winter-new-fountain.js`, `kit/glow.js` and seasonal collisions.
Frames D04, D47–D51 and frames 086, 087 and 142 of the [earlier walks](p3/PHOTO_ROUTE.md).

- **Blue Fountain:** a long white barrel vault over the whole basin along its 55° axis. Flat closed ends,
  visible seams between the bays, and a small low vault as an entrance on the long side facing the square.
  Fit its height to the lamps and benches in frames 086 and 087. The tent is closed: nothing inside.
- **New Fountain:** no jets or water in winter. The wire fountain stands on the dry pad and the three swans on their
  frame between the benches. Both glow at dusk and at night, without real lights, in a way that task 7 reuses.
  There are no night photos, so the owner judges colour and brightness.
- Both are silent in winter. Autumn keeps today's look and sound. `/map` follows [its rules](MAP_PAGE.md).
- Seasonal collisions: the tent blocks walking in winter only. A visitor who stands there when winter begins is
  moved to free paving. The decorations and the fair use the same mechanism.
- Passers-by, the cyclist, the wedding and the information sign stay clear of the tent.

Done when both seasons look and sound right, a season change works from inside the tent area, and the tent matches
frames 086 and 087.

### 6. Two tree rows

Branch `1.3.0/tree-rows`. File `environment/street-furniture.js`, tree lists and trunks.
Frames D01, D05, D09, D15–D23, D78, D80.

- The row by the main front outside the rail, and the second row on Трг републике on the building side with
  round brick pits.
- Dark, thick, crooked trunks. Crowns meet over the aisle.
- The owner added the bench and miniature city centre by Bíró Károly (D33).

Done when stall positions can rely on the trunks, walkers' paths are free, and the local cost with
snow is recorded. Conifers, bushes and hedges wait for 1.4.

### 7. Winter decorations

New files `environment/winter-*.js`. The swans and the wire fountain are in task 5. Both parts use the glow of
`kit/glow.js`: everything glows at dusk and at night, without real lights. Each part first shows the owner a few
pieces at night and continues after their word on colour and brightness. Done when all pieces stand where the photos
show them, block walking where they are solid, and leave with winter.

#### 7a. Wire and diodes

Branch `1.3.0/wire-decorations`. Agent: Claude. Frames D03, D05, D06, D19, D55, D72, D73.

- Two wire deer on the north lawn.
- Snowflakes on some lamps, stars on others.
- "2027" in tubes of diodes on a net between trees north of the kiosks.

The owner approved the first deer, snowflake and "2027" on 30 December: warm white deer, cold white tubes, stars like
the snowflakes.

#### 7b. Tree, sleigh and Santa

Branch `1.3.0/winter-decorations`. Agent: Codex. Frames D02–D04, D40–D43.

- Tall tree with a green fence before the theatre.
- Sleigh with presents and Santa on the north lawn.

## Order and owners

Codex runs at medium effort. Tasks in one wave share no files except `world.js`.

| Wave | Task | Agent | Size | Starts after | Iris Xe risk | Samsung risk |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1. Theatre | Codex | M | Now | Low | None |
| 1 | 2. City Hall cupola | Codex | S | Now | None | None |
| 1 | 3. Paving | Codex | L | Cycle strip | Low: shimmer | None |
| 2 | 4. Small corrections | Codex | S–M | Snow | None | None |
| 2 | 5. Fountains in winter | Claude | M | Snow | Low: pause on a season change | Low |
| 3 | 6. Two tree rows | Codex | M | 4 | Medium: crowns and shadows | Memory |
| 3 | 7a. Wire and diodes | Claude | M | 4, 5 | Low to medium: thin wire | Glow at night |
| 3 | 7b. Tree, sleigh and Santa | Codex | M | 4, 5 | Medium | Glow at night |

## Moved to 1.4

The [release 1.4 plan](V1_4_PLAN.md) says what it takes from this list.

- New Fountain surroundings: pampas grass, thin cypresses, bollards, grey granite, bench backs (D47–D54).
- City Hall walls: open white-stone arcade at the north corner and grey brick on the east front (D31, D34, D55, D63).
- Conifers, clipped bushes and hedges in the park (D01–D05).
- Kerbed tree islands and the zone sign in the car park (D56, D57), relief garlands and floodlights on the yellow house (D64–D66).
- Tasks 8–10 below keep their numbers from this plan. The fair comes first, the other two are optional.

### 8. Winter fair

New files `environment/winter-fair*.js`.
Frames D07–D39, D78–D82. See the [specification](V1_4_FAIR.md).

Step 1 is about ten stalls on Трг републике, including the chimney cake stall of D13. Measure it with snow. Step 2
adds the other stretches after the owner accepts the look and the cost. If it costs too much, keep
Трг републике and the Holy Trinity.

### 9. Figures on the Lilly corner, optional

File `buildings/korzo-shops.js`, new figure module. Frames D67–D70.

Two stone figures on consoles at the first floor: a hooded woman with a sickle, a man with a hammer and an
anvil. Below, a small arched door with a portrait medallion. Baked geometry goes through the loader of issue 25.

### 10. Roof pigeons, optional

New file `environment/roof-pigeons.js`. Frames D34, D44, D45, D64–D66.

One instanced flock sits on the edges of City Hall and nearby roofs, one flies between them. Simple shapes and weak
textures are enough. The flying flock must not keep a paused walk drawing.

## Not confirmed

- The 0.1 s stall on Iris Xe when the adaptive resolution changes. It needs early device runs, which only the
  owner allows.
- Dependabot pull requests #14–#17. They never go into `main` directly. `three` needs its own research and a
  device run.

## For the release manager

- `make posters` is required: the first sky and the snow change the opening picture.
- Compare the profiler point between the fountains with 1.2 carefully. It moved 2 m south with the lawn.
- Spring and summer come later. The season switch offers only finished seasons.
