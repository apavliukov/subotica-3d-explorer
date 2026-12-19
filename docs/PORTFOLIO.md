# Subotica Explorer portfolio case study

The first public release closes P0 with the untextured walk. Preserve it as
stage four before starting the visual work. The portfolio can use the images
and story independently of the interactive walk.

| Stage | What the image should show | Status |
| --- | --- | --- |
| 1. Walking prototype | Two simple ground planes, a camera at walking height and room to test movement | Reconstruction based on the original prototype description |
| 2. Building volumes | Simple extrusions, City Hall's main block and a separate tower | Reconstruction using the retained scene geometry |
| 3. Streets and square | Road and path surfaces, paved squares and fountain footprints | Reconstruction with the street and plaza geometry enabled |
| 4. First public walk | The complete untextured route, with the minimap, City Hall courtyards and the overhead view | Captured from the P0.6 build before publication |
| 5. Textured walk | Landmark facades, paving, fountains and street furniture | Captured from the P1.5 production build |

Stages one to three have no separate browser builds in Git. Caption new
images of those stages as reconstructions. Stage five uses the same cameras as stage four.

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

## Stage four and five comparison

Both stages are direct Chrome 159 captures on Intel UHD 620 at 1280×720
and DPR 1. The P0.6 reference frames predate the release footer links.
The [P1.5 benchmark](PERFORMANCE.md#p15-textured-walk) used build `8612a64`.
Both builds served the same scene SHA-256
`d192af4694ef2aedbc2c6f328247494f363eae9f3e06f7cec746802cc4eea59a`.

| Stage four · P0.6 | Stage five · P1.5 |
| --- | --- |
| ![P0.6 street view from the City Hall start](portfolio/p0.6-street.png) | ![P1.5 street view from the City Hall start](portfolio/p1.5-street.png) |
| ![P0.6 north-up overhead view](portfolio/p0.6-overhead.png) | ![P1.5 north-up overhead view](portfolio/p1.5-overhead.png) |
