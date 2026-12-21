import { BufferGeometry, Color, Float32BufferAttribute, Mesh } from 'three';
import { facadeMaterial, masonry } from './materials.js';

/** @import { ColorRepresentation } from 'three' */
/** @import { OsmFeature } from '../types' */

// Facade coordinates run along one frontage: u in metres from its start
// vertex, y up from the pavement, and an optional third value that sets the
// offset out from the wall for that vertex instead of the face depth.

/**
 * Plan or facade points; tuples are not required.
 * @typedef {readonly (readonly number[])[]} Outline
 */

/**
 * Draws an axis-aligned panel `depth` metres in front of the wall.
 * @callback Rectangle
 * @param {number} left
 * @param {number} bottom
 * @param {number} width
 * @param {number} height
 * @param {ColorRepresentation} shade
 * @param {number} [depth]
 * @returns {void}
 */

/**
 * Draws a convex outline, counterclockwise in facade coordinates.
 * @callback Polygon
 * @param {Outline} points
 * @param {ColorRepresentation} shade
 * @param {number} [depth]
 * @returns {void}
 */

/**
 * Draws one frontage of `length` metres.
 * @callback Draw
 * @param {number} length
 * @param {Rectangle} rectangle
 * @param {Polygon} polygon
 * @returns {void}
 */

/**
 * A directed outline edge, exterior on its left in scene coordinates, and
 * what to draw on it.
 * @typedef {[start: readonly number[], end: readonly number[], draw: Draw]} Frontage
 */

/**
 * A round-arched opening from `bottom`, its arch springing at `spring`.
 * @param {number} x Centre along the frontage.
 * @param {number} bottom
 * @param {number} width
 * @param {number} spring
 * @param {number} rise
 * @returns {number[][]}
 */
export function arch(x, bottom, width, spring, rise) {
    const half = width / 2;
    const outline = [
        [x - half, bottom],
        [x + half, bottom],
    ];
    for (let step = 0; step <= 10; step++) {
        const angle = (Math.PI * step) / 10;
        outline.push([x + half * Math.cos(angle), spring + rise * Math.sin(angle)]);
    }
    return outline;
}

/**
 * @param {number} x Centre along the frontage.
 * @param {number} bottom
 * @param {number} width
 * @param {number} height
 * @param {Rectangle} rectangle
 */
export function framedWindow(x, bottom, width, height, rectangle) {
    rectangle(
        x - width / 2 - 0.13,
        bottom - 0.11,
        width + 0.26,
        height + 0.22,
        masonry.archStone,
        0.05,
    );
    rectangle(x - width / 2, bottom, width, height, masonry.glass, 0.08);
    rectangle(x, bottom, 0.07, height, masonry.wood, 0.1);
    rectangle(x - width / 2, bottom + height * 0.67, width, 0.07, masonry.wood, 0.1);
}

/**
 * @param {number} x Centre along the frontage.
 * @param {number} bottom
 * @param {number} width
 * @param {number} spring
 * @param {number} rise
 * @param {Rectangle} rectangle
 * @param {Polygon} polygon
 */
export function archedWindow(x, bottom, width, spring, rise, rectangle, polygon) {
    polygon(arch(x, bottom - 0.08, width + 0.27, spring, rise + 0.16), masonry.archStone, 0.065);
    polygon(arch(x, bottom, width, spring, rise), masonry.glass, 0.09);
    rectangle(x - width / 2, spring - 0.18, width, 0.09, masonry.wood, 0.11);
    rectangle(x - 0.035, bottom, 0.07, spring + rise - bottom, masonry.wood, 0.11);
}

/**
 * A named relief mesh for `building`, or null unless its version, height and
 * every frontage edge still match the snapshot.
 * @param {OsmFeature} building
 * @param {number} version
 * @param {number} height
 * @param {string} name
 * @param {readonly Frontage[]} frontages
 */
export function createFacadeRelief(building, version, height, name, frontages) {
    if (
        building.osm_version !== version ||
        building.height_m?.value !== height ||
        building.geometry.type !== 'Polygon'
    )
        return null;

    const [outline] = building.geometry.coordinates;
    const matches = (point, anchor) => point[0] === anchor[0] && point[1] === anchor[1];
    for (const [start, end] of frontages) {
        const found = outline.some(
            (point, i) =>
                i < outline.length - 1 && matches(point, start) && matches(outline[i + 1], end),
        );
        if (!found) return null;
    }
    const mesh = new Mesh(reliefGeometry(frontages), facadeMaterial);
    mesh.name = name;
    return mesh;
}

/**
 * Merges the drawn frontages into one vertex-coloured geometry.
 * @param {readonly Frontage[]} frontages
 */
