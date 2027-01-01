# Subotica 3D Explorer architecture

The [public walk](https://subotica.pavliukov.com/) renders in the browser.
Python prepares the map at build time. Cloudflare serves the static files
and runs a small Worker for client error reports. The walk needs no database,
live OSM requests or browser API keys. It can run without the reporting endpoint.

## Data flow

```text
Pinned OSM extract + survey register + selection rules
  └─ Python import ─┬─ quality-report.json and overhead.svg (local review)
                   └─ scene.json + client source + public files
                        └─ Node tests and Vite build → build/walk/

Cloudflare Workers Static Assets ── HTML, JS, CSS, scene.json ──→ Browser
Cloudflare Workers Static Assets ←── scheduled HTTP checks ───── GitHub Actions
Browser ── POST /client-error ──→ Worker ── validated events ──→ Workers Logs
```

## Data preparation

The [snapshot check](survey/README.md#check-the-retained-snapshot) verifies
the retained OSM extract against its recorded checksum. Refresh the snapshot
separately from the build. Preserve the [source metadata](DATA_SOURCES.md)
and [field observations](FIELDWORK.md) when reviewing coverage changes.

The [Python import](../scripts/import_buildings.py) joins the survey register
to OSM objects by type and ID. It reads local inputs, projects coordinates
with pyproj and uses Shapely for polygon operations. The December 18, 2026
baseline contains 97 parent buildings. The [selection rules](survey/SELECTION.md)
and the importer's explicit omissions leave 79 in the scene, including the
[Korzo theatre wing](p5/REAR.md#theatre-photo-check). The other 18
remain in the inventory with reasons for review. A baseline mismatch stops
the build.

- Keep complete footprints for buildings that intersect the study square.
  City Hall has four courtyard holes and two parts. The import checks part
  coverage against the parent. The browser draws the parts in place of the
  parent to avoid overlapping walls.
- Use a valid OSM height first, converting feet to meters where necessary.
  Otherwise estimate 3.3 m per floor, preferring observed floor counts over
  OSM levels. Use 9 m when neither count is available. Preserve the origin
  and rule for each height. City Hall's parent has no height of its own.
- The [surface import](../scripts/osm_surfaces.py) buffers road centerlines,
  clips surfaces to the square and resolves overlaps with mapped plazas and
  buildings. It subtracts visible buildings, fountain footprints, raised beds
  and seats on [Liberty Square](p5/README.md#december-21-walk-priorities),
  and fenced garden lawns from the square, reserves clearance
  for the 0.3 m player radius and keeps the component reachable from spawn.

The importer and street furniture share the [Трг републике section](../site/src/environment/promenade.json).
Distances start at the house wall except for the lawn band and trunks, which
follow the rail when the width changes. The fountain court and the cut beside
Bíró stay fixed. The northern tree pits have their own instance scales so
lower crowns along the opening flight keep the same paving clearance.

`make import` writes `scene.json`, `quality-report.json` and `overhead.svg`
to `build/import/`. Only the scene enters the site build. Survey notes and
review decisions stay out of the public building records. The footer links
to the scene, the sanitized OSM extract and the source license.

## Python to browser contract

The client checks the schema version, units and axes before building the
scene. Schema 3 uses meters relative to `center_utm` in EPSG:32634. A point
`[east, south]` maps to Three.js X and Z, with Y pointing up.

| Fields in `scene.json` | Purpose |
| --- | --- |
| `source_sha256`, `attribution` | Identify the source snapshot and its license. |
| `bounds`, `spawn`, `player_radius_m` | Define the study area, starting position and player clearance. |
| `buildings`, `building_parts` | Carry OSM identities, tags, levels, heights and polygon rings with holes. Each part identifies its parent. |
| `surfaces` | Group polygons by kind and material with their source OSM keys. |
| `parking_bays` | Estimated south parking centres `x`, `z` in metres, `length_m`, `width_m` and `yaw` in radians. A model facing local +Z points along `(sin(yaw), cos(yaw))` in the XZ plane after rotation about +Y. |
| `street_frontage` | Identify street-facing walls for window placement independently of movement. |
| `walkable` | Constrain the player's center to the connected polygon computed during import. |

## Browser runtime

[main.js](../site/src/main.js) fetches the scene and draws the orientation
map before requesting WebGL 2. If WebGL 2 is unavailable, the map and the
welcome card stay visible, with an explanation in place of the card's buttons.
Googlebot renders the page this way, so the card must keep its text. The walking and overhead cameras share one
[Three.js scene](../site/src/world.js).

The client extrudes footprints and merges surrounding walls, roofs and
window relief into a mesh with vertex colors. It builds the [City Hall
facade, tower and roof](CITY_HALL_MODEL.md), [theatre](p3/THEATRE.md),
[library details](p3/LIBRARY.md) and fountains procedurally. Repeated benches,
lamps and trees use instanced geometry. A change to these models can alter
the walk while leaving the scene hash unchanged.

The [walking controls](WALK.md) use pointer lock and WASD at an eye height
of 1.65 m. Movement is subdivided to slide along obstacles. Collision checks
combine the imported walking polygon with furniture placed by the client.
Camera movement, view changes, reset and resize request new frames. An idle
view retains the last frame. See the [performance measurements](PERFORMANCE.md).

### Sky and clouds

[clouds.js](../site/src/render/clouds.js) paints the clouds into a texture, and a
dome around the camera shows them over the gradient of `daylight.js`. Two textures
take turns, so the clouds drift and change while the walk draws frames.
Reflections use the plain gradient. The clouds thin out toward the horizon, which
keeps the fog color, and behind the City Hall tower.

`SKIES` holds five kinds of sky. Each load and each change of the time of day picks
another one at random; `?clouds=mixed`, `cirrus`, `cumulus`, `mackerel` or `broken`
fixes one. Posters use `mixed`.

### Seasons

[season.js](../site/src/environment/season.js) holds the season of the walk as one
value. A seasonal part of the scene subscribes with a function that builds it for a
season and returns how to remove it; a part that only switches something returns
nothing. On a change every part first frees what it built, and only then the new season
is built, so one season at a time takes memory. `main.js` then redraws the kept sun
shadows behind the same fade as a change of light. During an active walk a pending frame supplies the old picture for the fade before WebGL discards it.
A season change alone draws the
normal view. Repeating the whole warm-up would upload the hidden season again.

The falling leaves have their own instanced material. In winter, after the warm-up
frame, the walk asks the renderer to compile it against the current scene and output
target. This needs no extra frame. Removing the leaves frees their buffers but keeps
the material, so later autumns reuse its program. See the [switch measurements](performance/audits/2026-12-31-season-pause/README.md).

The garden trees, crowns, falling leaves, snow and both fountains follow it. Winter enables the
cover shader on opaque Lambert and Standard materials. Set `material.userData.snowless`
on a separate material for exceptions such as signs, people, flags and water. Two
rules for new parts:

- Build with shared materials where possible. A material created after the start misses
  the sky shading, which prepares the materials it finds in the scene once.
- Pose everything while building it. Photo mode draws a new season without an animated
  frame.

`SEASONS` in `presets.js` lists the seasons that the interface and the link offer.

A mesh with shaders of its own joins the scene at the start and only switches `visible`,
as the fountains do. Set `mesh.userData.seasonal`: the warm-up frame then compiles its
shaders while it waits, and the sky shading, one volume for the whole year, leaves it out.
Call `geometry.dispose()` when hiding it, to free its GPU memory. `standInWinter` in
[seasonal-parts.js](../site/src/environment/seasonal-parts.js) does all this for winter
meshes and, if asked, puts them in the way.

#### Seasonal obstacles

[seasonal-obstacles.js](../site/src/environment/seasonal-obstacles.js) holds what blocks the
way in one season only. `main.js` creates one list next to the season and passes both to
`createWorld`. A part adds a check and returns the removal as its clean-up:

```js
season.subscribe((name) => {
    if (name !== 'winter') return;
    return obstacles.add((x, z, clearance) => hitsStall(x, z, clearance));
});
```

After a change `stepAside` moves a visitor who now stands inside something to the nearest
free place. Walkers, riders, pigeons and finds follow fixed routes that no check moves, so
keep new things off those routes; `fountain-tent.test.js` shows how to test that.

#### Winter fair

[The stall list](../site/src/environment/winter-fair-layout.js) is shared by the snow bake and
the lazy fair. Keep one entry per map number. Stations run east along the facade. The two
rows face each other, with backs 5.1 m from the house or 1 m from the lawn rail. The wall,
rotation and rail follow the shared promenade section. Width, depth and full height are in
metres. These boxes block the body only. Add separate rectangles for projecting counters
and hitches when those parts are built.

The body builder contract is `buildBody(stall) => DetailPart[]`. Replace the grey builder
in [winter-fair.js](../site/src/environment/winter-fair.js) with an import from
`winter-fair-bodies.js`. Each pair is a fresh BufferGeometry and a colour for
`detailGeometry`. Build in local metres, origin at the ground centre of the body, +y up,
+z towards the customer, +x to the customer's right. Reverse the depth sign of the
[kit drawings](v1.4/STALLS.md). The caller rotates by `turn` radians about y, translates to
`(x, 0, z)` and merges across stalls by shared material. Keep other materials in separate
batches and moving parts out of the static geometry.

After the first frame the fair subscribes to the current season. Five bodies per frame
build off scene. Install the batch and obstacles together, check the visitor again and
refresh shadows. Leaving winter cancels pending work, unregisters collisions and disposes
the merged geometry. The initial load joins the photo readiness check.

The snow bake uses temporary horizontal roof planes even on an autumn start. The green
channel of the intermediate roof target carries their height through the erosion pass
that would otherwise shrink the shelter. The final cover uses the higher of that height
and the eroded city cover. Replace the planes with matching roof surfaces when adding
slopes and overhangs so that lower roof edges still receive snow.

#### Fountains in winter

[fountain-tent.js](../site/src/environment/fountain-tent.js) covers the Blue Fountain with a
closed white tent, 30.4 m long, 8.1 m wide and 3.2 m high, with a low vault over each side
pool. The size is fitted to field frames 086 and 087 and can be off by about 10%.

The New Fountain is a dry pad.
[winter-new-fountain.js](../site/src/environment/winter-new-fountain.js) puts nine jets of metal
frame and diodes on it, 4.65 m high, and three tinsel swans on a frame between the benches,
fitted to field frames D48–D51 with the same tolerance. Their colours at night are a guess. Water is neither drawn nor heard in winter, and its recording
downloads when it first runs.

#### Glowing decorations

[glow.js](../site/src/kit/glow.js) makes strings of diodes and other shapes that shine after
sunset. No Three.js light is involved. Each part names its day colour and, if it shines, its
light as linear red, green and blue up to 2:

```js
const strings = [[[0, 0, 0], [0, 2, 0]]];
const mesh = new Mesh(
    glowGeometry([
        [wireGeometry(strings, 0.004), '#a3a8a6', [0.2, 0.18, 0.13]],
        [diodeGeometry(strings, { spacing: 0.11, radius: 0.011 }), '#f1eedd', [2, 1.75, 1.3]],
    ]),
    glowMaterial,
);
```

`glowGeometry` stores the light in the `nightLight` attribute that windows and lanterns use, so
`evening-lights.js` switches it on with them. Use `glowMaterial` for every such mesh: one
shader serves them all, and snow stays off. A faint light on the wire holds the shape together
from far away, where single diodes are smaller than a pixel. The parts do not light the
ground. Add the mesh to the scene before the evening lights are prepared, hidden if its season
has not come.

`warmWhite` and `coolWhite` are the two lights that the owner approved, and `dimmed` makes a
fainter one.

#### Wire and diode decorations

[winter-lights.js](../site/src/environment/winter-lights.js) adds what hangs or stands around City
Hall in winter. All of it is fitted to field frames with a tolerance of about 10%:

- [winter-deer.js](../site/src/environment/winter-deer.js): a stag 5.8 m tall and a fawn of 2.2 m with
  a red nose on the north lawn. They need no obstacle, because the lawn is closed all year.
- [winter-tubes.js](../site/src/environment/winter-tubes.js): a snowflake on both facade lamps, stars on
  six other lamps and "2027" between two trees north of the kiosks. They hang above 2.4 m.
  The photos show stars near these six places, but not always on the very lamp. "2027" hangs about 7 m
  nearer to the kiosks than in the photo, because its ropes reach trees that the scene has. Its
  tubes are thicker than the real ones, so that the digits hold together from Liberty Square.

`main.js` downloads this module beside the main bundle, which has no room for it under the start-up
limit, and adds the meshes before the evening lights and the snow prepare the scene. If the
download fails, the walk starts without the decorations.

### Sky shading

An optional setting: walls and ground that see less of the sky receive less of
its light. The Vite plugin in [vite.config.js](../site/vite.config.js) builds
the same scene in Node and [bake-sky.mjs](../site/scripts/bake-sky.mjs) measures how much sky
each point sees: a grid of 1 m cells and 12 levels 2 m apart, 340 m square,
from a height field of everything but instanced furniture. The build emits it
as a gzip file, `sky-volume-<hash>.bin` (284 KB). The dev server bakes it on
request and again after an edit.

[sky-shading.js](../site/src/render/sky-shading.js) makes the opaque lit
materials read that volume and dim ambient light and reflections; direct sun
is unchanged. The height field has no overhangs, so the ground below an arcade
reads as the inside of the building.

The shading is off by default, to keep GPU time for detail on City Hall. `?sky=1`
or the settings panel turns it on; only then does the browser download the
file. Without the file the walk runs unshaded, and the loading posters never
show the shading.

### Lazy models

A heavy model that the first frame cannot show does not belong in the main bundle.
[lazy-models.js](../site/src/render/lazy-models.js) lists such models and loads them
with a dynamic `import()` one after another, once the first frame is drawn. The library
[sculptures](p3/LIBRARY.md) load alongside the seasonal fair. A test keeps the code that the start
waits for under 275 KB with gzip.

- A model names its parent object. Without the parent, for example after an OSM edit
  unpins the building, nothing downloads. After a failed download the walk goes on
  without the model.
- `world.js`, the evening lights and other parts prepare the scene once, at the start. A
  lazy model must bring what they add to a vertex: `applyFinishes` and `nightLight`.
  Changes to a shared material reach it by themselves.
- The sun shadows are kept between frames, so they are redrawn when a model arrives.
- Once loaded, the model draws at any distance.
- The profiler waits for every model before it records, and a photo waits up to three seconds.

### Loading posters

While the scene loads, the page shows a photograph of its first frame for the
time of day in the link, and one of the map. The live scene fades in over it.
The vertical field of view is fixed, so one wide image, cropped at the sides,
matches any window up to 2.4:1. The opening flight (`?intro=1`) has no poster.

`make posters` takes them and stores a fingerprint beside them: the SHA-256 of
`scene.json` and of the minified bundle of the code that draws the first frame
([first-frame.mjs](../site/scripts/first-frame.mjs)). A client test compares
it with the current code, so `make test`, `make build` and CI fail before a
release with stale posters. Comments, formatting and interface code do not
change the fingerprint; a refactor or an update of Three.js or Vite can, even
if the picture stays the same. Code that affects the first frame belongs in
the modules listed there, not in `main.js`.

The same command takes `site/public/social-preview.jpg`, the 1200×630 picture
in the Open Graph tags, from a point where the whole tower fits.

### Client modules

`site/src/main.js` wires the page, cameras and controls; `world.js` assembles
the scene and its collision checks. The other modules sit in five folders.
`main.js` and `world.js` import from all of them; the rest import from their
own folder and `kit/`, apart from three links: the minimap reads the street
row passages, and the Hausbrandt facade and the street furniture share the
café terrace. Tests in `site/test/` follow the same folders.

| Folder | Contents |
| --- | --- |
| `kit/` | Shared building blocks: materials and textures, merged detail meshes, facade relief, balconies, and the pinned-footprint check. |
| `buildings/` | One module per modeled building or frontage row. `landmark-facades.js` lists their facade builders. |
| `environment/` | Street furniture, gardens, monuments, fountains, water and the soundscape. |
| `render/` | Daylight, clouds, sky shading, postprocessing, adaptive resolution, warm-up, lazy models, camera flight and the animation clock. |
| `ui/` | Settings panel and presets, minimap, performance overlay, touch and gamepad controls. |

A building module models one surveyed OSM footprint. Its builder takes a scene
building and returns null unless `pinnedRing` from `kit/pinned-footprint.js`
confirms the id, version, height and outline it was surveyed against, so an
upstream OSM edit falls back to the plain extrusion instead of a misplaced
facade. At most one builder accepts a building. To add a building, write its
module and add its builder to `landmark-facades.js`.

### Map page

`site/map.html` shows the sounds, places and scenes of the walk as layers of one
plan, without the 3D scene. The layers in `site/src/map/` read the lists of the
walk itself. See [map page](MAP_PAGE.md) before changing it or those lists.

The sounds layer shows how far each source is heard and its level at the
listener, and triggers the bell, the landing chime and the footsteps. Use it
with `make dev` to tune the sound, at `/map.html?layer=sounds`.

The fountains, footsteps and bells play `SAMPLES` from
`site/src/assets/sound/`, about 280 kB of generated recordings that download
only once sound is on. Synthesized versions of the same sources play until
they arrive, or if they fail to. The city bed and birds are always synthesized.
[Sound samples](SOUND.md) records their origin and open questions.

The sounds layer also plays `WEDDING_BAND`, a synthesized 8.77-second loop in
`site/src/assets/sound/`. The file downloads only once sound is on. In the walk
the band plays by day, beside the newlyweds at City Hall. `finds/band-turns.js`
gives it turns: the tune twice, 18 s, then as long a rest, first at the start of
the walk. The players stand still in between. While the music is heard, its
time leads the players; with the sound off they follow the same schedule in
silence. `bandBeat` turns the time into the drum strokes measured from the
file, `WEDDING_BAND.strokes`, and `perform` in `finds/wedding.js` moves the
sticks by them. The map page never calls `setBand`, so there the tune loops.

`vite.map.config.js` builds the page after the walk, so that the two share
no chunks and the walk stays in one bundle. `frame-ancestors` in
`site/public/_headers` lets pavliukov.com, and no other site, embed the pages
of the walk. [Links and frames](MAP_PAGE.md#links-and-frames) describes the page
inside a frame.

### Types

TypeScript checks the client's JavaScript (`checkJs`) through JSDoc
annotations: `pnpm typecheck` runs it, and so do the pre-commit hook and CI.
`site/src/types.d.ts` describes the scene records. Every file is checked
except the two Playwright benchmarks in `site/scripts/`, whose page code
TypeScript cannot see.

`strictNullChecks` is on; full `strict` is not. Client code handles a missing
value where it can occur, such as City Hall's null `height_m`. Tests unwrap
lookups with `must()` from `site/test/must.js`, which fails the test on null.

Point data stays `number[]`, because
TypeScript reads literals and the scene JSON that way; helpers take
`readonly number[]` instead of demanding `[x, z]` tuples. Facade code shares
the `Draw`, `Rectangle`, `Polygon` and `Frontage` types from
`kit/facade-relief.js`; a builder returns a `Facade` and is listed as a
`FacadeBuilder` in `landmark-facades.js`. Each module with per-building data
describes its record (`Row`, `Front`, `Junction`) and types its `Map` with it.
An arrow that destructures a point, such as `([x, z]) => …`, takes a
`@param {readonly number[]}` tag.

## Build and deployment

The [Dockerfile](../Dockerfile) pins the Python and Node base images.
Python installs dependencies with hashes and Node uses
`pnpm install --frozen-lockfile`.
[CI](../.github/workflows/ci.yml) runs `make lint` (ESLint, the type check and
a Prettier check on the client, in Docker), then `make deploy-dry-run` on pull requests
and pushes to `main` and `release/**`, and on version tags.

1. `make build` generates the scene, runs Node tests against it and builds
   the Vite client in a fresh directory, all in Docker. A successful build
   replaces `build/walk/`. `make run` skips the tests.
2. Verification compares the packaged scene with an independent import,
   checks the headers and OSM download, enforces asset limits and serves
   the build locally for the [HTTP probe](../scripts/check_walk_http.py).
   Wrangler validates the Worker and assets without publishing.
3. On a version tag such as `v1.1.0` with `DEPLOY_PRODUCTION=true`, Wrangler deploys
   [site/worker.js](../site/worker.js) and the verified assets using
   [wrangler.json](../wrangler.json). Matching files are served directly.
   Fingerprinted JS and CSS can be cached for a year. The page and scene
   use default revalidation.
4. `make check-live` checks the public JS and CSS references and file bytes
   against the release build and compares the scene SHA-256. A mismatch
   fails the job after publication. Recovery is manual. See the
   [deployment and rollback instructions](DEPLOYMENT.md).

## Availability and client errors

[Public walk availability](../.github/workflows/uptime.yml) runs the HTTP
probe with `--uptime` every 15 minutes or on manual dispatch. It checks the
page, attribution, linked JS and CSS, response types and nonempty scene
geometry without a local build. The workflow retries twice at ten-second intervals. A
third failure marks the run as failed. Alerts depend on GitHub Actions notification
settings. The probe cannot verify rendering or interaction.

The [browser monitor](../site/src/monitor.js) runs only in production builds
on `subotica.pavliukov.com`. It reports scene loading and initialization
failures, missing or lost WebGL contexts, runtime errors from the entry
bundle and unhandled promise rejections. It sends at most one report per
kind per page load. A failed report does not interrupt the walk. If the
entry script never loads, it cannot report the failure.

The Worker accepts `POST /client-error` with a matching origin and validates
the error kind, bundle filename and line/column headers. Only runtime errors
include a source position. The client omits cookies, page paths, exception
text and stacks. Accepted reports produce a structured `walk-client-error`
event in Workers Logs and an HTTP 204 response. Origin checks do not
authenticate reports. Cloudflare controls retention and request metadata.
See the [monitoring runbook](DEPLOYMENT.md#monitoring) for verification.
