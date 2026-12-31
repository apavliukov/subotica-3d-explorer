"""Build the rendered surfaces and the connected walking area for the study square."""

import json
import re
from collections import Counter, defaultdict
from itertools import combinations
from math import atan2, pi
from pathlib import Path

from osm_geometry import tags, validate
from shapely import (
    LineString,
    Point,
    Polygon,
    box,
    get_parts,
    is_valid_reason,
    make_valid,
    polygonize,
    set_precision,
    union_all,
)
from shapely.affinity import affine_transform, rotate, translate
from shapely.geometry import mapping, shape

BOUNDS = (-150, -150, 150, 150)
SPAWN = (-28.26, -55.83)
PLAYER_RADIUS = 0.3
GRID = 0.01
SQUARE_BEDS = {"1088742035", "1088742037", "1088742038", "1088742039", "1088742040", "1088742041"}
GARDEN_COURT_RADIUS = 6.8
AREA_TOLERANCE = 1e-6
WIDTHS = {"footway": 2, "pedestrian": 2, "cycleway": 2.5,
          "service": 4, "residential": 6, "tertiary": 6}
LINE_KINDS = {"footway": "path", "pedestrian": "path", "cycleway": "cycleway",
              "service": "road", "residential": "road", "tertiary": "road"}
SURFACE_PRIORITY = ("plaza", "path", "cycleway", "road")
FINISH_PRIORITY = ("stone", "asphalt", "unpaved", "unknown")


def polygonal(geometry):
    if geometry.geom_type in ("Polygon", "MultiPolygon"):
        return geometry
    if geometry.geom_type == "GeometryCollection":
        return union_all([polygonal(piece) for piece in geometry.geoms], grid_size=GRID)
    return Polygon()


def finish(tags):
    value = tags.get("surface")
    if value in ("paving_stones", "sett", "cobblestone"):
        return "stone"
    if value in ("asphalt", "concrete", "paved"):
        return "asphalt"
    if value in ("unpaved", "dirt", "gravel", "compacted", "ground", "sand", "grass"):
        return "unpaved"
    return "unknown"


def width(attributes, highway):
    match = re.fullmatch(r"([0-9]+(?:\.[0-9]+)?)\s*m?", attributes.get("width", "").strip())
    if match and float(match[1]) > 0:
        return float(match[1])
    return WIDTHS[highway]


def pedestrian_access(attributes, highway):
    if attributes.get("foot") in ("no", "private", "customers"):
        return False
    if attributes.get("access") in ("no", "private", "customers") and attributes.get("foot") not in (
        "yes", "designated", "permissive"
    ):
        return False
    return highway not in ("service", "cycleway") or attributes.get("foot") in (
        "yes", "designated", "permissive"
    )


def measure_lines(counts, total_length, plaza_count, fountain_count):
    expected = {"road": 21, "path": 74, "cycleway": 9}
    if counts != expected or plaza_count != 9 or fountain_count != 5 or round(total_length / 1000, 2) != 6.12:
        raise ValueError(f"Surface baseline differs: {dict(counts)}, {plaza_count} plazas, "
                         f"{fountain_count} fountains, {total_length:.2f} m of lines")


def partition_surfaces(layers):
    # Split all layer boundaries together so adjacent meshes share the same
    # centimetre vertices, including where a diagonal edge meets another layer.
    edges = union_all([area.boundary for *_, area in layers], grid_size=GRID)
    faces = defaultdict(list)
    for face in get_parts(polygonize(get_parts(edges))):
        point = face.representative_point()
        for index, (*_, area) in enumerate(layers):
            if area.covers(point):
                faces[index].append(face)
                break

    return [
        (role, material, sources, validate(union_all(faces[index], grid_size=GRID)))
        for index, (role, material, sources, _) in enumerate(layers)
        if role != "wall" and faces[index]
    ]


def garden_lawns(square, layers):
    # Visual estimates from frames 035, 037 and 045. Fill the spaces bounded
    # by paving, keeping the transverse crossing by the music school open.
    gaps = square.difference(union_all([area for *_, area in layers], grid_size=GRID))
    seeds = [Point(x, z) for x, z in [(-8, 57), (45, 46), (55, 30), (66, 44), (78, 26)]]
    plots = [gap for gap in get_parts(gaps) if any(gap.contains(p) for p in seeds)]
    if len(plots) != len(seeds):
        raise ValueError("Review garden boundaries against the retained paths")
    crossing = LineString([(-3, 42), (7, 56)]).buffer(1.4)
    school = next(plot for plot in plots if plot.contains(seeds[0]))
    garden = school.difference(crossing)
    south = union_all([plot for plot in plots if plot != school])
    yard = Polygon([(-130, 125), (-103, 127), (-100, 149), (-133, 149)])
    # Round sharp tips and remove narrow slivers without growing over paving.
    return set_precision(garden.union(yard).buffer(-0.55).buffer(0.55, quad_segs=4), GRID), south


def street_layer_factory(square, mapped):
    def layer(kind, material, ids, area):
        sources = [f"way/{i}" for i in ids]
        if not mapped.keys() >= set(sources):
            raise ValueError(f"Review street references: {sources}")
        return kind, material, sources, set_precision(area, GRID).intersection(square)

    return layer


