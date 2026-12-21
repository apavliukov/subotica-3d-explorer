# Rear and side walls at pedestrian height

December 21, 2026 · Scene at `1fa9619` · [Numbered plan](../survey/plan.svg)

## Photo check · refs 24, 44, 62 and 63

The sheets below preserve the original views. The local December 19–20
photo index covers frames 001–148. Only the library return has enough
evidence to add windows in this pass.

| Ref | Frames | Decision |
|---|---|---|
| 24 | 045, 047, 073 | The villa faces the garden. Its white corner conceals edge 2. The ornamented yellow wall through the trees in 047 belongs to the library. Leave the villa end unchanged. |
| 44 | 051, 058–059, 097 | The rounded Teatro corner opposite the entrance locates the narrow street. Use the right side of 059 and the left of 097 for [edge 7 after the change](library-return.jpg). See the [opening notes](../p3/LIBRARY.md#narrow-street-return). |
| 62 | 013–017, 138 | These cover the junction at the start of Петра Драпшина. No clear view of the lawn side of number 7. Obtain a view along the grass before adding bays. |
| 63 | 090–092, 143–145 | The green bank meets a brown shop row in the street view. The model exposes a gap here. Neither the street windows nor those behind the terrace establish openings on edges 7 and 6. Verify the intervening frontage first. |

## Theatre photo check

[Theatre plan](theatre-plan.svg) · December 18 OSM snapshot, EPSG:32634

Frame 099 (`20261220_131308.jpg`), frame 098 and the December 21
map review place the historic Korzo frontage on ref 16, the glass
wing on ref 50 and the other modern wing on ref 29. The lane
Иве Војновића separates the complex from Laguna. The lane is beyond
the walk's east boundary at X = 150 m. The [Korzo view](theatre-korzo.jpg)
looks from (114, 1.65, −76) toward (139, 7, −65).

The [street detail](theatre-korzo-corner.jpg) matches the glass corner
in frame 099. The [raised view](theatre-korzo-raised.jpg) shows the
return above the seam between the pale and yellow walls. The street
detail uses (107, 1.65, −74) toward (134, 10, −65), vertical FOV 35°.
The raised camera uses (77, 27, −66) toward (138, 9, −70), vertical FOV 37°.

The two edges of ref 50 meet at about 88° in plan. The light glass
continues 12.93 m along G–F before meeting the high wall. This distance
is estimated from the elevated reference supplied on December 21. The
higher roof now ends behind the glass corner. The ridge and square-side
roof slope retain their previous positions.

Ref 50 (way/673392490 v6) was present in the snapshot and omitted
as a courtyard in the preliminary selection. Its 37.76 m street edge
now carries the two rows of nine recessed openings. The 5.2 m glazed
end strip, 0.32 m recess and regular spacing are estimates. The 18.3 m
roof uses the Korzo project reference. The import keeps all 97 survey
records and selects 79 parents. The selected polygon adds 436.96 m²
before clipping. Heights and tags in the register remain unchanged.

The three blank elevations in the original survey sheets are now
internal boundaries. Shared node pairs in the retained snapshot follow.

| Ref | Scene edge | Shared nodes |
|---|---|---|
| 16 | 4 | 6306169432–6306169433 |
| 29 (way/673392489 v4) | 6 | 6306169428–6306169432 |
| 29 | 5 | 6306169430–6306169428 |

All three outlines close with valid rings in EPSG:32634. Shared lengths
are 23.51 m for 16/50, 42.95 m for 29/50 and 26.62 m for 16/29.
Each pair overlaps by 0 m² (tolerance 0.000001 m²). The paired openings
in 056–058 face Цара Душана on edge 3 of ref 29. The [right wing
comparison](../p3/THEATRE.md#right-wing-and-portico) covers the other side.

## Reading the survey

These are observations of the model. A bare wall may be a real fire wall,
a service elevation or a consequence of buildings omitted at the boundary.
Verify openings from photographs before changing any of them. Keep the
upper strips separate from full elevations, especially at shared walls.

## How to repeat a view

Use the walking camera at **(X, 1.65, Z)** and aim at the listed **(X, Y, Z)**
in metres east, up and south of the City Hall origin. Each sheet follows
table order, left to right. Edge i runs from vertex i to i + 1 of the
exported outer ring, starting at zero. Length is the whole mapped edge,
including any hidden portion. Use the OSM ID and version when revisiting
the [December 18 snapshot](../survey/README.md).

The 2 m grid yielded 10,775 positions passing movement and furniture
checks, including 5,602 inside the street frontage mask. The first pass
screened edges at least 3 m long with sparse facade geometry, sampling
five sight lines per edge out to 115 m against footprint heights. I
reviewed 108 street views and 88 supplementary views in the renderer
at 600 × 380, with a 72° vertical field of view. Rooflines, gates and
custom meshes can hide the target. Short returns, narrow gaps and
partially decorated walls can escape this screen.

The [grey block](grey-block.jpg) still shows windows from (−30, −62).
The brown wall at (76, 140) beside ref 55 encloses a yard. Keep it out
of the window pass. The view from (52, −146) toward ref 31 shows the
end of a window band on the street front.

## Street checks

### Full walls from street approaches

[Open the eye-level views](rear-street.jpg)

| Ref | OSM | Edge | Length (m) | X, Z | Aim | Visible wall |
|---|---|---:|---:|---|---|---|
| 24 | way/79401086 v3 | 2 | 11.81 | 132, 34 | 119.88, 6.08, 37.27 | Трг слободе 6. White end beside the narrow balcony front, opposite the library. |
| 44 | way/79469503 v8 | 7 | 21.68 | 148, 4 | 153.69, 7.33, 21.77 | Library. Ochre return on the far side of the entrance gable. |
| 62 | way/77894347 v3 | 0 | 18.95 | -136, 136 | -121.93, 4.75, 122.88 | Петра Драпшина 7. Long lilac flank along the grass, continuing on edge 1. |
| 63 | way/77685130 v2 | 7 | 13.78 | -106, -112 | -91.84, 5.63, -113.28 | Pale green wall down the gap at the end of the shop row. |
| 16 | way/77810121 v15 | 4 | 23.52 | 148, -72 | 136.45, 5.33, -54.23 | Theatre. Grey return immediately beside the glass. |
| 29 | way/673392489 v4 | 6 | 29.69 | 134, -72 | 149.38, 9.97, -53.35 | Theatre extension. Broad white rear face across the same recess, turning onto edge 5. |
| 69 | way/77685163 v1 | 2 | 13.57 | -46, -130 | -57.91, 3.52, -135.72 | Ochre side behind the black gate. |
| 71 | way/77685235 v4 | 4 | 8.47 | -52, -126 | -53, 3.1, -135.94 | Cream side across that gate. Verify both against courtyard photos. |

### Exposed upper walls

[Open the eye-level views](rear-upper.jpg)

| Ref | OSM | Edge | Length (m) | X, Z | Aim | Visible wall |
|---|---|---:|---:|---|---|---|
| 34 | way/77810171 v5 | 3 | 14.43 | 136, 60 | 118.71, 8.5, 51.57 | Браће Радића 2. Tan wall above the pink shop. The white wall on the right is ref 24. |
| 70 | way/79469504 v1 | 1 | 20.35 | 148, 92 | 160.75, 7.33, 77.53 | Upper end above the yellow shop at the eastern limit. |
| 12 | way/77691084 v3 | 5 | 11.65 | -114, 56 | -118.61, 12.25, 38.59 | Петра Драпшина 2. Mauve upper storey. |
| 67 | way/77691090 v3 | 1 | 22.56 | -136, 116 | -149.17, 8.97, 91.17 | Петра Драпшина 4. Yellow step above the red roof. |
| 83 | way/77691087 v3 | 4 | 7.58 | -136, 104 | -147.35, 6.73, 110.12 | Петра Драпшина 8. Blue upper strip. |
| 88 | way/77810090 v3 | 9 | 9.18 | 78, 136 | 92.65, 7.92, 138.63 | Аге Мамужића 9. White end beside the glazed facade. |

### Views toward the scene boundary

[Open the eye-level views](rear-boundary.jpg)

| Ref | OSM | Edge | Length (m) | X, Z | Aim | Visible wall |
|---|---|---:|---:|---|---|---|
| 48 | way/77765206 v4 | 8 | 8.13 | 8, -148 | -3.2, 4.75, -150.46 | Bare end next to the column at Трг цара Јована Ненада 7. |
| 68 | way/77685068 v3 | 3 | 24.85 | -148, 0 | -172.87, 6.03, -46.06 | Distant end of the arcade on Рудић. |
| 89 | way/77691089 v3 | 3 | 8.26 | -144, 148 | -151.43, 3.1, 140.84 | Green end at Петра Драпшина 10. |
| 29 | way/673392489 v4 | 5 | 13.26 | 148, -76 | 165.86, 9.97, -66.58 | Outer continuation of the theatre rear wall. |

## Beyond the street mask

These positions pass the model collision checks. Public access in the
real city is unverified. Use these views for continuity checks only.


### Additional northern views

[Open the eye-level views](rear-north.jpg)

| Ref | OSM | Edge | Length (m) | X, Z | Aim | Visible wall |
|---|---|---:|---:|---|---|---|
| 78 | way/77685155 v3 | 4 | 22.44 | -80, -148 | -96.51, 5.73, -137.58 | Long brown rear at Димитрија Туцовића 2. |
| 93 | way/77685227 v5 | 3 | 12.37 | -96, -148 | -101.04, 4.75, -157.8 | Short end behind the same row. |
| 63 | way/77685130 v2 | 6 | 17.36 | -90, -136 | -79.47, 5.62, -124.86 | Second segment of the green return. |
| 69 | way/77685163 v1 | 3 | 6.57 | -72, -146 | -65.08, 3.52, -138.6 | Recessed rear behind the gate. |
| 71 | way/77685235 v4 | 3 | 16.27 | -64, -148 | -50.41, 3.1, -145.16 | Long cream return behind the shops. |
| 48 | way/77765206 v4 | 3 | 11.22 | -4, -130 | -11.25, 4.75, -137.76 | Inner wall behind the colonnade. |
| 18 | way/77765200 v6 | 7 | 7.16 | -4, -130 | -15.21, 5.28, -124.07 | Ochre shop rear beside the completed grey block. |
| 18 | way/77765200 v6 | 4 | 5.85 | -4, -130 | -16.7, 5.28, -111.15 | Shorter return of the same shop. |

### Additional southern and western views

[Open the eye-level views](rear-south.jpg)

| Ref | OSM | Edge | Length (m) | X, Z | Aim | Visible wall |
|---|---|---:|---:|---|---|---|
| 7 | way/77894282 v3 | 3 | 19.4 | -90, 72 | -96.33, 6.08, 56.76 | Green rear at Петра Драпшина 1. |
| 33 | way/77894322 v3 | 4 | 17.59 | -96, 84 | -109.36, 3.1, 76.89 | Low rear at Петра Драпшина 3. |
| 58 | way/77894319 v3 | 2 | 14.71 | -102, 108 | -113.91, 3.1, 102.24 | Green rear at Петра Драпшина 5. |
| 62 | way/77894347 v3 | 3 | 10.99 | -102, 110 | -106.38, 4.75, 119.55 | Recess behind number 7. |
| 8 | way/77894266 v3 | 0 | 5.42 | -92, 64 | -83.81, 5.92, 56.76 | Narrow ochre end at Штросмајерова 4. |
| 6 | way/77894252 v3 | 2 | 14.28 | -84, 82 | -74.94, 5.92, 73.86 | Deep recess at number 6. |
| 9 | way/77894311 v3 | 1 | 30.29 | -76, 116 | -58.41, 5.92, 99.58 | Wide rear at number 8. |
| 15 | way/77894291 v4 | 14 | 10.65 | -58, 112 | -51.54, 5.92, 120.05 | Pink side at number 10. |
| 23 | way/77894340 v4 | 2 | 11.01 | -40, 136 | -31.79, 5.92, 129.27 | Rear at number 12. |
| 36 | way/77894366 v4 | 0 | 15.32 | -32, 148 | -22.65, 5.92, 138.76 | Recess at number 14. |
| 49 | way/77894386 v3 | 11 | 13.82 | -32, 140 | -23.71, 5.92, 149.13 | Short end at number 16. |
| 15 | way/77894291 v4 | 0 | 7.06 | -62, 132 | -53.7, 5.92, 125.95 | Second side at number 10. |

### Additional views behind the eastern rows

[Open the eye-level views](rear-east.jpg)

| Ref | OSM | Edge | Length (m) | X, Z | Aim | Visible wall |
|---|---|---:|---:|---|---|---|
| 27 | way/77810159 v8 | 3 | 29.5 | 98, 62 | 75.44, 7.42, 72.23 | Tall grey rear of the office block. |
| 27 | way/77810159 v8 | 2 | 9.01 | 78, 78 | 66.14, 7.42, 84.75 | Office return toward the street. |
| 34 | way/77810171 v5 | 1 | 17.46 | 90, 68 | 104.31, 6.08, 53.77 | Rear of Браће Радића 2. |
| 45 | way/79401090 v2 | 5 | 5.51 | 102, 62 | 111.02, 3.1, 57.31 | Pink rear of Браће Радића 4. |
| 43 | way/77810120 v2 | 36 | 19.71 | 68, 80 | 85.83, 3.1, 76.72 | Long low wall along the office passage. |
| 43 | way/77810120 v2 | 5 | 13.81 | 82, 98 | 93.23, 3.1, 93.42 | Inner wall of the same footprint. |

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
[Source data and ODbL licence](../survey/README.md).
