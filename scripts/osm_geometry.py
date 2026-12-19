"""Assemble OSM building outlines in UTM zone 34N."""

from collections import defaultdict

from pyproj import Transformer
from shapely import MultiPolygon, Polygon, is_valid_reason


def tags(element):
    return {tag.attrib["k"]: tag.attrib["v"] for tag in element.findall("tag")}


def closed_rings(fragments):
    rings = []
    open_ways = {}
    ends = defaultdict(list)
    for way_id, nodes in fragments:
        if len(nodes) < 2:
            raise ValueError(f"way/{way_id} has fewer than two nodes")
        if nodes[0] == nodes[-1]:
            rings.append(nodes)
        else:
            open_ways[way_id] = nodes
            ends[nodes[0]].append(way_id)
            ends[nodes[-1]].append(way_id)

    for node, ways in ends.items():
        if len(ways) != 2:
            raise ValueError(f"open or ambiguous ring at node/{node}: ways {ways}")

    while open_ways:
        _, nodes = open_ways.popitem()
        ring = list(nodes)
        while ring[-1] != ring[0]:
            next_way = next(way for way in ends[ring[-1]] if way in open_ways)
            nodes = open_ways.pop(next_way)
            if nodes[0] != ring[-1]:
                nodes = nodes[::-1]
            ring.extend(nodes[1:])
        rings.append(ring)
    return rings


def validate(geometry):
    if geometry.is_empty or not geometry.is_valid or geometry.area <= 0:
        raise ValueError(f"invalid polygon: {is_valid_reason(geometry)}")
    return geometry


class OsmGeometry:
    def __init__(self, root):
        projection = Transformer.from_crs(4326, 32634, always_xy=True)
        self.center = projection.transform(19.66455239, 46.09969053, errcheck=True)
        self.nodes = {
            node.attrib["id"]: projection.transform(
                float(node.attrib["lon"]), float(node.attrib["lat"]), errcheck=True
            )
            for node in root.findall("node")
        }
        self.ways = {
            way.attrib["id"]: [node.attrib["ref"] for node in way.findall("nd")]
            for way in root.findall("way")
        }

    def rings(self, member_ids):
        fragments = [(way_id, self.ways[way_id]) for way_id in member_ids]
        return [
            validate(Polygon([self.nodes[node] for node in ring]))
            for ring in closed_rings(fragments)
        ]

    def footprint(self, element, attributes, *, validate_relation=validate):
        if element.tag == "way":
            way_id = element.attrib["id"]
            ring, = self.rings([way_id])
            return ring, set()

        if attributes.get("type") != "multipolygon":
            raise ValueError("expected a multipolygon relation")
        members = defaultdict(list)
        seen = set()
        for member in element.findall("member"):
            way_id = member.attrib["ref"]
            role = member.get("role")
            if member.get("type") != "way" or role not in ("outer", "inner"):
                raise ValueError(f"unexpected multipolygon member {member.attrib}")
            if way_id in seen:
                raise ValueError(f"duplicate member way/{way_id}")
            seen.add(way_id)
            members[role].append(way_id)

        shells = self.rings(members["outer"])
        holes = [[] for _ in shells]
        for inner in self.rings(members["inner"]):
            parents = [i for i, shell in enumerate(shells) if shell.covers(inner)]
            if not parents:
                raise ValueError("inner ring has no containing outer ring")
            parent = min(parents, key=lambda i: shells[i].area)
            holes[parent].append(inner.exterior.coords)

        polygons = [Polygon(shell.exterior, holes[i]) for i, shell in enumerate(shells)]
        footprint = polygons[0] if len(polygons) == 1 else MultiPolygon(polygons)
        return validate_relation(footprint), seen