def west_streets(square, ways):
    """Field corrections in local east/south metres, independent of the survey mask."""
    mapped = {key: area for key, _, area, _ in ways}

    # Follow Димитрија Туцовића around the corner toward the yellow
    # frontage. The pedestrian square has no third motor arm.
    # A 13.72 m radius turn ends tangent to the line through ref 64
    # vertices 7 and 3, offset 6.6 m (3.3 m sidewalk plus half a road).
    bend = LineString([(-134.64, -160), (-99.4, -94.7), (-98.54, -92.75),
                       (-97.99, -90.7), (-97.76, -88.58), (-97.86, -86.45),
                       (-98.3, -84.37), (-99.05, -82.37), (-100.1, -80.52),
                       (-101.42, -78.85), (-102.99, -77.41), (-133.3, -53.54),
                       (-134, -52.45), (-134.3, -51.1), (-134.57, -46.89),
                       (-137.94, -41.38), (-141.87, -37.83),
                       (-146.25, -35.22), (-150.97, -33.22)])
    # A separate street ends level with the end of ref 35 opposite ref 63.
    hotel = LineString([(-59.2, -113.9), (-46.6, -127.1), (-11.47, -163.97)])
    # Keep four estimated 3 m lanes between the tracks to the south edge.
    avenue = LineString([(-143.19, -22.82), (-136.28, -22.21), (-132, -21.55),
                         (-129, -20.75), (-126, -19.35), (-122.6, -16.95),
                         (-87.57, 14.54), (-78.71, 22.68), (-70.09, 30.59),
                         (-42.44, 63.55), (-37.31, 69.67),
                         (-8, 110), (28.5, 160)])
    # Match both curbs at the north end of the Петра Драпшина correction.
    approach = Polygon([(-108.08, 35), (-99, 19), (-87.57, 14.54),
                        (-91, 21), (-95.5, 25), (-101.18, 35)])
    # Way 75682156 is the short approach into the roundabout. Carry the
    # avenue width through it and round the two inside corners locally.
    ring = mapped["way/652826622"]
    junction = union_all([ring, bend.buffer(3.3), avenue.buffer(6, cap_style="flat")])
    flares = junction.buffer(4).buffer(-4).intersection(box(-149, -36, -132, -12))
    roads = union_all([hotel.buffer(3.1, cap_style="flat"), junction, flares, approach])
    # The centre lies outside the study area. Use the inner curb of the
    # clipped ring to bound the visible part of the island.
    island = next(part for part in get_parts(square.difference(ring))
                  if part.covers(Point(-149, -22)))

    # Join the crossing to way 1028186308 on the park side of the road.
    # The far end shares its centre with the next cycleway by the school.
    cycle = LineString([(-144.03, -47.03), (-137.94, -41.38), (-123.4, -28.1),
                        (-117.25, -22.95), (-89.2, 2.3), (-85.6, 4.9),
                        (-81.98, 6.54), (-76.32, 7.42), (-65.63, 12.48),
                        (-64.46, 13.05), (-31.69, 55.27), (-29.78, 57.74),
                        (-26.66, 61.9), (-18.37, 73.5)])
    # Ways 1028186304 and 1028186305 meet on the Петра Драпшина crossing.
    # At node 9477111218 the field turn follows footway 1028371879.
    # Ease the bend by the last house, then clip the strip at the map edge.
    turn = LineString([(-124.5, -10.89), (-125.69, -11.9), (-127.6, -13.02), (-128.6, -13.39),
                       (-129.6, -13.46), (-130.6, -13.24), (-131.5, -12.74),
                       (-133.3, -11.6), (-154, 4.67)])
    # Leave a shoulder along the angled approach up to the crossing.
    shoulder = turn.buffer(1.9).union(
        mapped["way/1028186305"].buffer(0.65).intersection(box(-126, -20, -98, 20)))
    # Ease the convex curb where it meets the cycle shoulder.
    corner = box(-135, -19, -128, -14)
    inset = roads.difference(shoulder).buffer(-3).buffer(3)
    roads = roads.difference(shoulder).difference(corner.difference(inset))
    # At node 6119198911 follow the shops to the west edge. Leave the
    # branch towards the yellow frontage (652826616) under the paving.
    track = union_all([mapped["way/652826617"], cycle.buffer(1.25), mapped["way/1028186306"],
                       mapped["way/1028186304"],
                       mapped["way/1028186305"].intersection(box(-127, -20, 0, 30)),
                       turn.buffer(1.25)])
    # Follow the frontage on the house side. Stop at the transverse paving
    # by City Hall and leave the music school service junction untouched.
    asphalt = Polygon([(-150, -21), (-133, -23), (-83, 5), (-58, 7),
                       (-24, 51), (-26.41, 53.1), (-31, 56.6), (-17.36, 77.37),
                       (-10.12, 75.16), (6.75, 97.82), (4, 100),
                       (9, 106), (14, 106), (49, 152), (-6, 153),
                       (-91, 32), (-98, 35), (-114, 35), (-109, 20),
                       (-129.74, -7), (-150, 9)])
    sidewalk = union_all([bend.buffer(11), hotel.buffer(11), avenue.buffer(12),
                          # Tile apron around the cycleway at ref 68.
                          Polygon([(-150, -52), (-142, -56), (-136, -46), (-150, -39)]),
                          cycle.buffer(4), Polygon([(-110, -87), (-66, -125),
                                                    (-46, -103), (-67, -86), (-79, -76)]),
                          Polygon([(-131, -23), (-133, -31), (-146, -41), (-150, -28)]),
                          Polygon([(-79, -50), (-65, -60), (-66, 9), (-84, 5)]),
                          Polygon([(-80, 9), (-57, 5), (-25, 51), (-42, 60)]),
                          mapped["way/738622852"]])
    # The crosswalk spans the approach between the bank and the corner shops.
    stripes = []
    for i in range(-4, 5):
        x, z = -100.55 + i * 0.72, -96.82 - i * 0.39
        stripes.append(LineString([(x - 0.88, z - 1.63), (x + 0.88, z + 1.63)])
                       .buffer(0.21, cap_style="flat"))

    layer = street_layer_factory(square, mapped)

    return [
        layer("path", "crossing", [], union_all(stripes)),
        layer("cycleway", "asphalt", [652826617, 875457899, 1028186308, 1028186306, 1028186304,
                                      1028186305, 1028371879], track),
        layer("road", "asphalt", [75683518, 953832743, 75682138, 1087959169,
                                 652826622, 75682156, 652826620, 1430702616], roads),
        layer("path", "asphalt", [652826624], asphalt),
        layer("grass", "grass", [652826622], island),
    ], layer("path", "stone", [], sidewalk), cycle.buffer(2.6)


def parking_frame(area):
    """Along the south facade towards the square, then across towards the school."""
    return affine_transform(area, [0.8, 0.6, -0.6, 0.8, -48, 36])


def south_parking(ways, outline):
    """Estimated rows from frames 022, 027, 028 and 031, in the parking frame."""
    lane = next(area for key, _, area, _ in ways if key == "way/75683141")
    source = ["way/31406660"]
    # Keep breaks for the lamp posts, City Hall entrance and the transverse lane.
    # Start along, start across, count, pitch, depth, facing (local +Z in Three.js).
    along = atan2(0.8, -0.6)
    rows = [
        (8, 29.35, 3, 5.6, 2.15, along - pi),
        (29.7, 29.35, 3, 5.6, 2.15, along - pi),
        (51, 29.35, 1, 5.6, 2.15, along - pi),
        (63, 29.35, 1, 5.6, 2.15, along - pi),
        (74, 29.35, 3, 5.6, 2.15, along - pi),
        (15, 49.85, 3, 5.6, 2.15, along),
        (35, 49.85, 2, 5.6, 2.15, along),
        (65, 35.9, 10, 2.6, 4.8, along - 1.5 * pi),
        (65, 40.7, 10, 2.6, 4.8, along - 0.5 * pi),
    ]
    bays, paint, pads = [], [], []
    for u, v, count, pitch, depth, angle in rows:
        # Extend each pad to the lane even where the mapped curb drifts.
        end = max(v + depth + 0.06, 32)
        pads.append(box(u - 0.2, v - 0.25, u + count * pitch + 0.2, end))
        for i in range(count):
            start = u + i * pitch
            bay = parking_frame(box(start, v, start + pitch, v + depth))
            paint.append(bay.boundary.buffer(0.05, join_style="mitre"))
            bays.append({"x": round(bay.centroid.x, 3), "z": round(bay.centroid.y, 3),
                         "yaw": round(angle, 6), "length_m": max(pitch, depth),
                         "width_m": min(pitch, depth)})

    # The OSM parking polygon also follows the avenue beyond the school.
    # Only fill the east end of the loop. Keep the planted median to the west.
    turning = parking_frame(Polygon([(61, 33.9), (98, 33.9), (100, 36), (100, 43),
                                     (96, 47.9), (61, 47.9)])).intersection(outline)
    asphalt = union_all([lane, turning, parking_frame(union_all(pads))], grid_size=GRID)
    # Frames 022 and 027. The two pedestrian crossings are beside the cycle
    # crossings. Break the red track at each driveway and mark its edges.
    stripes = []
    for u, v in [(4.79, 33.58), (4.51, 47.81)]:
        for i in range(-2, 3):
            centre = v + 0.78 * i
            stripes.append(box(u - 1.2, centre - 0.2, u + 1.2, centre + 0.2))
            for edge in (u - 4.48, u - 2.02):
                stripes.append(box(edge - 0.15, centre - 0.15, edge + 0.15, centre + 0.15))

    # Carry the school paving to the track and finish the kiosk forecourt.
    paving = parking_frame(union_all([box(1, 49, 14, 54.05), box(94, 31, 106, 42)]))
    # Fill the remaining seams and the transverse walk through the median.
    apron = parking_frame(Polygon([(2, 27), (125, 27), (125, 45), (103, 55), (103, 42),
                                   (96, 42), (96, 48), (55, 48), (55, 55), (2, 55)]))
    driveways = [
        ("path", "crossing", ["way/75683141"], set_precision(parking_frame(union_all(stripes)), GRID)),
        ("road", "paint", source, set_precision(union_all(paint), GRID)),
        ("road", "asphalt", ["way/75683141", *source], asphalt),
    ]
    return (driveways, ("path", "stone", source, set_precision(paving, GRID)),
            ("path", "stone", source, set_precision(apron, GRID)), bays)


