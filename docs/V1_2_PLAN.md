# Release 1.2 plan

Collected on 29 December 2026 from the owner's notes, the field photos, the
retained OSM snapshot and the scene at `7f891e1`. [The table at the end](#order-and-owners)
shows the state of each task.

Photo names are files in `build/fieldwork/photos/city-hall/` (local, not in Git).
Coordinates are local east/south metres. Sizes marked *estimate* come from photos.

## Working rules

- Tasks reach `release/1.2` through pull requests, as in [RELEASING.md](RELEASING.md).
- Do not regenerate posters, the social preview or `fingerprint.json` in a task
  branch. The release does it once.
- Only task 2 changes `scripts/osm_surfaces.py`. `scene.json` is not in Git: import it
  again after merging task 2.

## 1. Park monuments

File: `site/src/environment/northwest-garden.js`.

| Object | Now | Evidence and target |
| --- | --- | --- |
| Holy Trinity, node 11799600576 at (−78.24, −63.98) | A plain 5 m drum column with three ovals | A tall tapered pylon, *estimate* 9–12 m: a stepped pedestal with side volutes and inscription panels, a cornice, statues around the base (two winged angels, Mary on a globe, a saint), relief bands, a cloud cluster with figures and a cross, a gilded sunburst. A low wall and a railed flower bed surround it. |
| Two busts at (−83.46, −48.06) and (−84.35, −51.89) | White ovals | Dark bronze heads on pale plinths, seen behind the jugs in `20261220_133138`. Visit Subotica names City Hall architects Marcell Komor and Dezső Jakab here, not writers. Head, hair, neck and shoulders, no likeness. |
| Reaper (Жетелац) at (−102.71, −21.43) | No scythe | `20261220_133129`: brimmed hat, pale shirt, dark waistcoat, wide pale trousers, both hands on a long scythe with the blade near the grass. Stands on the lawn without a plinth. |
| Jugs at (−99.06, −33.94) | A pool with rippling water | `20261220_133138` shows cobbles, a round grille, bench seats on a stone ring and a bronze jug cluster. No standing water in December. Ask the owner about summer. |

Trinity references, for proportions only:
[Commons category](https://commons.wikimedia.org/wiki/Category:Holy_Trinity_column_in_Subotica),
[Visit Subotica](https://visitsubotica.rs/en/?p=14275). Follow ADR 0004: publish no
pixels from them. The obstacle radius must follow the new base.

The south garden busts in `city-hall-gardens.js` can reuse the new head
(`20261219_133637`, `133707`, `133716`).

## 2. Ground: roads, parking and the yellow circle

Files: `scripts/osm_surfaces.py`, the generated `scene.json`, `materials.js`.
One task, because every part regenerates the same scene file.

Surfaces do not overlap in the data. The visible faults come from their outlines.
Overview: `build/v1.2/all.png` and `south.png` (blue hatch: OSM parking, magenta:
road centrelines, red stars: points of interest). `build/v1.2/p2.py` draws them.

| Place | Fault |
| --- | --- |
| (−27.8, 62.8) and (−19.5, 74.3) | Sidewalk and cycle track cut both car park entrances off Штросмајерова. Way 75683141 runs under 11.4 m of paving at each. |
| (49.5, 5.6) | Ragged sidewalk edge over the asphalt at the northeast corner of the car park, by the south facade. |
| (40, 21), (0, 49), and the strip along the south facade | Bare ground inside the car park, way 31406660. Photos `20261219_133511` and `133603` show parked cars there. |
| (31, 40) | Angular join of the lane, the garden path and the school sidewalk. |
| (40.8, 54.9) | The lane east of the school sits beside its OSM centreline for 31.5 m. This may be the deliberate December 21 curb shift. Check before moving. |
| (−138, −41.4) and (−130.3, −51.2) | A cycle strip crosses the road at the roundabout and ends in a rounded stub on paving. |
| (−57.8, −139.2) and (−143.9, −10.9) | Service ways fully under paving. Check whether cars use them. |

Rule to add as an import check: a sidewalk meets a road at a kerb, a marked crossing
or a driveway, and never continues across it. Preserve the repairs recorded in
`docs/p5/roads/README.md`.

**Parking.** Mark bays in the car park between the south facade and the music school.
Signs and bay lines: `20261219_133420`, `133307`. OSM has the outline only, so bay
count and angle are estimates. Export the bay positions for task 4.

**Yellow circle.** Missing: the square is plain slabs there. Photos `20261219_140157`,
`140111`, `140119`, taken near (58, −42) looking northwest:
- outer ring of yellow bricks, grey asphalt inside, yellow spokes to an inner ring,
  small cobbles inside that;
- interlocking brown-grey pavers outside the circle, not the current slabs;
- double yellow lines near the monument, `20261219_140011` and `135958`. Removed at
  the owner's request until they check the site.

Estimate the centre and both radii from at least two frames, using known building
corners. GPS alone is several metres off. Show the owner the plan before finishing.

## 3. Library atlantes

File: `site/src/buildings/library-ornament.js`. Reference: `20261219_134204`, a sharp
frontal close-up, with `134142` for scale. They are now stacked eight-sided rings and
read as mannequins. Target:
- curly hair and long beards, heads bowed toward the door;
- shoulders under the balcony slab, clear chest and abdomen, bent arms;
- the outer hand on a rough block, the inner hand on the hip with drapery behind;
- a lion mask at the waist and a rough, fleece-like lower body, tapering down;
- the golden eagle with spread wings on a white bracket between them.

The two figures differ slightly, so do not mirror one exactly. Prototype one figure
first and show it from the entrance and from across the street.

## 4. Parked cars

New file: `site/src/environment/parked-cars.js`. One low-poly saloon or hatchback
without badges, instanced, with a few body colours and a cheap ground shadow.
Compare 0, 1, 3 and 10 cars locally: draw calls, triangles, frame time with and
without sun shadows. One car alone mostly shows the cost of the extra draw call, so
the 3 and 10 car results decide. Then place 2–3 in bays from task 2, with collisions.
The device run happens once, before release. Driving is out of scope.

## 5. Square details

- Red post box, node 10968134967 at (40.51, −77.09). Visible behind the wreath in
  `20261219_140119`.
- Missing trees around the circle: in front of the yellow house, and the large
  leaning row beside the Lilly pharmacy (`20261219_140111`, `140119`). Position from
  photos, keep walkers' routes clear.

File: `street-furniture.js`. Start after task 2 fixes the circle.

## Order and owners

| Task | Agent | Branch | State on 29 December |
| --- | --- | --- | --- |
| 1. Park monuments | Codex | `visual/park-monuments` | Accepted at `ff2fc29`, reviewed |
| 2. Ground | Codex | `feature/ground-1-2` | Accepted at `8251bc1`, reviewed |
| 3. Atlantes | Claude | `visual/atlantes` | Accepted at `6f20252`, reviewed |
| 4. Parked cars | Claude | `feature/parked-cars`, from `feature/ground-1-2` | Accepted at `4b0c79d` with ten cars, reviewed |
| 5. Square details | Codex | `visual/square-details`, from `feature/ground-1-2` | Accepted at `f9319e3`, reviewed |
