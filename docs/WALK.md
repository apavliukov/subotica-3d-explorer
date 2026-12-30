# City Hall walk

Open the project root in PyCharm. In its Terminal, use `make run` to build and
start the walk.

```sh
make run
```

Open [the local walk](http://127.0.0.1:8080/) in a desktop browser with WebGL 2.
Stop the local server with Ctrl+C in the terminal or the Stop button in PyCharm
if running the Makefile target from the IDE. If port 8080 is busy, use
`make run PORT=8081` and open port 8081 instead.

Use `make serve` to reopen an existing build, or `make build` to test and
regenerate `build/walk/` without starting the server. Use `make run` after changing the
site or survey data, or `make dev` to see site edits without rebuilding. The build runs the
[building import](survey/README.md#import-and-review-the-buildings) and includes
its scene JSON. Building requires Docker and may download pinned images and
dependencies on the first run. Serving requires Python 3. Run `make help` to see
all targets.

- Select **Start walking** or click the scene. Look with the
  mouse and move with **WASD**. **Esc** releases the mouse. **Reset view** returns
  to the starting point on the north side of City Hall.
- Choose the season and the light on the welcome card, or with the button in the
  tool menu that shows both: **Winter** or **Autumn**, and **Noon**, **Golden**
  (low sun), **Dusk** (after sunset) or **Night**. **G** and **T** move on to the
  next one without opening the panel. The walk goes on from the same place. Share
  the current URL to keep the choice.
- Winter starts with snow on the ground. Press **J** or tap the snowflake below
  **Speed** on touch screens to start or stop falling snow. Switching to autumn
  clears the snow and turns snowfall off.
- All lights but noon enable bloom by default. Switch it off in **Settings**
  or use `?time=golden&lens=0` on slower devices.
- Select **Speed** before walking or tap **F** while walking to cycle through
  1× (4 m/s), 2× (8 m/s) and 4× (16 m/s). Reloading restores 1×.
- Press **M** or the map button for the overhead map of the 300 m study
  square, its street network and all four City Hall courtyards. North is up,
  east is right, and an arrow marks the player, who stands still while the map
  is open. **M** again returns to the walk; **Esc** pauses it.
- Press **N** to hide or show the minimap. The settings panel has the same
  switch and `?map=0` starts without it.
- **Shading from buildings** in the settings darkens courtyards, inner corners
  and the foot of walls. It is off by default; `?sky=1` starts with it.
- Walk across streets, burgundy cycleways, paths, plazas and lawns. Buildings,
  fountains, raised beds, solid furniture and the study boundary stop movement.

## Gamepad and Steam Deck

Unfinished: it does not work on a real Steam Deck yet, see
[P6.G](P6_PLAN.md#p6g--gamepad-optional--s).

A gamepad starts the walk without capturing the mouse; press any button to wake it
up. The browser must report the standard mapping. The walk ignores other gamepads,
because their axes come in a different order. The names below follow the Xbox layout.

| Gamepad | Action |
| --- | --- |
| Left stick / right stick | Walk / look |
| `RT` or `LT` held, left stick click | Walk 4× faster |
| `A` | Start walking, or press the focused button |
| `B` | Close the settings or the map |
| `X` / `Y` | Settings / overhead map |
| `LB` / `RB` | Minimap / next time of day |
| Directional pad on the welcome card and in the settings | Move the focus |
| Directional pad up / down / left / right while walking | Sound / return to the start / next season / performance overlay |
| `View` / `Menu` | Key list / pause |

On a Steam Deck, add the browser to Steam as a non-Steam game, open the walk from
there and choose a gamepad layout in the controller settings. With the
Desktop layout the controls act as a mouse and keyboard, so the page sees no gamepad;
the directional pad then walks as arrow keys, and a right click pauses.
Chrome from Flathub also needs access to the controllers:

```sh
flatpak --user override --filesystem=/run/udev:ro com.google.Chrome
```

Browsers may not count a gamepad press as the gesture that sound and full screen
need. If the walk is silent, tap the screen once. Full screen has no gamepad button.

## Scene

The preview uses flat ground and extruded OSM footprints. Street and path widths
use OSM values where present and [documented estimates](survey/README.md#review-street-surfaces)
elsewhere. City Hall's main block uses the 13.2 m estimate from four mapped
floors. The separate tower uses the mapped height of 76 m.

## P1.2 Blue Fountain facade pilot

From the default street view, look to the right of the tower for the main
entrance. The pilot uses the local fieldwork review from December 19. Frame
002 establishes the frontage, frame 005 shows the three entrance arches and
balcony, and frames 006–007 show the adjoining window groups and arcade. The
pilot uses opaque facade relief over the mapped wall. Bays obscured in the
photos use an estimated rhythm. The original photos stay in local fieldwork.

The shared palette covers civic brick, pale trim, gray stone, roof colors and
paving. Frames 054–055 and 074–075 inform the paving. The pilot uses
0.40 × 0.30 m rectangular slabs on mapped stone plazas and paths, and
0.20 × 0.16 m interlocking pavers on mapped stone roads. Sizes and the visual
pattern assignment are estimates. Transitions follow the imported surface
boundaries. The benchmark uses the [P0.6 route](PERFORMANCE.md).

## P1.3 Theatre and library facades

From Liberty Square, face the New Fountain toward the theatre, then turn
toward the library across the square. Both facades use the P1.2 masonry
palette and opaque relief on the imported buildings.

| Landmark | Local fieldwork frames from 2026-12-19 | Visible features |
| --- | --- | --- |
| [National Theatre, way 77810121 v15](survey/buildings.csv) | 046, 048 and 049 | Pale panel cladding, glazed return, and the older frontage with window bays, a cornice and a columned portico. |
| [City Library, way 79469503 v8](survey/buildings.csv) | 051–053, with square context in 047 | Arched windows, contrasting ground floor, central balcony, paired figures and a gable with an arched crest. |

Frame IDs refer to the local `build/fieldwork/city-hall-review/` report.
The oblique theatre frames show the depth only in part, so the portico
proportions and column spacing are visual estimates. The original library figures
were simplified relief. In P1.3 both models used the imported 9 m fallback.
[P3.1c](p3/THEATRE.md#p31c--walk-comparison) replaces the theatre shell
and relief with stepped roofs, upper glazing and a recessed portico.
[P3.2a](p3/LIBRARY.md) raises the library cornice to an estimated 13 m
and adds sculpted atlantes, a projecting balcony, a raised gable and two round dormers.
The facade overlays use edges from the retained OSM snapshot and require
matching object versions and edge coordinates.

## P1.3 City Hall and surrounding windows

The December 19 review supplies the following street views. The relief uses
the P1.2 palette and follows the exterior of relation 21304032 v3.

| View | Frames | Features |
| --- | --- | --- |
| Strossmayerova | 018–021 | Ground-floor arches, paired windows and scalloped pediments |
| Park | 032–033, 038–043 | Pale end bays, stone portal, grille and oval lights |
| Liberty Square | 076–078, 082, 084–085 | Arcade, central door, grouped windows and a green corner canopy |

Frame 033 guides the simplified gallery, clock and spire on relation
21304031 v1. Their proportions and obscured bay counts are visual estimates.
The spire ends at the mapped 76 m. Detailed roof junctions belong to P2.
Local views in `build/p1.3/hall-views.jpg` include the full skyline from
both sides of City Hall.

The scene batches repeated windows with the surrounding walls. A bay gets
windows when a point one meter outside its center is walkable. On this
snapshot 44 of 75 surrounding buildings qualify. Known floor counts set
the rows. Otherwise the model estimates a row per 3.3 m of scene height.
These visual estimates stay in the renderer.

## P1.4 Fountains and street furniture

The Blue Fountain (`way/470321158` v5) is northwest of City Hall. Its
open-season model evens out the hand-traced basin outline: the basin is
symmetric about both axes, keeps the mapped size and has a rim of equal
width. The raised bowls share their centres with its round ends. The local December 19
report records the winter cover in frames 086–087. The
[municipal aerial](https://subotica.ls.gov.rs/web/wp-content/uploads/2020/07/10-1.jpg)
and [operating view](https://subotica.ls.gov.rs/web/wp-content/uploads/2020/07/12-2.jpg)
show the stepped bowls, blue ceramic and the tall centre jet.

The New Fountain (`way/1088742036` v5) is on Liberty Square by the theatre.
Its paved pad follows the mapped outline and uses the P1.2 paving pattern.
The fieldwork report's opening-day reference describes 61 central nozzles
in five rings and 16 outer arc jets. The model estimates the ring spacing,
the distribution within the five rings and the jet heights. Both fountains
show a fixed operating pose. The imported walking area still excludes both
fountain footprints, including the New Fountain's flush pad.

Benches and the Liberty Square trees use selected mapped nodes. Frames 045,
060, 067 and 086–087 inform the slatted benches, single and triple lanterns
and tree surrounds. Furniture dimensions, orientations and the placement
of the lamps and park trees are visual estimates. Solid furniture stops
movement at its footprint.
Four more lamp types follow the owner's frames. Single lanterns line both
sides of Korzo (060, 067, 097–098) and stand in side streets (058, 092, 107,
118 and 144). A lamp with five lanterns stands on each side of the main entrance
(005–007). Tall posts with two hanging shades follow the park front of City
Hall and the bank opposite (028–029, 031), and the tall post in 012 marks
Strossmayerova. Frame 010 shows a tall lamp beside the entrance wing. D06
shows a single curved arm facing the square. Both wings use this form. The
GPS tags give the camera position only, so exact points, spacing and
dimensions are estimates. So are the lamps in streets without a clear frame.
Street and raised views are under `build/p1.4/`.