# Трг републике, docs/v1.4/WIDTH.md. Distances run from the wall towards
# City Hall. The client uses the same section for the two rows and the lamps.
SECTION = json.loads((Path(__file__).resolve().parents[1] /
                      "site/src/environment/promenade.json").read_text())
WIDTH = SECTION["width"]


def rail_at(x):
    return x, (SECTION["wall"] + WIDTH + SECTION["sin"] * x) / SECTION["cos"]


def street_frame(area):
    c, s, wall = SECTION["cos"], SECTION["sin"], SECTION["wall"]
    return affine_transform(area, [c, -s, s, c, -s * wall, c * wall])


def square_paving(lawns):
    """December 29. Band widths, spacing and ends are estimates in metres."""
    def ladder(start, angle, bays):
        # D01, D09 and D13. Two continuous rails and five-metre bays.
        outline = box(-0.16, -0.16, 5 * bays + 0.16, 6.16)
        openings = [box(x + 0.16, 0.16, x + 4.84, 5.84) for x in range(0, 5 * bays, 5)]
        bricks = outline.difference(union_all(openings))
        return translate(rotate(bricks, angle, origin=(0, 0)), *start)

    # D09, D27. Double longitudinal courses, alternating single and
    # double cross courses every 2.5 m. Keep the openings as real holes.
    house, lawn = SECTION["houseBand"], WIDTH - SECTION["bandFromRail"]
    start, end = -83, -8
    rungs = [(start + 2.5 * i, 0.1 if i % 2 else 0.2) for i in range(31)]
    field = box(start - 0.2, house - 0.2, end + 0.2, lawn + 0.2)
    openings = [box(a + left, house + 0.2, b - right, lawn - 0.2)
                for (a, left), (b, right) in zip(rungs, rungs[1:])]
    courses = street_frame(field.difference(union_all(openings)))
    # D16. Meet the first rung then turn west around Holy Trinity.
    bend = LineString([(-55, -94), (-78, -65), (-73, -61)])
    curve = LineString([street_frame(Point(start, house)).coords[0], *bend.offset_curve(5.7).coords])
    # D59. A single course separates the grey corner from the interlocking field.
    corner = LineString([(29, -51), (62, -9), (54, -3)])
    apron = Polygon([*corner.coords, (21, -46)])
    seam = SECTION["footway"]
    # D33. A single course runs from the end of the asphalt under Bíró.
    # Its direction is provisional, like the nearby rail corner.
    statue = Point(13.59, -68.21)
    feet = SECTION["cos"] * statue.y - SECTION["sin"] * statue.x - SECTION["wall"]
    bands = [ladder((-51, -9), -36.2, 18), courses,
             street_frame(box(end, feet - 0.1, -5, feet + 0.1)),
             street_frame(box(start, seam - 0.1, end, seam + 0.1)),
             curve.buffer(0.16, cap_style="flat"), corner.buffer(0.1, cap_style="flat", join_style="mitre")]

    # D58–62. Each crossing has two courses in each direction. Stop at the
    # fountain apron, with an unbroken strip of dark paving around it.
    centre = Point(96.16, -9.37)
    disk = centre.buffer(16, quad_segs=32)
    east = Polygon([(25, -55), (49, -48), (78, -45), (91, -23),
                    (83, 0), (71, 2), (53, -3)])
    diagonals = east.difference(disk.union(apron))
    for first, last in [((32, -52), (78, 8)), ((49, -49), (84, -4)),
                       ((43, -19), (81, -48)), ((54, -5), (90, -32)),
                       ((64, 5), (85, -11))]:
        axis = LineString([first, last])
        for offset in (-0.42, 0.42):
            stripe = axis.offset_curve(offset).buffer(0.1, cap_style="flat")
            bands.append(stripe.intersection(diagonals))

    # D47–54. Four concentric dark courses, cut back by the seats and beds.
    rings = union_all([centre.buffer(r + 0.1, quad_segs=32).difference(
        centre.buffer(r - 0.1, quad_segs=32)) for r in (8, 10, 12, 14)])
    promenade = Polygon([(-69, -92), (-59, -104), (15, -85), (25, -70), (11, -60),
                          rail_at(-57), (-72, -52), (-87, -64)])
    front = Polygon([(-63, -7), (24, -71), (33, -47), (-42, 14)])
    # D78. The house-side sidewalk runs outside the market aisle.
    sidewalk = street_frame(box(start, -1, end, seam))
    rear = street_frame(box(start + 5, WIDTH - SECTION["treesFromRail"], end, WIDTH))
    promenade = promenade.union(street_frame(box(start, seam, end, WIDTH)))
    # Keep the new edges off the surveyed lawn and circle boundaries. Even
    # hidden intersections would insert rounded vertices during partitioning.
    keep = lawns.buffer(0.12).union(Point(52, -61).buffer(16.3, quad_segs=36))
    return [("plaza", finish, [], set_precision(area.difference(keep), GRID)) for finish, area in [
        ("band", union_all(bands)), ("asphalt", sidewalk.union(rear)), ("stone", apron),
        ("cobbles", rings), ("stone", disk), ("pavers", union_all([front, promenade, east]))]]


def liberty_circle(plaza):
    """December 19 frames 075, 079, 080 and 083. All dimensions are estimates."""
    centre = Point(52, -61)
    outer = centre.buffer(16.13, quad_segs=36)
    inner = centre.buffer(6.13, quad_segs=24)
    ray = LineString([(centre.x, centre.y), (centre.x + 16, centre.y)]).buffer(0.11, cap_style="flat")
    spokes = union_all([rotate(ray, angle, origin=centre) for angle in range(9, 360, 30)])
    yellow = union_all([outer.difference(centre.buffer(15.87, quad_segs=36)),
                        inner.difference(centre.buffer(5.87, quad_segs=24)),
                        spokes.difference(inner)])
    field = Polygon([(26, -77), (58, -84), (81, -64), (87, -32), (64, -23), (26, -53)])
    return [("plaza", material, ["relation/1371017"], set_precision(area, GRID).intersection(plaza))
            for material, area in [("brick", yellow), ("cobbles", inner),
                                   ("asphalt", outer), ("pavers", field)]]


