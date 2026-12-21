"""Build the P0.2 building scene and review the retained OSM baseline."""

import argparse
import csv
import json
import re
import sys
from collections import Counter
from datetime import date
from itertools import combinations
from math import ceil, floor
from pathlib import Path
from xml.etree import ElementTree as ET

from shapely import box, set_precision, union_all
from shapely.affinity import affine_transform
from shapely.geometry import mapping

from check_snapshot import SURVEY_DIR, read_snapshot
from osm_geometry import OsmGeometry, tags, validate
from osm_surfaces import BOUNDS, PLAYER_RADIUS, SPAWN, build_surfaces


CITY_HALL = ("relation", "1180039")
CITY_HALL_PARTS = {
    ("relation", "21304031"): (85.2, "height", "76"),
    ("relation", "21304032"): (4465.0, "building:levels", "4"),
}
PART_TOLERANCE_M2 = 1e-6
# Way IDs corresponding to the 19 omitted references in PRELIMINARY_SELECTION.md.
DRAFT_OMISSIONS = {
    "77765201", "77894278", "77894343", "77894247", "77894338", "77894309",
    "77691104", "77894334", "77691081", "77894357", "673392490", "77894354",
    "77691075", "77685221", "77685082", "77685091", "79130419", "77685200",
    "77685170",
}
OBSERVATION_FIELDS = ("status", "observed_levels", "observed_on", "source", "notes")
ATTRIBUTION = {
    "credit": "© OpenStreetMap contributors",
    "source": "https://www.openstreetmap.org/copyright",
    "license": "https://opendatacommons.org/licenses/odbl/1-0/",
}


def osm_label(key):
    return "/".join(key)


def collect_footprints(root, geometry, square):
    buildings = {}
    parts = {}
    relation_members = set()
    for element in root:
        attributes = tags(element)
        is_part = attributes.get("building:part", "no") != "no"
        if not is_part and attributes.get("building", "no") == "no":
            continue

        key = element.tag, element.attrib["id"]
        try:
            footprint, members = geometry.footprint(element, attributes)
        except (KeyError, ValueError) as error:
            raise ValueError(f"{osm_label(key)}: {error}") from error

        if footprint.intersects(square):
            record = {
                "version": int(element.attrib["version"]),
                "tags": attributes,
                "footprint": footprint,
            }
            if is_part:
                parts[key] = record
            else:
                buildings[key] = record
                relation_members.update(members)

    duplicate_ways = sorted(
        (kind, osm_id) for kind, osm_id in buildings
        if kind == "way" and osm_id in relation_members
    )
    for key in duplicate_ways:
        del buildings[key]
    return buildings, parts, duplicate_ways


def read_register():
    rows = {}
    refs = set()
    with (SURVEY_DIR / "buildings.csv").open(encoding="utf-8", newline="") as stream:
        for row in csv.DictReader(stream):
            key = row["osm_type"], row["osm_id"]
            ref = int(row["ref"])
            if key in rows or ref in refs:
                raise ValueError(f"duplicate survey key or reference: {osm_label(key)}, ref {ref}")
            rows[key] = row
            refs.add(ref)
    return rows


def positive_levels(value):
    if re.fullmatch(r"[0-9]+", value) and int(value) > 0:
        return int(value)
    return None


def building_metadata(key, building, row):
    attributes = building["tags"]
    notes = []
    if row:
        observation = {field: row[field] for field in OBSERVATION_FIELDS}
        count = positive_levels(row["observed_levels"])
        osm = positive_levels(attributes.get("building:levels", ""))
        if int(row["version"]) != building["version"]:
            notes.append("OSM version differs from the survey register")
        if row["osm_levels"] != attributes.get("building:levels", ""):
            notes.append("OSM levels differ from the survey register")
        if row["status"] == "review" or (count and osm and count != osm):
            notes.append("Survey evidence needs review")
        if row["status"] == "observed" or row["observed_levels"]:
            if count is None:
                notes.append("Observed floor count must be a positive integer")
        if row["status"] in ("observed", "review") or row["observed_levels"]:
            if not row["source"].strip():
                notes.append("Missing observation source")
            try:
                if date.fromisoformat(row["observed_on"]).isoformat() != row["observed_on"]:
                    raise ValueError
            except ValueError:
                notes.append("Missing or invalid observation date")
        observed_levels = count if row["status"] == "observed" and not notes else None
    else:
        observation = None
        observed_levels = None

    return {
        "osm_type": key[0],
        "osm_id": int(key[1]),
        "osm_version": building["version"],
        "ref": int(row["ref"]) if row else None,
        "tags": attributes,
        "observation": observation,
        "review": notes,
        **height_fields(attributes, observed_levels),
    }


