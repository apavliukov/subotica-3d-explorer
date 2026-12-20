"""Build the rendered surfaces and the connected walking area for the study square."""

from collections import Counter, defaultdict
from itertools import combinations
import re

from shapely import (
    LineString, Point, Polygon, box, get_parts, is_valid_reason, make_valid, polygonize,
    set_precision, union_all,
)
from shapely.affinity import affine_transform
from shapely.geometry import mapping, shape

from osm_geometry import tags, validate


BOUNDS = (-150, -150, 150, 150)
SPAWN = (-30, -61)
PLAYER_RADIUS = 0.3
GRID = 0.01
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
    garden = union_all(plots).difference(crossing)
    yard = Polygon([(-130, 125), (-103, 127), (-100, 149), (-133, 149)])
    # Round sharp tips and remove narrow slivers without growing over paving.
    return set_precision(garden.union(yard).buffer(-0.55).buffer(0.55, quad_segs=4), GRID)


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
    water = union_all([area for _, area in fountains], grid_size=GRID).difference(walls)
    obstacles = union_all([walls, water], grid_size=GRID)
    mapped_plazas = union_all([area for _, _, area, _ in plazas], grid_size=GRID)
    groups = defaultdict(list)
    conflicts = {}
    for key, layer, area, _ in plazas + ways:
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
              ("fountain", "water", sorted(key for key, _ in fountains), polygonal(water))]
    for role in SURFACE_PRIORITY:
        for material in FINISH_PRIORITY:
            sources = groups[role, material]
            if sources:
                area = union_all([area for _, area in sources], grid_size=GRID)
                layers.append((role, material, sorted(key for key, _ in sources), area))
    layers.append(("grass", "grass", [], garden_lawns(square, layers)))
    surfaces = partition_surfaces(layers)

    # Keep the street mask for window placement independent of free movement.
    streets = union_all([area for _, _, area, allowed in plazas + ways if allowed], grid_size=GRID)
    frontage = connected_area(streets.difference(obstacles).intersection(square))
    visible = union_all([shape(entry["geometry"]) for entry in buildings
                         if entry["selected"] and not entry.get("hidden_yard")], grid_size=GRID)
    connected = connected_area(square.difference(visible.union(water)))

    # Re-read the final coordinates without the overlay precision model to detect
    # sub-centimetre overlaps in the actual browser meshes.
    exported = [shape(mapping(area)) for *_, area in surfaces]
    overlap = sum(first.intersection(second).area for first, second in combinations(exported, 2))
    exported_walls = shape(mapping(footprints))
    exported_square = box(*BOUNDS)
    building_overlap = sum(area.intersection(exported_walls).area for area in exported)
    outside = sum(area.difference(exported_square).area for area in exported)
    if max(overlap, building_overlap, outside) > AREA_TOLERANCE:
        raise ValueError(f"Surface geometry conflicts in m²: layers={overlap:.8f}, "
                         f"buildings={building_overlap:.8f}, outside={outside:.8f}")
    exported_route = shape(mapping(validate(connected)))
    exported_water = next(area for (role, *_), area in zip(surfaces, exported) if role == "fountain")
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
        mapping(exported_route.normalize()),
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
