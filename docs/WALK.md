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

Use `make serve` to reopen an existing build, or `make build` to regenerate
`build/walk/` without starting the server. Use `make run` after changing the
site or survey data. The build runs the
[building import](survey/README.md#import-and-review-the-buildings) and includes
its scene JSON. Building requires Docker and may download pinned images and
dependencies on the first run. Serving requires Python 3. Run `make help` to see
all targets.

- In **Street view**, select **Start walking** or click the scene. Look with the
  mouse and move with **WASD**. **Esc** releases the mouse. **Reset view** returns
  to the starting point on the north side of City Hall.
- Switch to **Overhead** to see the 300 m study square, its street network and
  all four City Hall courtyards. North is up and east is right.
- Follow the mapped streets, paths and plazas. Buildings, fountain basins and
  the edges of the connected walking area stop movement. The area reaches all
  four sides of the study square.

The preview uses flat ground and extruded OSM footprints. Street and path widths
use OSM values where present and [documented estimates](survey/README.md#review-street-surfaces)
elsewhere. City Hall's main block uses
the 13.2 m estimate from four mapped floors. The separate tower uses the mapped
height of 76 m. The roofs and walls show the surveyed volumes.