def height_fields(attributes, observed_levels):
    levels = None
    if observed_levels:
        levels = {"value": observed_levels, "origin": "observed"}
    elif osm_levels := positive_levels(attributes.get("building:levels", "")):
        levels = {"value": osm_levels, "origin": "osm"}

    # Plain OSM heights are in meters. Explicit meters and feet are also supported.
    height = re.fullmatch(r"([0-9]+(?:\.[0-9]+)?)\s*(m|ft)?", attributes.get("height", "").strip())
    if height and float(height[1]) > 0:
        meters = float(height[1]) * (0.3048 if height[2] == "ft" else 1)
        result = {"value": round(meters, 2), "origin": "osm", "rule": "height tag in meters"}
    elif levels:
        result = {"value": round(levels["value"] * 3.3, 2), "origin": "estimated",
                  "rule": "levels × 3.3 m"}
    else:
        result = {"value": 9, "origin": "estimated", "rule": "9 m fallback"}
    return {"levels": levels, "height_m": result}


def count_holes(geometry):
    polygons = geometry.geoms if geometry.geom_type == "MultiPolygon" else [geometry]
    return sum(len(polygon.interiors) for polygon in polygons)


def compare_baseline(buildings, parts, register, square, duplicate_ways, selected):
    counts = dict(Counter(key[0] for key in buildings))
    inside = sum(square.covers(item["footprint"]) for item in buildings.values())
    inventory = {
        "total": len(buildings), "by_type": counts, "inside": inside,
        "crossing_or_touching": len(buildings) - inside, "selected": len(selected),
        "osm_height": sum("height" in item["tags"] for item in buildings.values()),
        "osm_levels": sum("building:levels" in item["tags"] for item in buildings.values()),
    }
    expected = {"total": 97, "by_type": {"way": 93, "relation": 4}, "inside": 59,
                "crossing_or_touching": 38, "selected": 78, "osm_height": 0, "osm_levels": 9}
    differences = [
        f"{name}: expected {value}, got {inventory[name]}"
        for name, value in expected.items() if inventory[name] != value
    ]
    for name, keys in (
        ("Survey rows without a building", register.keys() - buildings.keys()),
        ("Buildings without a survey row", buildings.keys() - register.keys()),
        ("Building ways duplicated by a relation", duplicate_ways),
        ("Draft omissions absent from the inventory",
         {("way", way) for way in DRAFT_OMISSIONS} - buildings.keys()),
        ("Unexpected or missing building parts", parts.keys() ^ CITY_HALL_PARTS.keys()),
    ):
        if keys:
            differences.append(f"{name}: {', '.join(map(osm_label, sorted(keys)))}")

    hall = buildings.get(CITY_HALL)
    hall_check = {}
    if hall is None:
        differences.append(f"Missing City Hall {osm_label(CITY_HALL)}")
    elif CITY_HALL_PARTS.keys() <= parts.keys():
        parent = hall["footprint"]
        footprints = [parts[key]["footprint"] for key in CITY_HALL_PARTS]
        coverage_difference = union_all(footprints).symmetric_difference(parent).area
        overlap = sum(a.intersection(b).area for a, b in combinations(footprints, 2))
        hall_check = {
            "osm_key": osm_label(CITY_HALL), "courtyards": count_holes(parent),
            "area_m2": parent.area, "parts": {},
            "symmetric_difference_m2": coverage_difference, "overlap_m2": overlap,
            "tolerance_m2": PART_TOLERANCE_M2,
        }
        if count_holes(parent) != 4 or round(parent.area, 1) != 4550.2:
            differences.append(f"{osm_label(CITY_HALL)}: expected four courtyards and 4550.2 m²")
        for key, (area, tag, value) in CITY_HALL_PARTS.items():
            part = parts[key]
            hall_check["parts"][osm_label(key)] = {
                "area_m2": part["footprint"].area, tag: part["tags"].get(tag),
            }
            if round(part["footprint"].area, 1) != area or part["tags"].get(tag) != value:
                differences.append(f"{osm_label(key)}: expected {area} m² and {tag}={value}")
        if max(coverage_difference, overlap) > PART_TOLERANCE_M2:
            differences.append(f"{osm_label(CITY_HALL)}: part coverage or overlap exceeds "
                               f"{PART_TOLERANCE_M2} m²")
    return inventory, hall_check, differences