def south_streets(square, ways, plots):
    """Local curb estimates in east/south metres. Preserve the survey frontage mask."""
    mapped = {key: area for key, _, area, _ in ways}
    # Петра Драпшина narrows between refs 30 and 7, then opens out.
    # Trace the two sides separately along refs 30/67/77 and 7/33/58.
    west = [(-108.08, 35), (-110.92, 40), (-121.48, 59.5), (-131.09, 78.4),
            (-137.19, 94.65), (-139.85, 111.6), (-141.87, 127.3), (-143, 151)]
    east = [(-101.18, 35), (-104.31, 40.5), (-114.2, 55.45), (-127.07, 83.94),
            (-129.65, 90.1), (-132.7, 105.65), (-135.93, 122), (-138, 151)]
    petra = Polygon(west + east[::-1])

    # Штросмајерова 3 faces two service lanes. Keep the cycle junction
    # at the southwest end and follow the two perpendicular walls of ref 3.
    # End the service lane squarely at the crossing. The short cycle spur
    # reaches the longitudinal footway at node 6119198914.
    albe = LineString([(9.25, 101.16), (11.59, 99.43), (16.9, 94.87), (47.7, 72.08), (53.1, 67.15)])
    spur = LineString([(7.69, 102.31), (9.25, 101.16)]).buffer(1.25, cap_style="flat")
    # Keep the school tree row on the facade side of the curb. Continue
    # the opposite curb along ref 27 until it meets the mapped street.
    side = LineString([(28.75, 38.32), (33.45, 41.0), (53.1, 67.15)])
    office = LineString([(53.1, 67.15), (77.75, 48.19), (86, 42.16)])
    # Join the unequal lane widths along one straight curb facing ref 27.
    outer = Polygon([(47.7, 72.08), (48.81, 73.3), (54.32, 68.74), (53.1, 67.15)])
    lanes = union_all([albe.buffer(1.65, cap_style="flat"), side.buffer(1.85, cap_style="flat"),
                       office.buffer(2, cap_style="flat"), outer])
    sidewalks = union_all([
        albe.buffer(5.8, cap_style="flat"),
        Polygon([(6.75, 97.82), (15, 91.72), (20, 100), (15, 108), (9, 108), (3, 100)]),
        side.buffer(4.1, cap_style="flat"),
        # Close the gap between the north wall and Трг слободе.
        Polygon([(-13, 71), (28.75, 38.32), (31, 47), (-10, 77)]),
        Polygon([(25, 41), (30, 38), (54, 68), (44, 72), (27, 47)]),
        office.buffer(4.2, cap_style="flat"),
        Polygon([(48, 71), (87, 40), (90, 46), (46, 80)]),
    ]).difference(mapped["way/75683141"])
    # Keep the continuation open beyond the end of the corrected lane.
    sidewalks = sidewalks.difference(mapped["way/75683416"].intersection(box(80, 25, 95, 50)))

    # Round the school-side return at the garden path without moving the fenced lawn
    # or the established tree-side curb beyond the junction.
    junction = lanes.union(mapped["way/75683141"])
    returns = junction.buffer(1.6).buffer(-1.6).intersection(parking_frame(box(56, 48, 61, 53)))
    lanes = lanes.union(returns)

    # Аге Мамужића runs past refs 28/41/55 opposite 27/54/72/81.
    # Shift the Ернеа Лањиа junction between the staggered corners
    # of refs 80 and 86 (Штросмајерова 11).
    age = LineString([(40.04, 78.53), (42.2, 81.56), (50.93, 94.98), (92.84, 154.77)])
    # Only 5.85 m between the two walls, leaving a single 2.68 m lane.
    ernea = LineString([(66, 152.85), (73.27, 147.7), (83.1, 140.33)])

    layer = street_layer_factory(square, mapped)
    return [
        layer("road", "asphalt", [1430702616], petra),
        layer("cycleway", "asphalt", [652826618], spur),
        layer("road", "asphalt", [75683185, 75682227, 75683416], lanes),
        layer("road", "stone", [75682043, 1430699020], age.buffer(2.4, cap_style="flat")),
        layer("road", "asphalt", [75682274], ernea.buffer(1.34)),
        layer("path", "stone", [], union_all([
            petra.buffer(5.2, quad_segs=3).intersection(box(-150, 35, -95, 150)),
            age.buffer(6), ernea.buffer(6),
        ])),
        *south_garden(layer, mapped, plots, side, office),
        layer("path", "stone", [], sidewalks),
    ]


def east_streets(square, ways):
    """Finish the service lane at the square and wrap both library frontages."""
    mapped = {key: area for key, _, area, _ in ways}
    layer = street_layer_factory(square, mapped)
    # End Трг слободе squarely at the garden exit, before the bollards.
    # Keep the mapped curb against the fenced lawn and the office lane.
    service = mapped["way/75683416"].intersection(
        Polygon([(84.81, 40.53), (100.32, 29.16), (101.5, 30.77), (102.68, 32.38), (87.18, 43.77)]))
    # Keep the three mapped carriageways continuous across the footways.
    # The square meets the outside curb and Цара Душана exits at east 150.
    streets = [75683291, 77409610, 75682727]
    roads = union_all([mapped[f"way/{i}"] for i in streets])
    # Extend behind the facade lines. The shared wall mask trims the apron
    # along refs 24/34/45/57 and the opposite library and shop fronts.
    apron = Polygon([(83, 44), (101.5, 30.77), (123.09, 20.19), (146.19, 8.21),
                     (151, 7), (151, 125), (146, 125), (131, 75),
                     (116, 34), (97, 41), (88, 48)])
    # Only a short parallel section of Вука Караџића falls inside the cut.
    # Its mapped sidewalk axis sits inside the default road buffer. Keep
    # the street width and follow the west curb to the mapped sidewalk end.
    north = mapped["way/77409611"]
    curb = north.buffer(2).intersection(box(143, -150, 150, -136.2))
    return [
        layer("road", "asphalt", [77409611], north),
        layer("path", "stone", [1028186353], curb),
        layer("road", "asphalt", [75683416], service),
        layer("road", "asphalt", streets, roads),
        layer("path", "stone", [1028186314, 1028186324, 1028186325, 1028186326], apron),
    ]


