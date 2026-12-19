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

Stages one to three have no separate browser builds in Git. Caption new
images of those stages as reconstructions. Capture the textured P1 scene
from the same views as a later comparison with stage four.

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

## Stage four reference frames

Captured in Chrome 159 on the Intel UHD 620 during the P0.6 benchmark. The scene
SHA-256 was
`d192af4694ef2aedbc2c6f328247494f363eae9f3e06f7cec746802cc4eea59a`.
The release adds data download links to the footer.

![P0.6 default street view](portfolio/p0.6-street.png)

![P0.6 north-up overhead view](portfolio/p0.6-overhead.png)
