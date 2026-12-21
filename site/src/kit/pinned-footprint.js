// A procedural model replaces an OSM footprint only while the snapshot still
// holds the element it was surveyed against. Any upstream edit to the pinned
// fields returns null, and the walk falls back to the plain extrusion.

/** @import { Ring, SceneBuilding } from '../types' */

/** @typedef {readonly (readonly number[])[]} Points Any run of plan points. */

/**
 * @typedef {object} Pin
 * @property {SceneBuilding['osm_type']} [type] Defaults to 'way'.
 * @property {number} [id]
 * @property {number} [version]
 * @property {number} [levels] The expected `levels.value`.
 * @property {number} [rings] Ring count, courtyards included. Defaults to 1.
 * @property {{ origin?: string, rule?: string, value?: number }} [height]
 */

/**
 * The outer ring of `building` if it still matches `pin`, otherwise null.
 * Fields left out of `pin` are not checked; `height` compares each given key
 * of `height_m` (`origin`, `rule`, `value`).
 * @param {SceneBuilding} building
 * @param {Pin} pin
 * @returns {Ring | null}
 */
export function pinnedRing(building, pin) {
    const { type = 'way', id, version, levels, rings = 1, height = {} } = pin;
    const { geometry } = building;
    if (
        building.osm_type !== type ||
        (id !== undefined && building.osm_id !== id) ||
        (version !== undefined && building.osm_version !== version) ||
        (levels !== undefined && building.levels?.value !== levels) ||
        geometry.type !== 'Polygon' ||
        geometry.coordinates.length !== rings
    )
        return null;
    for (const [key, expected] of Object.entries(height)) {
        if (building.height_m?.[key] !== expected) return null;
    }
    return geometry.coordinates[0];
}

/**
 * True when `points` lie on consecutive vertices of `ring` from index `first`.
 * @param {Points} ring
 * @param {Points} points
 */
export function runsAlong(ring, points, first = 0) {
    return points.every(([x, z], i) => {
        const point = ring[first + i];
        return point?.[0] === x && point[1] === z;
    });
}

/**
 * True when `ring` has exactly the vertices of `outline`.
 * @param {Points} ring
 * @param {Points} outline
 */
export function sameRing(ring, outline) {
    return ring.length === outline.length && runsAlong(ring, outline);
}
