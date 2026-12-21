// Shapes of build/import/scene.json as the client reads them. The importer
// (scripts/import_buildings.py) is the source of truth; docs/ARCHITECTURE.md
// describes the fields. Import into JS with:
//   /** @import { SceneBuilding } from '../types' */

/** A plan point in metres: x east, z south of the scene centre. */
export type Point2 = [x: number, z: number];

/** A closed ring: the last point repeats the first. */
export type Ring = Point2[];

/** A measured or estimated quantity and where it came from. */
export interface Measure {
    value: number;
    origin: string;
    /** How an estimate was derived, such as '9 m fallback' or 'levels × 3.3 m'. */
    rule?: string;
}

export interface PolygonGeometry {
    type: 'Polygon';
    /** The outer ring first, then courtyards. */
    coordinates: Ring[];
}

export interface SceneBuilding {
    osm_type: 'way' | 'relation';
    osm_id: number;
    osm_version: number;
    ref: number;
    tags: Record<string, string>;
    /** Null where the walk draws the building from its parts (City Hall). */
    height_m: Measure | null;
    levels: Measure | null;
    selected: boolean;
    hidden_yard?: true;
    geometry: PolygonGeometry;
}

export interface SceneBuildingPart extends Omit<SceneBuilding, 'selected' | 'hidden_yard'> {
    /** The parent relation, such as 'relation/1180039'. */
    parent: string;
    observation: unknown;
    review: unknown[];
}
