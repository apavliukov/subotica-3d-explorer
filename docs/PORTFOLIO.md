# Subotica Explorer portfolio case study

The same street camera follows City Hall from a plain extrusion to a
clock tower with a gallery and spire. The north-up view shows how the
roof fits around four courtyards.

| Stage | What the image should show | Status |
| --- | --- | --- |
| 1. Walking prototype | Two simple ground planes, a camera at walking height and room to test movement | Reconstruction based on the original prototype description |
| 2. Building volumes | Simple extrusions, City Hall's main block and a separate tower | Reconstruction using the retained scene geometry |
| 3. Streets and square | Road and path surfaces, paved squares and fountain footprints | Reconstruction with the street and plaza geometry enabled |
| 4. First public walk | The complete untextured route, with the minimap, City Hall courtyards and the overhead view | Captured from the P0.6 build before publication |
| 5. Textured walk | Landmark facades, paving, fountains and street furniture | Captured from the P1.5 production build |
| 6. City Hall tower and roof | Gallery, clocks, spire and patterned roof | P2.6 production pair and four P2.7 camera studies |

Stages one to three have no separate browser builds in Git. Caption new
images of those stages as reconstructions. Stages four to six share the same two default cameras.

## Capture controls

Provide an exclusive **Development stage** selector for the four cumulative
presets. A new preset changes the scene content while keeping the camera,
viewport and target fixed. Provide separate visibility toggles for buildings,
street and plaza surfaces, fountains, and a walkable-area overlay in overhead
view. Visual toggles should leave route and collision geometry intact.
Keep capture controls in a dedicated view and let the photographer hide the
controls for clean screenshots. Use the full scene as the ordinary walk's
default.

For each preset, capture the default street camera and the north-up overhead
camera at 1280×720 with device pixel ratio 1. Use the same City Hall start and
crop each time. Keep OSM attribution visible in the exported images. Record the
build or preset, view and reconstruction status next to each image. The
portfolio page can pair each image with one sentence about what became possible
at that stage.

## Stages four to six

The six images below are direct Chrome 159 captures on Intel UHD 620
at 1280 × 720 and DPR 1. P0.6 predates the release footer links.
[P1.5](PERFORMANCE.md#p15-textured-walk) used `8612a64` and
[P2.6](PERFORMANCE.md#p26-city-hall-integration) used `c665443`.
All three served the same scene SHA-256
`d192af4694ef2aedbc2c6f328247494f363eae9f3e06f7cec746802cc4eea59a`.

| Stage four · P0.6 | Stage five · P1.5 | Stage six · P2.6 |
| --- | --- | --- |
| ![P0.6 plain tower](portfolio/p0.6-street.png) | ![P1.5 textured shaft](portfolio/p1.5-street.png) | ![P2.6 clock tower and entrance gable](portfolio/p2.6-street.png) |
| ![P0.6 north-up footprints](portfolio/p0.6-overhead.png) | ![P1.5 north-up flat roof](portfolio/p1.5-overhead.png) | ![P2.6 pitched roof around four open courts](portfolio/p2.6-overhead.png) |

The street camera looks from (−30, 1.65, −61) toward (0, 30, −23)
with a 72° vertical field of view. The orthographic camera looks straight
down from (0, 165, 0) with north up and 314 m of vertical coverage.

## Stage six camera review

![City Hall across the Blue Fountain with the shaft left of the entrance gable](portfolio/p2.7-blue.png)

**Blue Fountain.** The four pale strips and the position of the shaft
beside the entrance match frames 002–004. The photographs crop the top.
The model simplifies the scalloped crest into a triangular gable.

| Park | Liberty Square |
| --- | --- |
| ![Clock and gallery above the park roof](portfolio/p2.7-park.png) | ![Two clock faces above the square arcade](portfolio/p2.7-square.png) |
| As in 032–033, the near slope hides the lower shaft. The gallery projects beyond the clock housing. Branches obscure some of the original rail. | The arcade turns the corner below the tower. Compare 050 and 076. The small corner finial is missing and the upper window surrounds are simplified. |

![Raised view across the shaft, clock housing and adjoining roof slopes](portfolio/p2.7-raised.png)

**45° above the square.** The transverse ridge meets the shaft beside
the taller entrance gable. The [P2.1 aerial references](CITY_HALL_MODEL.md#evidence)
support the offset and diamond pattern. The roof valleys, flashing and
tile spacing remain approximate. Only the 76 m tip has a mapped height.
The 13.2 m eaves, typical 20 m ridges and 24 m gable are estimates.
The clock hands stay at 10:10.

### Capture settings and sign-off

The four studies used a local capture build from `21d5352` with the same
scene and model as P2.6. The camera was set before rendering and the
header, controls and map were hidden. The attribution footer stayed visible.
Chrome, GPU, viewport and DPR matched the production pair. Coordinates
are metres east, up and south. The three ground cameras lie inside the
walking area. The raised camera looks down 45° over a 102 m horizontal run.

| Camera | Position XYZ | Target XYZ | Vertical FOV |
| --- | --- | --- | ---: |
| Blue Fountain | (−51, 1.65, −95) | (0, 32, −10) | 54° |
| Park | (56, 1.65, 50) | (0, 31, −10) | 55° |
| Liberty Square | (83, 1.65, −15) | (0, 31, −10) | 57° |
| Raised | (−48, 114, −100) | (0, 12, −10) | 51° |

P2 met the required [walk budgets](PERFORMANCE.md#p26-city-hall-integration).
Chrome averaged 55.2 and 55.1 FPS with a 16.8 ms p95. Firefox averaged
57.7 FPS with a 17.2 ms p95. All three fell short of the preferred 60 FPS.
Startup totaled 205,897 gzip bytes. The busiest view submitted 54,977
triangles in 33 calls. These captures preserve the baseline for the
[P2.8 roof and facade corrections](CITY_HALL_MODEL.md#p28-reference-notes).

### P2.8 camera review

The three views repeat the [P2.7 camera settings](#capture-settings-and-sign-off).
See the [five reference notes](CITY_HALL_MODEL.md#p28-reference-notes)
and [performance check](PERFORMANCE.md#p28-city-hall-check).

![Blue Fountain view with a scalloped entrance and a pointed turret to its right](portfolio/p2.8-blue.png)

**Blue Fountain.** The small turret clears the entrance crest and stays
separate from the corner pavilion. Pale edging follows the stepped curves.
The rounded shoulders above the clocks flow into the [continuous copper spire](portfolio/p2.8-spire.png).

| Entrance turret | Clock tower |
| --- | --- |
| ![Rectangular turret with four slopes and arched dormers](portfolio/p2.8-turret.png) | ![Octagonal gallery, red bays, copper hood and clock faces](portfolio/p2.8-clock.png) |
| From (−58, 10, −21) toward (−24, 18, −9), 44° | From (−28, 47, −32) toward (0.57, 47, −23.7), 42° |

![View from the park with a white and green band above plain terracotta](portfolio/p2.8-park.png)

**Park.** The lattice follows the long ridge and leaves the lower slope
plain. The near roof still hides the lower clock tower.

![Raised view of the four courts and the caps along the north frontage](portfolio/p2.8-raised.png)

**Raised 45°.** The hipped corners, pale entrance roof and lanterns are
visible together. All four courts remain open. Tile spacing varies where
the slopes change direction. The junctions and finial heights are estimates.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
See the [retained extract and import instructions](survey/README.md).