export function reliefGeometry(frontages) {
    const positions = [];
    const colors = [];
    const color = new Color();

    for (const [[x, z], [ex, ez], draw] of frontages) {
        const length = Math.hypot(ex - x, ez - z);
        const dx = (ex - x) / length;
        const dz = (ez - z) / length;

        /** @type {{ points: Outline, shade: ColorRepresentation, depth?: number }[]} */
        const faces = [];
        /** @type {Polygon} */
        function polygon(points, shade, depth) {
            // Some builders reverse the same outline for the back face.
            faces.push({ points: points.slice(), shade, depth });
        }

        /** @type {Rectangle} */
        function rectangle(left, bottom, width, height, shade, depth) {
            polygon(
                [
                    [left, bottom],
                    [left + width, bottom],
                    [left + width, bottom + height],
                    [left, bottom + height],
                ],
                shade,
                depth,
            );
        }

        draw(length, rectangle, polygon);

        // Draw projecting layers first so the depth test can reject hidden fragments.
        // Keep ties stable and leave frontages with returns or bevels in authored order.
        if (
            faces.every(
                ({ points, depth }) =>
                    depth !== undefined && points.every((p) => p[2] === undefined),
            )
        ) {
            faces.sort((a, b) => (b.depth ?? 0) - (a.depth ?? 0));
        }

        // The anchored edges have the exterior on their left in scene coordinates.
        // Relief polygons must be convex and ordered counterclockwise in facade coordinates.
        for (const { points, shade, depth = 0 } of faces) {
            color.set(shade);
            for (let i = 1; i < points.length - 1; i++) {
                for (const [u, y, offset = depth] of [points[0], points[i], points[i + 1]]) {
                    positions.push(x + dx * u - dz * offset, y, z + dz * u + dx * offset);
                    colors.push(color.r, color.g, color.b);
                }
            }
        }
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    return geometry;
}

// Only these reviewed directed street edges face the offset
// pavement. A longer probe on a return could reach through a neighbour.
/** @type {Map<number, [version: number, distance: number, street: number[][]]>} */
const offsetFronts = new Map([
    // Штросмајерова 4–16
    [
        77894266,
        [
            3,
            3,
            [
                [-74.12, 50.77],
                [-77.58, 46.04],
            ],
        ],
    ],
    [
        77894252,
        [
            3,
            3,
            [
                [-55.66, 75.67],
                [-62, 67.08],
                [-67.47, 58.94],
                [-74.12, 50.77],
            ],
        ],
    ],
    [
        77894311,
        [
            3,
            3,
            [
                [-36.63, 101.85],
                [-42.11, 94.13],
                [-50.19, 83.39],
                [-55.66, 75.67],
            ],
        ],
    ],
    [
        77894291,
        [
            4,
            3,
            [
                [-27.98, 113.86],
                [-34.04, 105.29],
                [-36.63, 101.85],
            ],
        ],
    ],
    [
        77894340,
        [
            4,
            3,
            [
                [-18.75, 125.9],
                [-27.98, 113.86],
            ],
        ],
    ],
    [
        77894366,
        [
            4,
            3,
            [
                [-9.23, 138.77],
                [-16.64, 129.35],
                [-18.75, 125.9],
            ],
        ],
    ],
    [
        77894386,
        [
            3,
            3,
            [
                [2.29, 155.08],
                [-9.23, 138.77],
            ],
        ],
    ],
    // Аге Мамужића 3–9
    [
        77810070,
        [
            3,
            2,
            [
                [60.13, 98.84],
                [65.1, 105.81],
            ],
        ],
    ],
    [
        77810092,
        [
            4,
            2,
            [
                [71.51, 115.37],
                [82.12, 130.49],
            ],
        ],
    ],
    [
        77810146,
        [
            3,
            2,
            [
                [82.12, 130.49],
                [89.47, 140.43],
            ],
        ],
    ],
    [
        77810090,
        [
            3,
            2,
            [
                [89.25, 141.33],
                [100.37, 156.59],
            ],
        ],
    ],
    // Браће Радића 2, 8, 10 and the frontage beside the library
    [
        77810171,
        [
            5,
            1.5,
            [
                [123.81, 49.7],
                [121.77, 42.86],
            ],
        ],
    ],
    [
        77810190,
        [
            5,
            1.5,
            [
                [142.04, 102.12],
                [134.5, 81.69],
            ],
        ],
    ],
    [
        1029437605,
        [
            3,
            1.5,
            [
                [147.71, 115.06],
                [142.04, 102.12],
            ],
        ],
    ],
    [
        79469504,
        [
            1,
            2,
            [
                [142.61, 56.73],
                [151.12, 80.82],
            ],
        ],
    ],
    // Димитрија Туцовића 2–5
    [
        77685155,
        [
            3,
            2.75,
            [
                [-116.71, -146.61],
                [-98.38, -114.08],
            ],
        ],
    ],
    [
        77685066,
        [
            4,
            2.75,
            [
                [-122.05, -118.9],
                [-132.42, -136.82],
                [-132.28, -137.33],
                [-134.67, -141.57],
            ],
        ],
    ],
    [
        77685227,
        [
            5,
            2.75,
            [
                [-128.44, -167.59],
                [-117.59, -146.62],
            ],
        ],
    ],
    [
        77685192,
        [
            2,
            2.75,
            [
                [-134.99, -141.45],
                [-143.7, -157.01],
            ],
        ],
    ],
    // Трг цара Јована Ненада, near the northern walk boundary
    [
        77765206,
        [
            4,
            0.5,
            [
                [0.02, -147.97],
                [-6.42, -152.94],
            ],
        ],
    ],
    [
        77685235,
        [
            4,
            3.5,
            [
                [-50.72, -133.44],
                [-26.2, -155.71],
            ],
        ],
    ],
]);

// These short segments continue a street wall and fit one framed window.
// Keep the standard 3 m minimum on recesses and unreviewed walls.
/** @type {Map<number, [version: number, street: number[][]]>} */
const shortFronts = new Map([
    [
        77765211,
        [
            4,
            [
                [7.89, -142.08],
                [5.86, -143.78],
            ],
        ],
    ],
    [
        77765206,
        [
            4,
            [
                [-27.85, -135.12],
                [-29.43, -133.41],
            ],
        ],
    ],
]);

/**
 * @param {OsmFeature} building
 * @param {readonly number[]} start
 * @param {readonly number[]} end
 * @param {(number | number[][])[] | undefined} front Version first, street polyline last.
 */
function matchesFront(building, start, end, front) {
    if (building.osm_type !== 'way' || !front || building.osm_version !== front[0]) return false;
    const points = /** @type {number[][]} */ (front.at(-1));
    return points.some(
        ([x, z], i) =>
            i > 0 &&
            x === end[0] &&
            z === end[1] &&
            points[i - 1][0] === start[0] &&
            points[i - 1][1] === start[1],
    );
}

/**
 * @param {OsmFeature} building
 * @param {readonly number[]} start
 * @param {readonly number[]} end
 */
function pavementDistance(building, start, end) {
    const front = offsetFronts.get(building.osm_id);
    return front && matchesFront(building, start, end, front) ? front[1] : 1;
}

// Use the imported street frontage mask to skip party walls and inaccessible back yards.
/**
 * Window relief on the street-facing edges of a plain footprint.
 * @param {OsmFeature} building
 * @param {(x: number, z: number) => boolean} blocked True off the walkable street.
 */
export function streetWindows(building, blocked) {
    if (!building.height_m) return null;
    const [outline] = building.geometry.coordinates;
    const height = building.height_m.value;
    // Трг цара Јована Ненада 9 has two confirmed levels but no observation
    // date. Use the count for windows only while the import retains 9 m.
    const twoRows =
        building.osm_type === 'way' &&
        building.osm_id === 77765208 &&
        building.osm_version === 6 &&
        building.height_m.rule === '9 m fallback';
    const rows = building.levels?.value ?? (twoRows ? 2 : Math.max(1, Math.round(height / 3.3)));
    const floor = height / rows;
    /** @type {Frontage[]} */
    const frontages = [];

    for (let i = 1; i < outline.length; i++) {
        const start = outline[i - 1];
        const end = outline[i];
        const dx = end[0] - start[0];
        const dz = end[1] - start[1];
        const length = Math.hypot(dx, dz);
        if (length < 3 && !matchesFront(building, start, end, shortFronts.get(building.osm_id)))
            continue;
        const bays = Math.round(length / 3.6);
        const spacing = length / bays;
        const width = Math.min(1.55, spacing * 0.52);
        const distance = pavementDistance(building, start, end);
        const visible = [];
        for (let bay = 0; bay < bays; bay++) {
            const fraction = (bay + 0.5) / bays;
            const x = start[0] + fraction * dx;
            const z = start[1] + fraction * dz;
            if (blocked(x - (distance * dz) / length, z + (distance * dx) / length)) continue;
            visible.push(fraction * length - width / 2);
        }
        if (!visible.length) continue;
        frontages.push([
            start,
            end,
            (_, rectangle) => {
                for (const left of visible) {
                    for (let row = 0; row < rows; row++) {
                        const sill = (row + 0.24) * floor;
                        const pane = floor * 0.56;
                        rectangle(
                            left - 0.12,
                            sill - 0.12,
                            width + 0.24,
                            pane + 0.24,
                            masonry.trim,
                            0.035,
                        );
                        rectangle(left, sill, width, pane, masonry.glass, 0.06);
                        rectangle(left + width / 2 - 0.04, sill, 0.08, pane, masonry.wood, 0.085);
                        rectangle(left, sill + pane * 0.69, width, 0.08, masonry.wood, 0.085);
                    }
                }
            },
        ]);
    }
    return frontages.length ? reliefGeometry(frontages) : null;
}
