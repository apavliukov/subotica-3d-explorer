# Subotica 3D Explorer

A first-person walk around City Hall in Subotica, built from map data and
field observations. These are the words the project uses for the place, the
evidence about it and the model made from it.

## Language

### Place

**Study square**:
The 300 × 300 m area centred on City Hall that the project covers.
_Avoid_: Study area, map area, zone

**City Hall**:
The landmark at the centre of the study square, with a tower, a main block and four courtyards.
_Avoid_: Town Hall, Gradska kuća

**Blue Fountain**:
The fountain with blue ceramic bowls, northwest of City Hall.
_Avoid_: Old fountain, the fountain

**New Fountain**:
The fountain with nozzles in a flush paved pad, on Liberty Square by the theatre.
_Avoid_: Square fountain, the fountain

### Evidence

**Snapshot**:
The dated OpenStreetMap extract retained by the project as its only map input.
_Avoid_: Live data, dump, export

**Inventory**:
All 97 buildings in the snapshot that intersect the study square, whether or not the walk shows them.
_Avoid_: Building list, scene buildings

**Building register**:
The editable record of the inventory, holding a ref, source tags and field observations for each building.
_Avoid_: Survey table, database

**Ref**:
A building's number in the register and on the survey map. It identifies a building within the project, not in OpenStreetMap.
_Avoid_: Building ID, house number

**Frame**:
A numbered field photo used as evidence for a building or street.
_Avoid_: Shot, image; do not use a bare "frame" for a rendered frame where both meanings are possible

**Observation**:
A dated fact seen on site or in a field photo, such as a floor count.
_Avoid_: Estimate, assumption

**Estimate**:
A value derived by a stated rule or judged by eye because no source or observation gives it.
_Avoid_: Observation, measurement

**Origin**:
The kind of evidence behind a floor count or height: OpenStreetMap, an observation or an estimate.
_Avoid_: Confidence, quality

### Buildings

**Footprint**:
The mapped outline of a building on the ground, including its courtyards.
_Avoid_: Contour, base

**Parent building**:
A whole mapped building, as opposed to the building parts that divide it.
_Avoid_: Main building

**Building part**:
A mapped portion of a parent building with its own height, such as the City Hall tower.
_Avoid_: Wing, block, section

**Scene selection**:
The decision about which buildings of the inventory appear in the walk.
_Avoid_: Filter, cleanup

**Frontage**:
The run of walls that a building, or a row of buildings, presents to a street or square.
_Avoid_: Facade, when the position along the street is meant

**Facade**:
The modeled face of a building: its openings, relief, colours and ornament.
_Avoid_: Frontage, texture

**Plain extrusion**:
A building shown as its footprint raised to its height, without a modeled facade.
_Avoid_: Box, placeholder, fallback model

**Pinned footprint**:
The exact version and outline of a mapped building against which its facade was surveyed.
_Avoid_: Locked building, hardcoded shape

### Walk

**Scene**:
The prepared description of the study square: selected buildings, surfaces and walkable area.
_Avoid_: Map, level

**Walk**:
The first-person experience of the scene that a visitor opens.
_Avoid_: Game, tour, viewer

**Walkable area**:
The connected open ground a visitor can reach. It implies no real-world right of access.
_Avoid_: Navmesh, public area

**Spawn**:
The position and direction from which a walk starts.
_Avoid_: Home, origin

**Overhead map**:
The full north-up view of the study square that a visitor opens during a walk.
_Avoid_: Minimap, plan, bird's-eye view

**Minimap**:
The small north-up map kept in the corner during a walk.
_Avoid_: Overhead map, radar

**Opening flight**:
The optional camera flight over City Hall that lands on the spawn.
_Avoid_: Cutscene, flyover; "intro" is only its label for visitors

**Loading poster**:
A picture of the walk's first view, shown until the scene is ready.
_Avoid_: Splash screen, placeholder
