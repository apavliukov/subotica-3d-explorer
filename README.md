# Subotica 3D Explorer

A first-person walk around City Hall in Subotica, Serbia, in the browser.
The 300 × 300 m square around City Hall is built from OpenStreetMap data and
refined from photos taken on field walks in December 2026.

[Open the walk](https://subotica.pavliukov.com/) ·
[Hear the square on a map](https://subotica.pavliukov.com/sound) ·
[How it was built](https://pavliukov.com/projects/ai-first-3d-city/)

![City Hall at golden hour](docs/p6/time-golden.jpg)

| Noon | Dusk |
| --- | --- |
| ![Noon](docs/p6/time-noon.jpg) | ![Dusk](docs/p6/time-dusk.jpg) |

## What is in the walk

- 79 buildings from a pinned OSM extract, with real footprints, City Hall's
  four courtyards, and heights from OSM or counted floors on site.
- City Hall with its tower, clock, gallery, spire and patterned roof; the
  theatre, the library and the surrounding facades modeled from field photos.
- Streets, sidewalks, squares, gardens, both fountains with moving water,
  lamps, benches, bollards and the Jovan Nenad monument.
- Twelve pedestrians, two cyclists and twelve pigeons that scatter when you
  approach. Wind moves the trees, falling leaves and the flag above the entrance.
  Use `?life=0` to disable the living square for comparison.
- An opening camera flight, a positioned soundscape (fountains, clock,
  birds, footsteps), and four times of day: noon, golden hour, dusk and
  night.
- Collisions with walls, fences and closed gates, a minimap, an overhead
  view, and a touch layout with a joystick for phones.

The look is stylized on purpose: geographically accurate, not photorealistic.

## Controls

| Input | Action |
| --- | --- |
| Mouse | Look around (click **Start walking** to capture the mouse) |
| `W` `A` `S` `D` or arrows | Walk |
| `Caps Lock` | Walk 4× faster |
| `Tab` | Open or close the tool menu |
| `T` | Next time of day |
| `C` | Open or close photo mode |
| `M` | Open or close the overhead map |
| `N` | Show or hide the minimap |
| `V` / `F` | Sound / full screen |
| `R` | Return to the start |
| `H` | Show or hide the key list |
| `Esc` or right click | Pause |

On a phone, drag on the left half to walk and on the right half to look.

The camera button in the tool menu freezes the square. Drag to frame the
shot, adjust the field of view and light, then save a PNG. The thirds grid
stays out of the image. Closing photo mode restores the walking field of view
and keeps the chosen direction and light.

The walk opens in winter at golden hour. Combine `?season=autumn` with
`&time=noon`, `&time=dusk` or `&time=night` to change both independently. Add `&mute=1`
to start with sound off.

## Place map

The sound page and `/places.html` share a north-up plan of the same 300 m
square. The minimap and the overhead view (**M**) are drawn separately. Select a numbered marker on the
places page to review its text in any interface language. Each text links to
the article behind its dates and names (`site/src/ui/places.js`). The round
flag is the same language menu as on the welcome card.

A wooden information sign stands by each of the six places. Aim at the brass
**ⓘ** to see the name of the place. Click or tap it for a card with the story
and a link to its source. The overhead view marks and
names the signs, with north, a scale bar and the size of the area. Photo mode hides the signs. Their positions and
texts are in `site/src/ui/places.js`.

## Finds map

Open `/finds.html` to see where the walk's local finds are, with a picture of
each. The circle shows how close a visitor must come for a find to move. The
walk itself does not mark, name or count the finds. After a find changes, run
`node scripts/find-pictures.mjs` in `site/` to retake the pictures; add ids such
as `busker cat` to retake only those.

## Sound map

The [sound page](https://subotica.pavliukov.com/sound) plays the walk's
soundscape on a plan of the streets, without the 3D scene. Move the listener to
hear the fountains fade with distance, and strike the tower bell. Circles show
how far each fountain is heard. Water, steps and bells are short generated
samples, with Web Audio synthesis as a fallback. In development the same page,
at `/sound.html`, is where the sound is tuned.

## How it is built

```text
Pinned OSM extract + field survey register
  └─ Python import (pyproj, Shapely) ─→ scene.json
       └─ Three.js client, Node tests, Vite build ─→ static site
            └─ Cloudflare Workers Static Assets ─→ browser
```

- **Data.** A filtered OSM snapshot from 2026-12-18 is kept in the repository
  with its checksum, so every build uses the same input. A survey register
  adds floor counts and observations from the field walks.
- **Import.** Python projects coordinates to meters, assembles polygons,
  keeps courtyard holes, builds street and plaza surfaces without overlaps
  and writes one `scene.json`. A change in the baseline stops the build.
- **Client.** Plain JavaScript on Three.js. Facades, roofs and street
  furniture are generated in code; the walk renders on demand and adapts its
  resolution to hold 30 FPS on an integrated laptop GPU.
- **Blender.** Tried and measured, not shipped. A pilot rebuilt the Korzo
  corner roof caps as a Blender mesh exported to GLB and compared it with the
  procedural version from the same street cameras. The difference was barely
  visible at street scale, so the procedural caps stayed and the walk needs no
  model loader. The City Hall tower is procedural for the same reason. The
  [pilot scripts](assets/korzo/) and the
  [comparison](docs/p3/FRONTAGES.md#korzo-corner-roof) are kept for unique
  ornament that rules cannot describe.
- **Delivery.** Docker builds the site, GitHub Actions checks and deploys it
  to Cloudflare, a scheduled job probes the public page every 15 minutes, and
  client errors go to a small Worker endpoint.

See [Architecture](docs/ARCHITECTURE.md), [Data sources](docs/DATA_SOURCES.md),
[Performance audits and roadmap](docs/performance/README.md) and [Deployment](docs/DEPLOYMENT.md).

## How AI was used

The project was developed with AI coding agents: OpenAI Codex (GPT-6.3 Astra
for design decisions) as the main agent, and Claude Code for separate
modules. The agents wrote most of the code, the import pipeline and the
documentation under human review, and helped read field photos: window
rhythm, colors, roof forms and ornament, which were then modeled in code.

- **No AI at runtime.** The walk makes no model requests; everything it
  shows is generated deterministically from the data and the code.
- **Facts and assumptions stay apart.** Geometry and positions come from OSM.
  Every floor count and height records its origin: OSM, observed on site, or
  estimated with the rule used. Field observations carry their date and source in the
  [survey register](docs/survey/buildings.csv). Details read from photos are
  checked against the photos from the same viewpoint before they land.
- **Cost.** Development ran on an existing subscription; no API calls were
  made, so the incremental AI cost is $0. The
  [cost estimate](docs/COST_ESTIMATE.md) sets the caching and spending rules
  for any future API use.

## Run it locally

Requirements: Docker, GNU Make and Python 3.

```sh
make build      # test and build the production site into build/walk/
make lint       # lint, type-check and format-check the client
make run        # build in Docker and serve at http://127.0.0.1:8080/, without tests
make verify     # check the snapshot, rebuild the scene, run tests and HTTP checks
make help       # all targets
```

For development with hot reload (Node.js 24, pnpm through Corepack):

```sh
make dev        # http://127.0.0.1:8080/, the same port as make run
```

It generates the scene and installs the packages when their inputs changed.
CSS edits apply in place; JavaScript and HTML edits reload the page and keep
the walking position and look direction. Reloading by hand returns to the
start, as **R** does, and shows the loading poster like a visit. After
a change to the survey data or the import scripts the server regenerates the
scene, and the page offers to reload when it is ready.

`pnpm install` also installs the lefthook pre-commit hook, which runs ESLint
and Prettier on staged files. `pnpm lint`, `pnpm format:check` and `pnpm test`
check the whole client; the tests read `build/import/scene.json`.
`pnpm scene-hash` prints a hash of every mesh the client builds; compare it
before and after a refactor that should leave the walk unchanged.

`make posters` photographs the first frame at each time of day, and the map,
in local Chrome; the page shows these images while the scene loads. When the
tests say the posters are out of date, run it and commit
`site/src/assets/posters/` and `site/public/social-preview.jpg`. It needs Playwright, by default from a global
`@playwright/cli`.

## Repository

| Path | Contents |
| --- | --- |
| `scripts/` | Python import of buildings and surfaces, snapshot and HTTP checks |
| `site/` | Three.js client, tests and the Cloudflare Worker |
| `docs/survey/` | OSM snapshot, building register and selection rules |
| `docs/` | Architecture, data sources, fieldwork, plans and phase records |
| `docs/adr/` | Decisions that shaped the project, and why |
| `GLOSSARY.md` | Terms used in the code and documentation |

## License

Code is under the [MIT License](LICENSE). Map data
© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright),
available under the [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
