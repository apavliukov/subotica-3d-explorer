# Subotica 3D Explorer architecture

**MVP recommendation, 2026-12-18.** The application is still in discovery. The [survey inventory](DATA_SOURCES.md) fits a static site. Think of the Python stage as an Artisan command that prepares page data ahead of time. Visitors only need static files. No running backend, database, queue or browser API keys are required.

## Data flow

```text
Pinned OSM XML + field observations + approved route + manual selection
                ↓ Python in Docker
       scene.json + quality report
                ↓ site build
HTML + CSS + JS with Three.js + data + licenses
                ↓ GitHub Pages
      Browser builds the scene once
```

### 1. Prepare data locally

[Model and skill choices](WORKFLOW.md) · [Survey fields and sample JSON](FIELDWORK.md)

- Run the [local snapshot check](survey/README.md#check-the-retained-snapshot) and
  [building import](survey/README.md#import-and-review-the-buildings). The building
  scene, inventory report and overhead view are generated under `build/import/`.
- Refresh sources separately. Keep the sanitized snapshot in Git with its hash, boundary, date and license. Read only local inputs during processing. Review coverage changes on refresh.
- Use the Python standard library for XML and JSON, pyproj for metric coordinates and Shapely for rings, intersections and path widths. Defer GeoPandas, PostGIS and a map server.
- Retain complete intersecting buildings in the inventory. Cap walking at the square boundary to avoid slicing through outer walls. Buffer road centerlines into strips, clip roads to the boundary, merge like surfaces and remove overlaps with buildings and explicit plazas. Prioritize mapped polygons and report conflicts.
- Apply the [scene selection rules](survey/SELECTION.md) using the approved route, OSM geometry and manual decisions. Emit the selected buildings in scene.json and list pending decisions with reasons in the quality report. Retain snapshots and route revisions referenced by manual decisions for comparison after updates.
- Render only parts where they cover the parent without overlap. Handle uncovered remainders separately or flag for review before release. Use the parent for collisions and preserve courtyard holes.
- Normalize valid height units first. Otherwise estimate 3.3 m per floor or fall back to 9 m. Both are assumptions. A total height already includes the roof. Keep documented corrections separate by ID with evidence and preserve original tags.

### 2. Python to browser contract

`scene.json` schema 2 includes the source hash, projected center, bounds, units,
spawn and player radius. Buildings carry OSM type and ID, parent key for parts,
and polygon rings with holes. Surface layers carry a kind, material class, source
OSM keys and polygon rings. The `walkable` polygon is the component reachable
from spawn, inset for the player radius. Coordinates are relative to the
projected center. Three.js uses X east, Y up and Z south. One unit equals one meter.

Store each derived value with origin and rule. City Hall's main block has four floors from `osm` and a height of 13.2 m marked `estimated` using levels × 3.3. Use `observed` for documented checks and `ai_suggestion` for unverified proposals. Exclude suggestions from automatic builds. Sort by stable keys, round to centimeters after geometric operations and validate again. Omit contacts and edit history from public output.

### 3. Browser runtime

Run the [City Hall walk](WALK.md) to preview the imported scene locally.

Use plain JavaScript, Three.js with its add-ons and Vite for development and builds. Pin versions and configure relative asset paths for a Pages subdirectory. Extrude rings with holes, group geometry by material and instance repeated benches and trees. Start with flat ground, ambient and directional lights and no dynamic shadows.

Click to capture the mouse, use WASD to move and Esc to release. The camera
uses a 1.65 m eye height. The import reserves 0.3 m for the player around the
route perimeter, study boundary, buildings and fountains. The browser
subdivides movement and slides along the imported walking area. Show an
explanatory fallback without WebGL 2.

### 4. Build and operations

1. Use separate Python and Node Dockerfile stages, pinned base images, hashed dependencies and package-lock. Use the same commands locally and in Actions. Visitors need no Docker installation.
2. On pull requests check hashes, geometry, courtyards, part coverage, duplicates, spawn clearance, licenses and sizes. Compare scene.json hashes across two builds. Review changed snapshot statistics.
3. After main passes checks, publish dist via GitHub Actions to Pages. Restrict Pages write and OIDC permissions to deployment. Document Pages setup, clean-clone builds and rollback by redeploying a known good commit.
4. After deployment and daily, check page and JSON responses, version and hash. Report build and probe failures in Actions. Show load failures, JavaScript errors and WebGL context loss locally with build version and a copyable report. No centralized error collection is planned. Walk the route before release because HTTP checks miss blank screens.

**When to add complexity.** If scene construction slows startup, benchmark prebuilt GLB geometry. Use Blender for a custom City Hall silhouette if needed. Introduce spatial chunks only after area growth and measured pressure. Defer Terraform while there is no infrastructure to provision.
