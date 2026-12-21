// Shapes of build/import/scene.json as the client reads them. The importer
// (scripts/import_buildings.py) is the source of truth; docs/ARCHITECTURE.md
// describes the fields. Import into JS with:
//   /** @import { SceneBuilding } from '../types' */
//
// The records stay as loose as a JSON import types them (strings, number[]),
// so `import scene from '…/scene.json'` passes without casts. Comments give
// the values the importer actually writes.

/** A plan point in metres: x east, z south of the scene centre. */
export type Point2 = [x: number, z: number];

/** A closed ring of [x, z] points: the last point repeats the first. */
export type Ring = number[][];

/** A measured or estimated quantity and where it came from. */
export interface Measure {
    value: number;
    origin: string;
    /** How an estimate was derived, such as '9 m fallback' or 'levels × 3.3 m'. */
    rule?: string;
}

export interface PolygonGeometry {
    /** Always 'Polygon'. */
    type: string;
    /** The outer ring first, then courtyards. */
    coordinates: Ring[];
}

/** Fields common to buildings and building parts. */
export interface OsmFeature {
    /** 'way' or 'relation'. */
    osm_type: string;
    osm_id: number;
    osm_version: number;
    tags: Record<string, string | undefined>;
    /** Null where the walk draws the building from its parts (City Hall). */
    height_m: Measure | null;
    levels: Measure | null;
    geometry: PolygonGeometry;
}

export interface SceneBuilding extends OsmFeature {
    ref: number;
    selected: boolean;
    hidden_yard?: boolean;
}

export interface SceneBuildingPart extends OsmFeature {
    /** Parts carry no survey reference. */
    ref: null;
    /** The parent relation, such as 'relation/1180039'. */
    parent: string;
    observation: unknown;
    review: unknown[];
}