def south_garden(layer, mapped, plots, side, office):
    # Frame 103 shows four paths opening onto a paved circle. Match the
    # Ћупови court radius and centre this one on OSM node 915249995.
    ids = [77856818, 77856819, 77856820, 77879088]
    paths = union_all([mapped[f"way/{i}"] for i in ids]).buffer(0.35)
    court = Point(60.84, 37.49).buffer(GARDEN_COURT_RADIUS, quad_segs=24)
    # Fill the former garden-side sidewalks up to the two road centrelines.
    # The carriageways have priority, leaving the opposite sidewalks intact.
    extension = Polygon([*side.coords, *list(office.coords)[1:], (91, 35),
                         (72, 32), (52, 42), (39, 33)])
    streets = mapped["way/75683141"].union(mapped["way/75683416"])
    lawns = plots.union(extension.difference(streets))
    # Follow all four arms up to their junctions. Trim only the long edges,
    # leaving openings at the two paths branching off the northern arm.
    paving = paths.union(court)
    trim = paving.boundary.buffer(0.09).difference(
        mapped["way/1036995812"].union(mapped["way/1028371880"]))
    limits = Polygon([*side.coords, *list(office.coords)[1:], (101.5, 30.77),
                      (101.5, -1.1), (28.75, -1.1)]).difference(streets)
    return [layer("path", "yellow", ids, trim.intersection(limits)),
            layer("path", "stone", ids, paving.intersection(limits)),
            layer("grass", "grass", ids, lawns)]


def check_curbs(ways, corrections, surfaces, exported):
    """Compare final meshes to the intended carriageways before layer priority."""
    # Use the corrected curb lines, including the offset past the school trees.
    # Keep the closed end of the frontage lane and the hotel yard as drawn.
    shared = {"way/473411717", "way/738622852"}
    roads = [(ids, area) for kind, material, ids, area in corrections
             if kind == "road" and material != "paint"]
    checked = {key for ids, _ in roads for key in ids}
    missing = {key for key, (kind, _), *_ in ways if kind == "road"} - checked - shared
    if missing:
        raise ValueError(f"Missing curb checks for {sorted(missing)}")

    # Keep the two established cycle crossings. Both parking driveways use
    # painted markings over asphalt instead of a continuous sidewalk or track.
    crossings = union_all([Point(-137.94, -41.38).buffer(5), Point(-91.78, 17.73).buffer(13)])
    allowed = union_all([area for (kind, material, *_), area in zip(surfaces, exported)
                         if kind == "road" or material == "crossing"])
    tracks = union_all([area for (kind, *_), area in zip(surfaces, exported) if kind == "cycleway"])
    allowed = allowed.union(tracks.intersection(crossings))
    for ids, area in roads:
        # A diagonal edge can move by a fraction of a centimetre when split.
        lost = shape(mapping(area)).buffer(-GRID).difference(allowed)
        if lost.area > AREA_TOLERANCE:
            point = lost.representative_point()
            raise ValueError(f"Interrupted carriageway {ids} at ({point.x:.2f}, {point.y:.2f})")


def check_parking(outline, footprints, bays, surfaces, exported):
    lot = outline.intersection(parking_frame(box(5, 27, 102, 52)))
    covered = union_all([*exported, shape(mapping(footprints))])
    if not covered.buffer(4 * GRID).covers(shape(mapping(lot))):
        raise ValueError("Bare ground in the south car park")
    road = union_all([area for (kind, _, ids, _), area in zip(surfaces, exported)
                      if kind == "road" and "way/31406660" in ids])
    for point in [(40, 21), (49.5, 5.6)]:
        if not road.covers(Point(point).buffer(1.5)):
            raise ValueError(f"Broken turning area at {point}")
    paint = next(area for (_, material, *_), area in zip(surfaces, exported) if material == "paint")
    interiors = [Polygon(ring) for piece in get_parts(paint) for ring in piece.interiors]
    if len(interiors) != len(bays) or len(bays) != 36:
        raise ValueError("Review the 36 marked parking bays")
    for bay in bays:
        centre = Point(bay["x"], bay["z"])
        if not any(centre.distance(slot.centroid) < GRID and road.covers(slot) for slot in interiors):
            raise ValueError(f"Parking bay off its marking at {centre}")
    markings = next(area for (_, material, ids, _), area in zip(surfaces, exported)
                    if material == "crossing" and "way/75683141" in ids)
    for x, z in [(-27.8, 62.8), (-19.5, 74.3)]:
        if len(get_parts(markings.intersection(Point(x, z).buffer(6)))) != 15:
            raise ValueError(f"Missing driveway crossing at {(x, z)}")


def check_strosmajerova(surfaces, exported):
    def finish(role, material):
        return union_all([area for (kind, name, *_), area in zip(surfaces, exported)
                          if (kind, name) == (role, material)])

    route = LineString([(-84.41, 27.04), (-91.78, 17.73), (-110.71, 0.77),
                        (-125.69, -11.9), (-127.6, -13.02), (-129.6, -13.46),
                        (-131.5, -12.74), (-133.3, -11.6), (-150, 1.53)])
    track = finish("cycleway", "asphalt")
    shops = LineString([(-151, -42.3), (-144.03, -47.03), (-137.94, -41.38)])
    if not track.covers(shops.buffer(1.1).intersection(box(*BOUNDS))):
        raise ValueError("Interrupted cycleway between the shops and the roundabout crossing")
    if not track.covers(route.buffer(1.1).intersection(box(*BOUNDS))):
        raise ValueError("Interrupted cycle crossing or left turn on Штросмајерова")
    road = finish("road", "asphalt")
    if not road.covers(LineString([(-33, 75.6), (-8, 110), (18.28, 146)]).buffer(5.8, cap_style="flat")):
        raise ValueError("Narrow carriageway south of City Hall")
    # The old 6 m connector left square steps on both sides of the 12 m approach.
    if not road.covers(LineString([(-143, -22.8), (-136, -22.2), (-131, -21.4)])
                       .buffer(5.6, cap_style="flat")):
        raise ValueError("Pinched roundabout entrance on Штросмајерова")
    island = finish("grass", "grass")
    if not island.covers(box(-150, -26, -148, -18)):
        raise ValueError("Interrupted roundabout island")
    for x, z in [(-118, -37), (-92, -18), (-98, -14), (-13, 57), (-4, 51)]:
        pit = Point(x, z).buffer(0.57)
        if road.intersects(pit) or track.intersects(pit):
            raise ValueError(f"Tree pit in traffic at {(x, z)}")
    tiles = finish("path", "stone")
    if not tiles.union(track).covers(box(-150, -47, -147, -43)) or not tiles.covers(Point(-150, -46)):
        raise ValueError("Missing paving at the west edge beside ref 68")
    sidewalk = finish("path", "asphalt")
    for start, end in [((-109, 34), (-104.9, 23)), ((-99, 34), (-95, 28)),
                       ((-86, 30), (0, 149)), ((-9, 79), (4, 97))]:
        if not sidewalk.covers(LineString([start, end]).buffer(0.35)):
            raise ValueError(f"Interrupted asphalt sidewalk from {start} to {end}")


