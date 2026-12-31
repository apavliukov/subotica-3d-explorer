# Geographic data for central Subotica

Discovery on 2026-12-18. **Verified** means present in the extract or cited documentation. No field measurements informed this baseline. Mapped objects may differ from current conditions.

## Verified boundary and method

A one-time [OSM XML request](https://api.openstreetmap.org/api/0.6/map?bbox=19.662,46.097,19.668,46.103) with a buffer returned 1,737,874 bytes. The original response including contributor metadata had SHA-256 `85ab2549ffd9cf684a6293fecaff22a53cffcd54b4228008a0736943338991f8`. The project retains a [filtered snapshot, register and map](survey/README.md). The live URL changes over time. A hash can verify a copy but cannot recover it. See the [field guide](FIELDWORK.md).

The brief leaves the exact center open. We chose the centroid of [City Hall, relation 1180039 v32](https://www.openstreetmap.org/relation/1180039), accounting for courtyard holes. Keep latitude 46.09969053°, longitude 19.66455239° fixed for comparisons even if the outline changes.

1. Project longitude and latitude from WGS84 into UTM zone 34N meters (EPSG:32634, pyproj 3.8.0, XY order). Center E 396779.413, N 5105990.736. Extend 150 m in each grid direction for a 9 ha square.
2. Connect way nodes in reference order. Build polygons for area features. For multipolygon relations join outer fragments and subtract inner rings. The intersecting multipolygons checked in this extract had no missing member ways.
3. Use Shapely 2.2.0 to select intersections including the boundary. Count by OSM type and ID. Count buildings separately from parts. Measure line length after clipping. Use these discovery figures as regression checks for this snapshot only.

## Verified building inventory

97 valid polygons (93 ways and 4 relations), 59 fully inside and 38 crossing or touching the boundary. No counted building way was also a member of a counted building relation. This includes possible annexes and courtyard buildings. Use the [scene selection rules](survey/SELECTION.md) to derive the rendered subset from the full inventory. Types include 85 generic buildings, 8 apartments, 2 civic buildings, 1 retail building and 1 university.

| Parent tag | Present out of 97 | Missing |
|---|---:|---:|
| height | 0 | 97 |
| building:levels | 9 | 88 |
| roof:levels | 1 | 96 |
| roof:shape, roof:height, building:material, building:colour (each) | 0 | 97 |
| building:architecture | 5 | 92 |
| architect | 2 | 95 |
| start_date, wikidata (each) | 7 | 90 |
| name | 9 | 88 |
| addr:street | 67 | 30 |
| addr:housenumber | 66 | 31 |

**City Hall reference case.** The parent records Art Nouveau architecture, architects, start date 1912-09-15, two outer fragments and four courtyards. Two building parts cover the 4,550.2 m² footprint. The symmetric difference between their union and the parent has zero area before rounding. Check overlaps separately. [Part 21304031](https://www.openstreetmap.org/relation/21304031) covers 85.2 m² with height=76. [Part 21304032](https://www.openstreetmap.org/relation/21304032) covers 4,465.0 m² with building:levels=4. The tall part likely represents the tower. Its crown shape is unknown.

## Verified streets and surroundings

| Selection | Count |
|---|---:|
| Motor vehicle ways | 21 (11 residential, 7 service, 3 tertiary) |
| Walking ways | 74 (61 footway, 13 pedestrian) |
| Cycleways | 9 |
| Pedestrian polygons | 1 highway=pedestrian area plus 8 area:highway=pedestrian |
| Crossing nodes | 19 |
| Benches, trees, fountains, parks | 116, 28, 5, 3 |

The 104 lines total about 6.12 km inside the square, including parallel paths. One street can span multiple ways. Of 105 non-node highway features, 99 have surface and none has width. Only six footways explicitly indicate sidewalks. Avoid automatically adding sidewalks to every road. Routes across squares can duplicate mapped surfaces. Actual tree coverage is unknown.

## Blue Fountain lawn by Bíró Károly

The owner's 2026-12-29 photo D33 shows the rail, bench and city model beside
the statue. The corner is partly hidden. The owner estimated about 5 m
from the figure to the lawn and selected the straight cut in option 1.
This supersedes the [earlier estimate opposite refs 11 and 5](p5/README.md).
The first model extended the two sides to (8.59, −59.96) and (8.59, −72.47), adding about
374 m² in the model. The endpoints and angles are inferred, not surveyed.

The [working section for Трг републике](v1.4/WIDTH.md) now places the rail
19 m from the wall, pending field measurement. The plausible range is
17–21 m. The cut stays at x = 8.59 and now meets the rail at z = −67.10.
This corner remains provisional because D33 suggests a narrower street here.
The lawn row has lower crowns along the opening flight. Heights are estimates.

D33 also shows the stride, folded coat, dark bronze with worn highlights,
small uneven footplate and separate domed column. The figure stands at
OSM node 8828246857. The outline under the shoes and the column position
are estimates.

A closer look at D33 shows roofs and a tower above a tapered stone pedestal
with a plaque. The owner identified the miniature of the city centre. Its
layout, dimensions and distance to the bench are estimates. The bench faces
the model across the paved strip along the cut.

D01 shows five trunks parallel to the main front. The owner places the last
one level with the lawn corner. D09, D21–23, D78 and D80 show the second row
on Трг републике and round brick edging. The house-side count and all trunk
positions are estimates. Leave the cafe terrace and central aisle open.

## Liberty Square street furniture

The owner's 29 December 2026 photographs stay private. D06 shows a single
arm on the tall lamp by the main facade. D71 and D72 show the gyros kiosk
on the left and pizza on the right from the circle, with dark menu boards,
a white pizza fascia, small panes and overlapping roof scales. Spacing and
dimensions are estimates. Food drawings and generic labels replace brands.

D74–D77 show the post box at OSM node 10968134967, including the two white
stone steps, flared red casting, brass flap, plates, monograms, arms and
roof crest. The reliefs are simplified and the dimensions estimated.

## South parking and Liberty Square

The owner's 19 December 2026 photographs stay local. The scene uses the
18 December snapshot and the following estimates reviewed on 29 December.

- **Parking.** Way 31406660 includes an extension along Штросмајерова.
  Use only the loop beside City Hall on way 75683141. Frames 133307, 133420,
  133511 and 133603 show signs, parallel parking and cars in the middle.
  The model fits 11 parallel spaces along City Hall and five along the school
  (5.6 × 2.15 m), plus two rows of ten perpendicular spaces (4.8 × 2.6 m).
  The number, angle and line widths are estimates. The transverse walk at
  (0, 49) passes between two lawns. That exact point falls on grass.
- **Parked cars.** One generic hatchback, sized by eye from frame 133307, with
  blank plates and no badge. The ten occupied bays and the colours are invented.
- **Kerbs.** The crossing pairs use nodes 6119198904 and 9477111259 at
  the exit, 13151630310 and 6119198903 at the entrance. Marks are estimated.
  The [December 21 curbs](p5/roads/README.md) still govern the school tree
  row and the curve along Трг републике. Node 6119198910 is an uncontrolled
  cycle crossing. At node 6119198911 follow way 652826617 along the shops
  to the west boundary. The owner chose this route on 2026-12-30. Keep
  the existing crossing surface and omit the branch on way 652826616.
  At the northeast cut, sidewalk 1028186353 follows the west curb of
  Вука Караџића (way 77409611) with an estimated 2 m width.
- **Circle.** Fit a ground plane to frames 140111, 140119 and 140157 using
  the street corners of way 77765203 (Credit Bank) and the rounded corner
  of way 77810122 (Korzo). For example, at 960 × 444 the outer arc in
  140157 runs through (0, 247), (457, 269) and (959, 242). In 140119 it
  passes (693, 443), (717, 410) and (690, 395). Joint least squares over
  the camera poses, focal length and concentric arcs gives centre
  (51.8, −60.8) and radii 15.9 and 6.1 m. The model rounds to (52, −61),
  16 and 6 m. The GPS fixes only constrain the camera estimates. Allow
  several metres of uncertainty in position. Three near spokes suggest
  30° spacing. Frame 140003 supplies the interlocking pavement pattern.
  Its limits are estimates. The double lines near Jovan Nenad are omitted
  pending a field check.

## Service access near the roundabout and Forum Garni

Owner's observations, 2026-12-30. Both areas retain their existing surfaces
and walking limits.

- Way 473411717. Drivers can follow the frontage lane to the white building
  with columns. They stop there. Do not draw a through connection to the
  main road. The presence of a dropped kerb is uncertain.
- Way 738622852. The yard by Forum Garni and Трг цара Јована Ненада 11
  has parking and access on foot and by car. Keep the yard closed in the
  walk. The surface, use by hotel guests and extent of any perimeter walls
  need field confirmation.

## Food kiosks by City Hall

Two permanent kiosks stand between the east corner of City Hall and the New
Fountain, langos at (68.0, 5.7) and pastry at (65.6, 2.5) in scene metres.

- **Position.** The owner's photo 20261219_134052 (frame 050), kept outside the
  repository. Three City Hall corners, its side wing and the Jovan Nenad
  monument place the camera near (97, 5), each within 0.8°. That fixes the
  bearing of the pair.
- **Orientation.** The owner confirmed on 28 December 2026 that the hatches
  lie in the plane of the City Hall front on Liberty Square. The model
  continues that plane from the building's east corner.
- **Estimated.** Allow about 3 m along the view of frame 050. The 4 m spacing,
  2.8 m width, 4.2 m height, eight sides and rear walls are estimates too.
- **Rejected.** OSM nodes 13256646431 and 13256646432 mark the same two
  kiosks closer to the fountain and further north. From the fitted camera they
  would hide the corner of City Hall, which the photo shows clear.
- **Invented.** The furnishings, the cook and the baker. Food pictures replace
  the names and lettering on the signs.

## Sri Chinmoy peace memorial

[OSM node 11799600577](https://www.openstreetmap.org/node/11799600577)
places Споменик Шри Чинмоју between the Blue Fountain and Holy Trinity.
[Köztérkép record 28130](https://www.kozterkep.hu/28130/szabadka-sri-chinmoy-bekevaros)
identifies a marble memorial stone by Sava Halugin, installed in 1995.
The [site terms, section II.C](https://www.kozterkep.hu/oldalak/jogi-nyilatkozat)
allow reuse of factual catalogue data. Photographs by Dr. Pinczés Sándor /
Köztérkép (241962 and 241963) were viewed to check the object type.
No photograph, texture, inscription or scan is included.

The walk uses a schematic marker made from simple solids. Its 0.9 m square
base, 1.1 m height, orientation and colour are estimates pending field photos.
The obstacle radius is half the base diagonal.

## Recommended sources and publication terms

### Project license and third-party material

The project's original source code and its associated code documentation are
licensed under the MIT License in the repository root [`LICENSE`](../LICENSE).
This grant does not cover OpenStreetMap data, photographs, other third-party
material, or material whose rights belong to someone else. Each source keeps
its own license and attribution requirements.

Before publishing or redistributing a dataset or image, record its source URL,
author or provider, applicable license and version, required attribution, and
any changes made. Keep this information with the asset or in a source register
that identifies it unambiguously. Include attribution and license links in the
published scene, asset credits, or accompanying documentation as appropriate.
Do not publish material when its license or permission cannot be verified.
Photographs taken for the project should record the photographer and date;
publish them only with the photographer's permission and after removing or
obscuring identifiable faces and license plates where needed.

- Use [OpenStreetMap](https://www.openstreetmap.org/copyright) under ODbL 1.0. Keep a small extract without editor names or IDs. The [API policy](https://operations.osmfoundation.org/policies/api/) reserves the editing interface used for discovery for map editing. Keep it out of builds. Refresh from [Geofabrik Serbia](https://download.geofabrik.de/europe/serbia.html) under the same data license. Extract the buffered area locally with complete relation members. Retain XML, date and hash. Regular builds and browsers can skip the regional PBF and extraction tool.
- Follow [OSMF attribution guidance](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines) and [ODbL sections 4.3–4.6](https://opendatacommons.org/licenses/odbl/1-0/). Keep a visible [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) link in the scene and extract description. Public use of a derivative database carries share-alike and access obligations. Publish the source extract and machine-readable derivative database under ODbL with notice and license link alongside releases. Separate data, code and art. Retain attribution on exported views. The link preview `site/public/social-preview.jpg` goes without it: the guidance exempts static images of fewer than 100 features, and the page it links to carries the credit.
- Supplement with dated personal observations and ground photos with authorship recorded. Check rights and exclude faces and license plates before publishing or sending to a model. Verify attribution and adaptation rights per third-party image. Skip unverified images and commercial panoramas. OSM licensing does not cover unrelated photos.
- Defer satellite imagery, cadastral records and elevation data. Rights and accuracy remain unverified for this site. A flat walking prototype can proceed without them.

## Stars over Subotica

The [star catalogue](../site/src/render/star-catalogue.js) comes from
[Wikidata](https://www.wikidata.org/), read through its query service on
30 December 2026. Its data is
[CC0](https://www.wikidata.org/wiki/Wikidata:Licensing), so the site needs no
attribution. Do not fill gaps from HYG (CC BY-SA 4.0) or the Yale Bright Star
Catalogue (rights unclear).

Take objects with an apparent magnitude (P1215) in both the V band (Q4892529)
and the B band (Q6746395), right ascension (P6257) and declination (P6258).
Where a band has several values, use the brightest. Keep V at most 4 and
declination above −44°. Leave out clusters, nebulae, galaxies, novae, supernovae,
planets, Mira variables and objects with a B-V colour index outside −0.4 to 2.2.
Of the objects closer than 0.15° keep the brightest. Round the two coordinates,
V and B-V to tenths, then sort by magnitude.
The walk uses latitude 46.1° N and fixed local sidereal time 73° for a late
December evening in every season. The Moon keeps its own position and phase.