def local_geometry(key, footprint, center):
    east, north = center
    local = affine_transform(footprint, [1, 0, 0, -1, -east, north])
    try:
        rounded = validate(set_precision(local, 0.01, mode="pointwise"))
    except ValueError as error:
        raise ValueError(f"{osm_label(key)} after rounding: {error}") from error
    return mapping(rounded.normalize())


def overhead_svg(buildings, parts, surfaces):
    paths = []
    xs = [-150, 150]
    zs = [-150, 150]
    surface_colors = {"plaza": "#ded2af", "path": "#cfb88d", "cycleway": "#84474e", "grass": "#879e55",
                      "road": "#a6a79f", "fountain": "#608e99", "seat": "#a89780",
                      "planter": "#879e55"}
    for entry in surfaces + buildings + parts:
        geometry = entry["geometry"]
        polygons = geometry["coordinates"]
        if geometry["type"] == "Polygon":
            polygons = [polygons]
        rings = []
        for polygon in polygons:
            for ring in polygon:
                xs.extend(x for x, _ in ring)
                zs.extend(z for _, z in ring)
                rings.append("M " + " L ".join(f"{x:.2f},{z:.2f}" for x, z in ring) + " Z")
        if "kind" in entry:
            kind = entry["kind"]
            paths.append(f'<path stroke="none" fill="{surface_colors[kind]}" d="{" ".join(rings)}">'
                         f'<title>{kind.capitalize()}</title></path>')
            continue
        color = "#b47332"
        if entry.get("parent"):
            color = "#347c83"
        elif not entry["selected"]:
            color = "#bbc2cb"
        label = f'{entry["osm_type"]}/{entry["osm_id"]}'
        if entry.get("ref"):
            label = f'Ref {entry["ref"]} · {label}'
        paths.append(f'<path fill="{color}" d="{" ".join(rings)}"><title>{label}</title></path>')
    left, top = floor(min(xs)) - 12, floor(min(zs)) - 22
    right, bottom = ceil(max(xs)) + 12, ceil(max(zs)) + 32
    width, height = right - left, bottom - top
    text_x = left + 12
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{left} {top} {width} {height}" '
        f'width="{2 * width}" height="{2 * height}">\n'
        '  <title>Subotica footprints and street surfaces · north up</title>\n'
        '  <desc>Building footprints and clipped road, pedestrian, cycling and fountain surfaces.</desc>\n'
        f'  <rect x="{left}" y="{top}" width="{width}" height="{height}" fill="#faf8f4"/>\n'
        '  <g fill-rule="evenodd" stroke="#353a40" stroke-width=".35">\n    '
        + "\n    ".join(paths)
        + '\n  </g>\n'
        '  <rect x="-150" y="-150" width="300" height="300" fill="none" '
        'stroke="#353a40" stroke-width=".6" stroke-dasharray="3 2"/>\n'
        '  <g font-family="sans-serif" font-size="6" fill="#20242a">\n'
        f'    <text x="{text_x}" y="{top + 13}">Subotica · North up · 300 m study square</text>\n'
        f'    <text x="{text_x}" y="{bottom - 18}">Orange: draft · Gray: omitted · Teal: City Hall parts</text>\n'
        '    <a href="https://www.openstreetmap.org/copyright">'
        f'<text x="{text_x}" y="{bottom - 8}">© OpenStreetMap contributors · ODbL 1.0</text></a>\n'
        '  </g>\n</svg>\n'
    )