def check_south_sidewalks(buildings, surfaces, exported):
    """Measure final curbs, including adjacent roads at the junctions."""
    roads = union_all([area for (kind, *_), area in zip(surfaces, exported) if kind == "road"])
    paving = union_all([area for (kind, material, *_), area in zip(surfaces, exported)
                        if (kind, material) == ("path", "stone")])
    houses = {(b["osm_type"], b["osm_id"]): shape(b["geometry"]) for b in buildings}
    for x, z in [(31.96, 46.28), (34.61, 50.25), (37.73, 54.35),
                 (40.73, 58.2), (43.45, 61.89), (46.34, 65.86)]:
        if not paving.covers(Point(x, z).buffer(0.57)):
            raise ValueError(f"Music school tree pit off paving at {(x, z)}")
    if not paving.covers(box(11.7, 105.45, 12.9, 106.8)):
        raise ValueError("Missing pavement at the corner of ref 28")
    if not paving.covers(Point(60.84, 37.49).buffer(GARDEN_COURT_RADIUS - 0.15)):
        raise ValueError("Broken south garden circle")
    spur = union_all([area for (kind, _, ids, _), area in zip(surfaces, exported)
                      if kind == "cycleway" and "way/652826618" in ids])
    if spur.geom_type != "Polygon" or not spur.covers(LineString([(7.8, 102.23), (9.15, 101.23)]).buffer(1.15, cap_style="flat")):
        raise ValueError("Broken Албе Малагурског cycle crossing")
    # OSM key, street-facing edge starts, minimum wall-to-road distance.
    for key, edges, minimum in [
        (("relation", 1180037), (1, 2), 2),  # Штросмајерова 3
        (("relation", 1187621), (14,), 1.5),  # Штросмајерова 11
        (("way", 77810192), (), 1.5),  # Opposite corner, ref 80
        (("way", 77810159), (), 2),  # Ref 27
        (("way", 77810174), (), 2),  # Ref 28
        (("way", 77894322), (11,), 3),  # Петра Драпшина 3
        (("way", 77691090), (2,), 4),  # Петра Драпшина 4
    ]:
        house = houses[key]
        if house.distance(roads) < minimum:
            raise ValueError(f"Road within {minimum} m of {key}")
        for index in edges:
            wall = LineString(house.exterior.coords[index:index + 2])
            # Leave the corner transitions out of the parallelism check.
            gaps = [wall.interpolate(t, normalized=True).distance(roads) for t in (0.2, 0.5, 0.8)]
            if max(gaps) - min(gaps) > 0.15:
                raise ValueError(f"Uneven curb at {key}, edge {index}: {gaps}")
            strip = wall.offset_curve(0.8).buffer(0.6, cap_style="flat")
            if not paving.covers(strip):
                raise ValueError(f"Interrupted sidewalk at {key}, edge {index}")


def check_east_streets(buildings, surfaces, exported):
    roads = union_all([area for (kind, *_), area in zip(surfaces, exported) if kind == "road"])
    paving = union_all([area for (kind, material, *_), area in zip(surfaces, exported)
                        if (kind, material) == ("path", "stone")])
    for points, radius in [
        ([(86, 42.16), (101.3, 30.92)], 1.9),
        ([(149.9, 10.65), (146.19, 8.21), (123.09, 20.19), (124.52, 29.4), (145, 86.56)], 2.8),
    ]:
        strip = LineString(points).buffer(radius, cap_style="flat").intersection(box(*BOUNDS))
        if not roads.covers(strip):
            raise ValueError(f"Interrupted eastern carriageway near {strip.difference(roads).bounds}")
    houses = {b["osm_id"]: shape(b["geometry"]) for b in buildings if b["osm_type"] == "way"}
    for key, edges in [(79401086, (2, 3, 4)), (79469503, (8, 0))]:
        for index in edges:
            wall = LineString(houses[key].exterior.coords[index:index + 2])
            if not paving.covers(wall.offset_curve(0.8).buffer(0.6, cap_style="flat")):
                raise ValueError(f"Interrupted eastern sidewalk at way/{key}, edge {index}")
    for x, z in [(103.21, 32), (103.61, 34.33)]:
        if not paving.covers(Point(x, z).buffer(0.5)):
            raise ValueError(f"Missing paving at bollard {(x, z)}")
    if not paving.covers(box(149, 14.5, 150, 18)):
        raise ValueError("Missing sidewalk at the east boundary")
    if not any(kind == "grass" and area.covers(Point(89, 30).buffer(0.57))
               for (kind, *_), area in zip(surfaces, exported)):
        raise ValueError("Garden tree pit outside lawn by the service lane")


def check_west_sidewalk(buildings, surfaces, exported):
    """Check the finished curb and paving after splitting the street layers."""
    house = next(b for b in buildings if b["osm_id"] == 77685048 and b["osm_type"] == "way")
    facade = LineString(house["geometry"]["coordinates"][0][3:8])

    def surface(kind, material):
        return union_all([area for (role, finish, *_), area in zip(surfaces, exported)
                          if (role, finish) == (kind, material)])

    road = surface("road", "asphalt")
    gaps = [road.distance(Point(vertex)) for vertex in facade.coords]
    if min(gaps) < 3 or abs(gaps[0] - gaps[-1]) > 0.05:
        raise ValueError(f"Review ref 64 curb clearances in metres: {gaps}")

    # Leave a small margin at the irregular wall and the rounded junction.
    sidewalk = facade.offset_curve(1.6).buffer(1.3, cap_style="flat")
    if not surface("path", "stone").covers(sidewalk):
        raise ValueError("Interrupted stone sidewalk along ref 64")
    crossing = surface("path", "crossing").intersection(box(-106, -102, -95, -91))
    if len(get_parts(crossing)) != 9 or not road.union(crossing).covers(
            LineString([(-103.25, -95.36), (-97.85, -98.28)])):
        raise ValueError("Interrupted crossing on Димитрија Туцовића")


def northwest_garden(ways, cycle_clearance):
    # December 20 frames 139–142. The plaza polygon spans the fork, so
    # recover the paths from their centreline strips before drawing the plaza.
    boundary = Polygon([(-135, -41), (-83, -92), (-69.69, -97.74),
                        (-72.97, -60.05), (-74.96, -42.97), (-76.57, -24.83),
                        (-78.74, -15.16), (-80.12, -8.96), (-86.61, 1.12),
                        (-96, -3), (-113.02, -14.32), (-132, -33)])
    ids = ("1036995808", "1036995809", "1423397582", "1563753741",
           "1563753742", "1563753743", "1563821192", "1028371885")
    keys = {f"way/{i}" for i in ids}
    paths = {key: area for key, _, area, _ in ways if key in keys}
    if len(paths) != len(ids):
        raise ValueError("Review northwest garden paths against the snapshot")
    circle = Point(-99.06, -33.94).buffer(GARDEN_COURT_RADIUS, quad_segs=16)
    paving = union_all(list(paths.values())).buffer(0.65).union(circle)
    # The field survey places Holy Trinity in a paved triangle. Keep the
    # plots west of the fork, including the two marble busts.
    anchors = [Point(-102.71, -21.43), Point(-83.46, -48.06), Point(-117, -35)]
    plots = [plot for plot in get_parts(boundary.difference(paving))
             if any(plot.contains(anchor) for anchor in anchors)]
    if len(plots) != len(anchors):
        raise ValueError("Review the three lawns around Ћупови")
    west = union_all(plots).difference(cycle_clearance).buffer(-1).buffer(1, quad_segs=5)

    # Blue Fountain. The northeast edge parallels the houses on Трг републике.
    # Extend both sides to 5 m west of Bíró Károly (owner estimate, frame D33).
    park = Polygon([(-71.37, -17.6), (-70.6, -12.9), (-67, -4.7),
                    (-13.65, -43.7), (8.59, -59.96), rail_at(8.59),
                    rail_at(-4.7), rail_at(-57.23),
                    rail_at(-64), (-69.1, -78.9), (-71.3, -65),
                    (-69.5, -41.1)])
    court = Point(-40.82, -58.8).buffer(17.5, quad_segs=24)
    entrances = LineString([(-67, -96.2), (-21, -30.49)]).buffer(5.5, cap_style="flat")
    fountain_lawns = park.difference(court.union(entrances))
    lawns = set_precision(west.union(fountain_lawns), GRID)
    border = lawns.buffer(0.19).difference(lawns)
    # Pave the tree row and the strip between the trunks and the fence.
    promenade = Polygon([rail_at(-57.23), rail_at(-4.7), (0, -89.68), (-53, -104)])
    # Leave open paving at the east end around Bíró Károly. Fill the notch
    # in the Liberty Square outline up to its edge at (24.55, -71.4).
    square = Polygon([(-13.65, -43.7), rail_at(-4.7), (0, -89.68),
                      (14.56, -85.18), (15.47, -74.15), (24.55, -71.4),
                      (16.22, -65.07)])
    stone = union_all([boundary, circle, park, promenade, square, court, entrances])
    return [("grass", "grass", [], lawns), ("path", "yellow", [], border),
            ("path", "stone", sorted(paths), set_precision(stone, GRID))]


def blue_fountain(mapped):
    """Even out the hand-traced basin: the fountain is symmetric about both axes.

    A long basin with round ends crosses two round side bowls. The sizes keep the
    mapped length, width and area. The rest of the difference is tracing error: the
    mapped side bowls sit up to a metre off the cross axis.
    """
    body = LineString([(-11, 0), (11, 0)]).buffer(3.4, quad_segs=12)
    bowls = [Point(0, side * 4.1).buffer(2.7, quad_segs=12) for side in (-1, 1)]
    basin = translate(rotate(union_all([body, *bowls]), 55, origin=(0, 0)), -40.82, -58.8)
    if basin.symmetric_difference(mapped).area > 0.12 * mapped.area:
        raise ValueError("Review the Blue Fountain basin against the snapshot")
    return set_precision(basin, GRID)


def connected_area(ground):
    clearance = set_precision(ground.buffer(-PLAYER_RADIUS - 2 * GRID, quad_segs=6), GRID)
    connected = next((piece for piece in get_parts(clearance) if piece.contains(Point(SPAWN))), None)
    if connected is None:
        raise ValueError("Spawn is outside the connected walking area")
    return connected


def build_surfaces(root, geometry, buildings):
    east, north = geometry.center
    transform = [1, 0, 0, -1, -east, north]
    square = set_precision(box(*BOUNDS), GRID)
    footprints = union_all([shape(entry["geometry"]) for entry in buildings], grid_size=GRID)
    # The clearance keeps independently rounded boundaries out of building walls.
    walls = set_precision(footprints.buffer(2 * GRID), GRID)
    ways = []
    plazas = []
    fountains = []
    beds = {}
    parking = None
    excluded_passages = []
    repairs = {}
    counts = Counter()
    total_length = 0

    def validate_plaza(footprint):
        # In this snapshot the Liberty Square rings are valid individually, but
        # their shared boundary makes the assembled polygon self-intersect.
        if footprint.is_valid:
            return validate(footprint)
        repaired = validate(make_valid(footprint, method="structure", keep_collapsed=False))
        if abs(repaired.area - footprint.area) > AREA_TOLERANCE:
            raise ValueError("Liberty Square repair changed the polygon area")
        repairs["relation/1371017"] = is_valid_reason(footprint)
        return repaired

    for element in root:
        attributes = tags(element)
        highway = attributes.get("highway")
        kind = element.tag
        osm_id = element.get("id")
        key = f"{kind}/{osm_id}"
        is_plaza = attributes.get("area:highway") == "pedestrian" or (
            highway == "pedestrian" and (
                attributes.get("area") == "yes" or attributes.get("type") == "multipolygon"
            )
        )
        try:
            if attributes.get("amenity") == "fountain":
                if kind == "node":
                    footprint = Point(geometry.nodes[osm_id]).buffer(1, quad_segs=6)
                else:
                    footprint, _ = geometry.footprint(element, attributes)
                water = polygonal(set_precision(affine_transform(footprint, transform), GRID).intersection(square))
                if not water.is_empty:
                    fountains.append((key, water))
            elif key == "way/31406660" and attributes.get("amenity") == "parking":
                footprint, _ = geometry.footprint(element, attributes)
                parking = set_precision(affine_transform(footprint, transform), GRID)
            elif kind == "way" and osm_id in SQUARE_BEDS:
                footprint, _ = geometry.footprint(element, attributes)
                beds[key] = set_precision(affine_transform(footprint, transform), GRID)
            elif is_plaza:
                check = validate_plaza if key == "relation/1371017" else validate
                footprint, _ = geometry.footprint(element, attributes, validate_relation=check)
                area = polygonal(set_precision(affine_transform(footprint, transform), GRID).intersection(square))
                if not area.is_empty:
                    plazas.append((key, ("plaza", finish(attributes)), area,
                                   pedestrian_access(attributes, highway)))
            elif kind == "way" and highway in WIDTHS:
                line = LineString([geometry.nodes[node] for node in geometry.ways[osm_id]])
                local_line = affine_transform(line, transform)
                length = local_line.intersection(square).length
                if not length:
                    continue
                role = LINE_KINDS[highway]
                counts[role] += 1
                total_length += length
                if attributes.get("tunnel", "no") != "no" or attributes.get("bridge", "no") != "no":
                    excluded_passages.append(key)
                    continue
                strip = local_line.buffer(width(attributes, highway) / 2, quad_segs=3)
                area = polygonal(set_precision(strip, GRID).intersection(square))
                ways.append((key, (role, finish(attributes)), area, pedestrian_access(attributes, highway)))
        except (KeyError, ValueError) as error:
            raise ValueError(f"Surface {key}: {error}") from error

    measure_lines(counts, total_length, len(plazas), len(fountains))
    fountains = [(key, blue_fountain(area) if key == "way/470321158" else area)
                 for key, area in fountains]
    water = union_all([area for _, area in fountains], grid_size=GRID).difference(walls)
    obstacles = union_all([walls, water], grid_size=GRID)
    mapped_plazas = union_all([area for _, _, area, _ in plazas], grid_size=GRID)
    # Local observation: the three northern outlines form one continuous bench.
    # Keep all five original fountain tags in the source report and frontage mask.
    mapped = dict(fountains)
    seats = ["way/1088742032", "way/1088742033", "way/1088742034"]
    planters = union_all(list(beds.values()), grid_size=GRID)
    if len(get_parts(planters)) != 6:
        raise ValueError("Review the six Liberty Square planting beds")
    groups = defaultdict(list)
    conflicts = {}
    for key, layer, area, _ in plazas + ways:
        if key == "relation/1371017":
            # Pave through the monument cutout. The planter mesh covers its centre.
            # The other inner rings get dedicated layers above this paving.
            groups["plaza", "stone"].append((key, union_all(
                [Polygon(part.exterior) for part in get_parts(area)], grid_size=GRID)))
        else:
            groups[layer].append((key, area))
        conflict = {
            "building_overlap_m2": round(area.intersection(footprints).area, 4),
            "mapped_plaza_overlap_m2": (
                round(area.intersection(mapped_plazas).area, 4) if layer[0] != "plaza" else 0
            ),
            "fountain_overlap_m2": round(area.intersection(water).area, 4),
        }
        if any(conflict.values()):
            conflicts[key] = conflict

    layers = [("wall", None, [], walls),
              ("fountain", "water", ["way/470321158"], mapped["way/470321158"]),
              ("fountain", "stone", ["way/1088742036"], mapped["way/1088742036"]),
              ("seat", "stone", seats, union_all([mapped[key] for key in seats], grid_size=GRID)),
              ("planter", "grass", sorted(beds), planters)]
    street_index = len(layers)
    for role in SURFACE_PRIORITY:
        for material in FINISH_PRIORITY:
            sources = groups[role, material]
            if sources:
                area = union_all([area for _, area in sources], grid_size=GRID)
                layers.append((role, material, sorted(key for key, _ in sources), area))
    other_lawns, plots = garden_lawns(square, layers)
    layers.append(("grass", "grass", [], other_lawns))
    traffic, pavement, cycle_clearance = west_streets(square, ways)
    garden = northwest_garden(ways, cycle_clearance)
    crossing, track, roads, asphalt, island = traffic
    if parking is None:
        raise ValueError("Missing south car park way/31406660")
    driveways, returns, apron, bays = south_parking(ways, parking)
    liberty = next(area for key, area in groups["plaza", "stone"] if key == "relation/1371017")
    *circle, field = liberty_circle(liberty)
    lawns, border, paths = garden
    corrections = [*driveways, crossing, track, *south_streets(square, ways, plots),
                   *east_streets(square, ways), roads, island, lawns, border,
                   *square_paving(lawns[3]), field, paths,
                   returns, asphalt, pavement]
    layers[street_index:street_index] = [*circle, *corrections]
    layers.append(apron)
    surfaces = partition_surfaces(layers)

    # Keep the street mask for window placement independent of free movement.
    streets = union_all([area for _, _, area, allowed in plazas + ways if allowed], grid_size=GRID)
    frontage = connected_area(streets.difference(obstacles).intersection(square))
    visible = union_all([shape(entry["geometry"]) for entry in buildings
                         if entry["selected"] and not entry.get("hidden_yard")], grid_size=GRID)
    # The fence and collision boundary both follow the finished lawn edges.
    south = next(area for kind, _, ids, area in surfaces
                 if kind == "grass" and "way/77856819" in ids)
    if len(get_parts(south)) != 4:
        raise ValueError("Review the four fenced south garden lawns")
    lawns = garden[0][3].union(south).union(planters)
    connected = connected_area(square.difference(visible.union(water).union(lawns)))

    # Re-read the final coordinates without the overlay precision model to detect
    # sub-centimetre overlaps in the actual browser meshes.
    exported = [shape(mapping(area)) for *_, area in surfaces]
    overlap = sum(first.intersection(second).area for first, second in combinations(exported, 2))
    paving = union_all([area for (role, material, *_), area in zip(surfaces, exported)
                        if role in ("path", "plaza") and material in ("stone", "pavers", "band", "cobbles")])
    monument = Point(70.77, -36.41)
    circuit = monument.buffer(7.5).difference(monument.buffer(6.2))
    approach = LineString([(78, -30), (86, -18), (104, -17)]).buffer(0.6)
    bricks = next(area for (_, material, *_), area in zip(surfaces, exported) if material == "brick")
    if bricks.geom_type != "Polygon" or len(bricks.interiors) != 13:
        raise ValueError("Interrupted yellow paving on Liberty Square")
    bands = next(area for (_, material, *_), area in zip(surfaces, exported) if material == "band")
    # Both ladders must survive the lawn, facade and sidewalk cuts.
    paving_bays = {len(part.interiors) for part in get_parts(bands)}
    if not {30, 18}.issubset(paving_bays) or not all(
            bands.covers(street_frame(Point(-83 + 2.5 * i, 10))) for i in range(31)):
        raise ValueError("Interrupted yellow bays beside City Hall or on Трг републике")
    rings = union_all([area for (_, material, *_), area in zip(surfaces, exported)
                       if material == "cobbles"])
    if not all(rings.covers(Point(96.16 - r, -9.37)) for r in (8, 10, 12, 14)):
        raise ValueError("Missing dark courses west of the New Fountain")
    if not paving.covers(circuit.union(approach)):
        raise ValueError("Interrupted paving between Jovan Nenad and the New Fountain")
    check_curbs(ways, corrections, surfaces, exported)
    check_parking(parking, footprints, bays, surfaces, exported)
    check_strosmajerova(surfaces, exported)
    check_west_sidewalk(buildings, surfaces, exported)
    check_south_sidewalks(buildings, surfaces, exported)
    check_east_streets(buildings, surfaces, exported)
    exported_walls = shape(mapping(footprints))
    exported_square = box(*BOUNDS)
    building_overlap = sum(area.intersection(exported_walls).area for area in exported)
    outside = sum(area.difference(exported_square).area for area in exported)
    if max(overlap, building_overlap, outside) > AREA_TOLERANCE:
        raise ValueError(f"Surface geometry conflicts in m²: layers={overlap:.8f}, "
                         f"buildings={building_overlap:.8f}, outside={outside:.8f}")
    exported_route = shape(mapping(validate(connected)))
    exported_water = union_all([area for (role, *_), area in zip(surfaces, exported)
                                if role in ("fountain", "seat")])
    wall_clearance = exported_route.distance(shape(mapping(visible)))
    water_clearance = exported_route.distance(exported_water)
    inside_bounds = exported_square.buffer(-PLAYER_RADIUS).covers(exported_route)
    if not inside_bounds or min(wall_clearance, water_clearance) < PLAYER_RADIUS:
        raise ValueError(f"Walking clearance: inside bounds={inside_bounds}, "
                         f"building={wall_clearance:.4f} m, fountain={water_clearance:.4f} m")
    if any(abs(actual - edge) > 0.5 for actual, edge in zip(connected.bounds, BOUNDS)):
        raise ValueError("The connected walking area does not reach all four sides of the study square")

    return (
        [{"kind": role, "material": material, "sources": sources,
          "geometry": mapping(area.normalize())} for role, material, sources, area in surfaces],
        bays, mapping(exported_route.normalize()),
        mapping(frontage.normalize()),
        {
            "line_counts": dict(counts),
            "clipped_line_length_m": round(total_length, 2),
            "plaza_sources": sorted(key for key, *_ in plazas),
            "fountain_sources": sorted(key for key, _ in fountains),
            "excluded_grade_separated_ways": sorted(excluded_passages),
            "source_geometry_repairs": repairs,
            "input_conflicts": conflicts,
            "surface_overlap_m2": round(overlap, 8),
            "building_overlap_m2": round(building_overlap, 8),
            "outside_bounds_m2": round(outside, 8),
            "tolerance_m2": AREA_TOLERANCE,
            "connected_walking_area_m2": round(connected.area, 2),
            "connected_walking_bounds": connected.bounds,
            "minimum_building_clearance_m": round(wall_clearance, 4),
            "minimum_fountain_clearance_m": round(water_clearance, 4),
        },
    )