def run(output):
    root, source_hash = read_snapshot()
    geometry = OsmGeometry(root)
    east, north = geometry.center
    square = box(east - 150, north - 150, east + 150, north + 150)
    buildings, parts, duplicate_ways = collect_footprints(root, geometry, square)
    register = read_register()
    selected = buildings.keys() - {("way", way) for way in DRAFT_OMISSIONS}
    inventory, hall_check, differences = compare_baseline(
        buildings, parts, register, square, duplicate_ways, selected
    )
    if differences:
        raise ValueError("Baseline differences:\n- " + "\n- ".join(differences))

    entries = []
    excluded = []
    for key, building in sorted(buildings.items()):
        entry = building_metadata(key, building, register[key])
        entry["selected"] = key in selected
        entry["geometry"] = local_geometry(key, building["footprint"], geometry.center)
        if key == CITY_HALL:
            entry["height_m"] = None
        if key not in selected:
            reason = ("Courtyard observation" if key[1] == "673392490"
                      else "Screened in the preliminary visibility pass")
            excluded.append({"osm_key": osm_label(key), "ref": entry["ref"],
                             "status": "needs_review", "reason": reason})
        entries.append(entry)

    part_entries = [
        {**building_metadata(key, part, None), "parent": osm_label(CITY_HALL),
         "geometry": local_geometry(key, part["footprint"], geometry.center)}
        for key, part in sorted(parts.items())
    ]
    # Retain the surveyed yard buildings in the inventory and scene records.
    for entry in entries:
        if entry["osm_type"] == "way" and (entry["osm_id"], entry["osm_version"]) in (
            (77894352, 1), (77894350, 2), (1015962587, 1)
        ):
            entry["hidden_yard"] = True
    surfaces, walkable, frontage, surface_report = build_surfaces(root, geometry, entries)
    scene = {
        "schema_version": 3, "source_sha256": source_hash, "attribution": ATTRIBUTION,
        "crs": "EPSG:32634", "units": "m", "axes": ["east", "south"],
        "center_utm": [east, north], "bounds": BOUNDS, "spawn": SPAWN,
        "player_radius_m": PLAYER_RADIUS, "surfaces": surfaces, "walkable": walkable,
        "street_frontage": frontage,
        "buildings": [
            {name: value for name, value in entry.items() if name not in ("observation", "review")}
            for entry in entries if entry["selected"]
        ],
        "building_parts": part_entries,
    }
    report = {
        "source_sha256": source_hash, "attribution": ATTRIBUTION,
        "inventory": inventory, "city_hall": hall_check, "baseline_differences": differences,
        "surfaces": surface_report,
        "pending_selection_review": sorted(excluded, key=lambda entry: entry["ref"]),
        "buildings": [
            {name: value for name, value in entry.items() if name != "geometry"}
            for entry in entries
        ],
    }
    output.mkdir(parents=True, exist_ok=True)
    for name, data in (("scene.json", scene), ("quality-report.json", report)):
        (output / name).write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n",
                                   encoding="utf-8")
    (output / "overhead.svg").write_text(overhead_svg(entries, part_entries, surfaces), encoding="utf-8")
    print(f"Verified {inventory['total']} buildings ({inventory['selected']} in the draft), "
          f"{hall_check['courtyards']} City Hall courtyards and {len(parts)} parts.")
    print(f"Verified {sum(surface_report['line_counts'].values())} street and path centerlines, "
          f"{len(surface_report['plaza_sources'])} pedestrian areas and "
          f"{len(surface_report['fountain_sources'])} fountains.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=Path("build/import"))
    try:
        run(parser.parse_args().output)
    except (ValueError, OSError, EOFError, ET.ParseError) as error:
        print(f"Building import failed: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
