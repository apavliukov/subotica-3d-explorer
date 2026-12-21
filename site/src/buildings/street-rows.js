import { balcony } from '../kit/balcony.js';
import {
    annex,
    entranceGate,
    sandWings,
    sandBlock,
    glassStorey,
    gardenGate,
    greyHouse,
    yardFront,
    mint,
    mintHouse,
    yellowHouse,
} from './age-mamuzica.js';
import { arch, framedWindow, reliefGeometry } from '../kit/facade-relief.js';
import { pinnedRing, runsAlong } from '../kit/pinned-footprint.js';

/** @import { Frontage, Polygon, Rectangle } from '../kit/facade-relief.js' */
/** @import { SceneBuilding } from '../types' */

/** @typedef {{ buildings: SceneBuilding[], player_radius_m?: number }} SceneData */

/**
 * Draws one street edge of a row in place of the default elevation.
 * @callback RowDraw
 * @param {number} edge Index of the street edge.
 * @param {number} top Wall height.
 * @param {number} count Window bays on the edge.
 * @param {number} length
 * @param {Rectangle} rect
 * @param {Polygon} poly
 * @returns {void}
 */

/**
 * @typedef {object} RowShape
 * @property {number} version
 * @property {number} floors
 * @property {string} color
 * @property {number} start Ring index of the first street vertex.
 * @property {number[][]} street
 * @property {number} [top] Wall height; floors × 3.3 m by default.
 * @property {string} [base] Ground-floor colour.
 * @property {boolean} [modern]
 * @property {boolean} [gate]
 * @property {boolean} [backdrop]
 * @property {boolean} [shop]
 * @property {boolean} [blank]
 * @property {number} [lift] Height of a raised ground storey.
 * @property {number} [roofDepth]
 * @property {number} [roofEnd]
 * @property {number} [split] Bay where `second` takes over the colour.
 * @property {string} [second]
 * @property {number} [portal]
 * @property {string} [type] OSM type when not 'way'.
 * @property {number} [rings]
 * @property {RowDraw} [draw]
 * @property {[start: number, counts: number[], points: number[][], firstFloor?: number][]} [sides]
 *   Rear or side runs along consecutive ring vertices.
 */

/**
 * Window bays: one count for the whole street run, or one per street edge.
 * @typedef {{ bays: number, counts?: undefined } | { counts: number[], bays?: undefined }} RowBays
 */

/** @typedef {RowShape & RowBays} Row One reviewed footprint of a street row. */

// Schematic street elevations from the December walkthrough notes. Street
// vertices follow the imported direction, which can oppose walking order.
/** @type {Map<number, Row>} */
const rows = new Map([
    [
        77810116,
        {
            version: 4,
            floors: 6,
            color: '#943e50',
            counts: [5, 1, 4, 5],
            top: 19.8,
            modern: true,
            base: '#faf6ee',
            start: 5,
            street: [
                [123.6, -133.68],
                [144.53, -144.71],
                [140.85, -148.78],
                [126.61, -164.54],
                [112.81, -179.81],
            ],
        },
    ],
    [
        77810171,
        {
            version: 5,
            floors: 2,
            color: '#e8c99f',
            bays: 3,
            top: 10.5,
            gate: true,
            base: '#976044',
            start: 4,
            street: [
                [123.81, 49.7],
                [121.77, 42.86],
            ],
        },
    ],
    [
        79401090,
        {
            version: 2,
            floors: 1,
            color: '#f1c6c7',
            bays: 3,
            start: 3,
            street: [
                [127.27, 59.5],
                [123.81, 49.7],
            ],
        },
    ],
    [
        79130418,
        {
            version: 3,
            floors: 1,
            color: '#faf8f0',
            bays: 4,
            start: 7,
            street: [
                [132.23, 74.8],
                [127.27, 59.5],
            ],
        },
    ],
    [
        77810120,
        {
            version: 2,
            floors: 1,
            color: '#e3ceaa',
            bays: 1,
            roofDepth: 3,
            start: 25,
            street: [
                [133.55, 79.1],
                [132.23, 74.8],
            ],
        },
    ],
    [
        79469504,
        {
            version: 1,
            floors: 2,
            color: '#ebd4b2',
            bays: 7,
            top: 13,
            base: '#e2aaa6',
            backdrop: true,
            start: 0,
            street: [
                [142.61, 56.73],
                [151.12, 80.82],
            ],
        },
    ],
    [
        77810190,
        {
            version: 5,
            floors: 1,
            color: '#dfc7a0',
            counts: [6, 1],
            start: 20,
            street: [
                [142.04, 102.12],
                [134.5, 81.69],
                [133.55, 79.1],
            ],
        },
    ],
    [
        1029437605,
        {
            version: 3,
            floors: 1,
            color: '#faf9f4',
            bays: 4,
            modern: true,
            start: 3,
            street: [
                [147.71, 115.06],
                [142.04, 102.12],
            ],
        },
    ],
    [
        77810150,
        {
            version: 5,
            floors: 2,
            color: '#e6a4ac',
            bays: 4,
            start: 8,
            street: [
                [151.54, 128.12],
                [147.71, 115.06],
            ],
        },
    ],
    [
        77810140,
        {
            version: 3,
            floors: 2,
            color: '#efc354',
            bays: 4,
            start: 2,
            street: [
                [156.15, 139.9],
                [151.54, 128.12],
            ],
        },
    ],
    [
        79130420,
        {
            version: 2,
            floors: 1,
            color: '#79577f',
            counts: [4, 5],
            roofEnd: 1,
            roofDepth: 4,
            start: 5,
            street: [
                [149.53, 163.68],
                [162.93, 155.32],
                [156.15, 139.9],
            ],
        },
    ],
    [
        77810112,
        {
            version: 1,
            floors: 1,
            color: '#e2bd88',
            bays: 2,
            sides: [
                [
                    0,
                    [1],
                    [
                        [36.9, 106.01],
                        [38.27, 108.07],
                    ],
                ],
                [
                    2,
                    [1],
                    [
                        [43.13, 113.22],
                        [46.17, 109.66],
                    ],
                ],
                [
                    5,
                    [3],
                    [
                        [46.98, 98.02],
                        [36.9, 106.01],
                    ],
                ],
            ],
            start: 4,
            street: [
                [51.65, 105.13],
                [46.98, 98.02],
            ],
        },
    ],
    [
        77810070,
        {
            version: 3,
            floors: 1,
            color: mint,
            bays: 3,
            draw: mintHouse,
            sides: [
                [
                    1,
                    [5, 1],
                    [
                        [65.1, 105.81],
                        [81.25, 97.56],
                        [78.55, 92.97],
                    ],
                ],
                [
                    4,
                    [5],
                    [
                        [76.49, 89.39],
                        [60.13, 98.84],
                    ],
                ],
            ],
            start: 0,
            street: [
                [60.13, 98.84],
                [65.1, 105.81],
            ],
        },
    ],
    [
        77810072,
        {
            version: 3,
            floors: 1,
            color: '#aaa9a5',
            bays: 8,
            draw: greyHouse,
            sides: [
                [
                    0,
                    [5, 3],
                    [
                        [46.17, 109.66],
                        [58.1, 127.08],
                        [50.18, 133.6],
                    ],
                ],
                [
                    3,
                    [1, 1, 3],
                    [
                        [53.05, 136.88],
                        [56.05, 134.17],
                        [58.53, 137.31],
                        [68.71, 129.51],
                    ],
                ],
            ],
            start: 6,
            street: [
                [68.71, 129.51],
                [51.65, 105.13],
            ],
        },
    ],
    [
        77810092,
        {
            version: 4,
            floors: 1,
            color: '#e9d6a6',
            bays: 5,
            draw: yellowHouse,
            sides: [
                [
                    7,
                    [5],
                    [
                        [87.05, 105.5],
                        [71.51, 115.37],
                    ],
                ],
            ],
            start: 0,
            street: [
                [71.51, 115.37],
                [82.12, 130.49],
            ],
        },
    ],
    [
        77810192,
        {
            version: 1,
            floors: 1,
            color: '#efc04d',
            counts: [1, 3],
            roofEnd: 1,
            roofDepth: 4,
            sides: [
                [
                    1,
                    [3],
                    [
                        [62.24, 151.43],
                        [70.87, 145.82],
                    ],
                ],
            ],
            start: 2,
            street: [
                [70.87, 145.82],
                [67.77, 141.09],
                [59.14, 146.7],
            ],
        },
    ],
    [
        77810146,
        {
            version: 3,
            floors: 1,
            color: '#f3dfa8',
            bays: 3,
            draw: yellowHouse,
            sides: [
                [
                    2,
                    [1, 1, 0, 2, 2],
                    [
                        [97.45, 135.9],
                        [95.42, 133.08],
                        [99.38, 131.04],
                        [98.96, 130.26],
                        [104.72, 127.16],
                        [101.32, 120.98],
                    ],
                ],
            ],
            start: 0,
            street: [
                [82.12, 130.49],
                [89.47, 140.43],
            ],
        },
    ],
    [
        1187621,
        {
            version: 7,
            floors: 2,
            color: '#debb79',
            counts: [5, 5, 5, 1, 5, 1, 1, 4, 0, 5, 0, 5],
            top: 11.8,
            type: 'relation',
            rings: 3,
            draw: sandWings,
            start: 11,
            street: [
                [108.91, 189.97],
                [98.25, 174.53],
                [89.06, 160.38],
                [79.55, 146.66],
                [75.67, 149.57],
                [58.65, 161.57],
                [54.17, 164.89],
                [57.64, 169.18],
                [64.55, 179.48],
                [63.65, 180.31],
                [72.3, 192.32],
                [73.48, 191.92],
                [83.56, 206.5],
            ],
        },
    ],
    [
        77810090,
        {
            version: 3,
            floors: 2,
            color: '#dfdfda',
            bays: 6,
            top: 9.7,
            draw: glassStorey,
            start: 0,
            street: [
                [89.25, 141.33],
                [100.37, 156.59],
            ],
        },
    ],
    [
        77810078,
        {
            version: 3,
            floors: 3,
            color: '#deb780',
            bays: 4,
            top: 12.3,
            draw: sandBlock,
            start: 0,
            street: [
                [100.37, 156.59],
                [107.89, 166.42],
            ],
        },
    ],
    [
        77691089,
        {
            version: 3,
            floors: 1,
            color: '#67b78d',
            bays: 2,
            shop: true,
            start: 4,
            street: [
                [-147.31, 141.12],
                [-146.78, 127.14],
            ],
        },
    ],
    [
        77691087,
        {
            version: 3,
            floors: 2,
            color: '#a7cbdc',
            bays: 5,
            start: 3,
            street: [
                [-146.78, 127.14],
                [-144.74, 111.48],
            ],
        },
    ],
    [
        77691074,
        {
            version: 3,
            floors: 1,
            color: '#ebc668',
            bays: 5,
            start: 5,
            street: [
                [-144.74, 111.48],
                [-142.39, 94.56],
            ],
        },
    ],
    [
        77691090,
        {
            version: 3,
            floors: 3,
            color: '#f2d893',
            bays: 5,
            start: 2,
            street: [
                [-142.39, 94.56],
                [-136.22, 78.13],
            ],
        },
    ],
    [
        77691073,
        {
            version: 2,
            floors: 2,
            color: '#ebcc78',
            bays: 12,
            split: 6,
            second: '#f4dc91',
            start: 1,
            street: [
                [-136.22, 78.13],
                [-115.82, 40.31],
            ],
        },
    ],
    [
        77894347,
        {
            counts: [1, 2, 2],
            version: 3,
            floors: 2,
            color: '#e3d2e0',
            start: 11,
            street: [
                [-128.11, 104.98],
                [-128.76, 108.36],
                [-129.74, 114.27],
                [-131.35, 121.88],
            ],
        },
    ],
    [
        77894319,
        {
            counts: [4, 1],
            version: 3,
            floors: 1,
            color: '#b3cd99',
            start: 4,
            street: [
                [-125.18, 88.49],
                [-127.76, 101.59],
                [-128.11, 104.98],
            ],
        },
    ],
    [
        77894322,
        {
            counts: [7, 2],
            version: 3,
            floors: 1,
            color: '#dec193',
            split: 5,
            second: '#ebd7b7',
            start: 11,
            street: [
                [-111.7, 58.2],
                [-122.73, 82.6],
                [-125.18, 88.49],
            ],
        },
    ],
    [
        77685192,
        {
            version: 2,
            floors: 2,
            color: '#e9e8e2',
            bays: 5,
            start: 4,
            street: [
                [-134.99, -141.45],
                [-143.7, -157.01],
            ],
        },
    ],
    [
        77685227,
        {
            version: 5,
            floors: 2,
            color: '#e4c493',
            bays: 7,
            start: 0,
            street: [
                [-128.44, -167.59],
                [-117.59, -146.62],
            ],
        },
    ],
    [
        77765208,
        {
            counts: [4, 0, 1, 1],
            version: 6,
            floors: 2,
            color: '#e4c292',
            start: 8,
            street: [
                [-29.43, -133.41],
                [-38.78, -122.97],
                [-39.53, -122.12],
                [-41.78, -119.63],
                [-45.08, -116.28],
            ],
        },
    ],
    [
        77685235,
        {
            version: 4,
            floors: 1,
            color: '#eee0c3',
            bays: 9,
            shop: true,
            start: 5,
            street: [
                [-50.72, -133.44],
                [-26.2, -155.71],
            ],
        },
    ],
    [
        77765206,
        {
            counts: [2, 5, 1, 1],
            version: 4,
            floors: 2,
            color: '#eadbc3',
            base: '#f4f1e9',
            portal: 6,
            start: 10,
            street: [
                [-9.04, -155.11],
                [-13.24, -150.95],
                [-25.56, -137.58],
                [-27.85, -135.12],
                [-29.43, -133.41],
            ],
        },
    ],
    [
        77765207,
        {
            version: 5,
            floors: 7,
            color: '#bebbb5',
            draw: squareBlock,
            bays: 2,
            modern: true,
            sides: [
                // The rear abuts the low shops. Start one residential floor higher there.
                [
                    1,
                    [2, 1],
                    [
                        [-11.2, -114.45],
                        [-5.34, -111.8],
                        [-1.83, -110.04],
                    ],
                    1,
                ],
                [
                    3,
                    [2, 3],
                    [
                        [-1.83, -110.04],
                        [1.27, -113.76],
                        [7.1, -120.46],
                    ],
                ],
                [
                    14,
                    [4, 2],
                    [
                        [0.84, -130.68],
                        [-7.43, -121.21],
                        [-11.99, -114.74],
                    ],
                ],
            ],
            start: 11,
            street: [
                [15.02, -134.49],
                [10.69, -138.16],
            ],
        },
    ],
    [
        77765212,
        {
            counts: [1, 3],
            version: 5,
            floors: 7,
            color: '#bebbb5',
            draw: squareBlock,
            modern: true,
            sides: [
                [
                    1,
                    [1, 1, 1, 1, 1],
                    [
                        [7.1, -120.46],
                        [10.74, -120.86],
                        [14, -118.49],
                        [15.93, -116.91],
                        [13.31, -113.68],
                        [15.14, -112.17],
                    ],
                ],
                // Only the top two rows clear the 17.75 m roof of ref 17.
                [
                    7,
                    [4],
                    [
                        [15.29, -112.35],
                        [24.38, -122.65],
                    ],
                    3,
                ],
            ],
            start: 8,
            street: [
                [24.38, -122.65],
                [20.81, -125.73],
                [13.5, -132.81],
            ],
        },
    ],
    [
        77765204,
        {
            counts: [1, 2],
            version: 1,
            floors: 5,
            color: '#e4c36b',
            modern: true,
            start: 7,
            street: [
                [32.19, -116.69],
                [28.11, -119.72],
                [24.38, -122.65],
            ],
        },
    ],
    [
        77765211,
        {
            counts: [1, 1, 0, 2],
            version: 4,
            floors: 7,
            color: '#bebbb5',
            draw: squareBlock,
            modern: true,
            lift: 7.2,
            sides: [
                [
                    0,
                    [1, 1, 1],
                    [
                        [-5.01, -138.04],
                        [-2.44, -136.09],
                        [-3.87, -134.25],
                        [-0.76, -131.89],
                    ],
                ],
            ],
            start: 7,
            street: [
                [11.48, -139.05],
                [7.89, -142.08],
                [5.86, -143.78],
                [4.62, -142.5],
                [0.7, -145.92],
            ],
        },
    ],
    [
        77691115,
        {
            version: 5,
            floors: 3,
            color: '#eeeae1',
            bays: 6,
            lift: 4.4,
            blank: true,
            start: 13,
            street: [
                [-160.22, 14.98],
                [-190.23, 36.78],
            ],
        },
    ],
]);

const stone = '#f7eedb',
    frame = '#604c40',
    glass = '#41545c';
const arcade = /** @type {Row} */ (rows.get(77765211));
const shops = /** @type {Row} */ (rows.get(77691115));

/** @param {SceneBuilding} building */
export function hiddenYard(building) {
    return building.hidden_yard === true;
}

/**
 * The reviewed row for `building`, or null unless its pin still matches.
 * @param {SceneBuilding} building
 * @returns {Row | null}
 */
function match(building) {
    const spec = rows.get(building.osm_id);
    if (!spec) return null;
    const ring = pinnedRing(building, {
        type: spec.type,
        version: spec.version,
        rings: spec.rings,
        height: { rule: '9 m fallback', value: 9 },
    });
    if (!ring) return null;
    if (
        spec === arcade &&
        !runsAlong(
            ring,
            [
                [-3.87, -134.25],
                [-0.76, -131.89],
            ],
            2,
        )
    )
        return null;
    // Each side run follows consecutive OSM edges, skipping shared walls.
    for (const [start, counts, points] of spec.sides ?? []) {
        if (points.length !== counts.length + 1 || !runsAlong(ring, points, start)) return null;
    }
    // The school frontage continues across the closing vertex of the outer ring.
    if (spec.draw === sandWings && ring.length !== 18) return null;
    return spec.street.every(([x, z], i) => {
        const point = ring[(spec.start + i) % (ring.length - 1)];
        return point?.[0] === x && point[1] === z;
    })
        ? spec
        : null;
}

/**
 * @param {number} length
 * @param {number} top
 * @param {Polygon} poly
 * @param {number} [depth]
 */
function roof(length, top, poly, depth = Math.min(6, length * 0.8)) {
    const a = [0, top, 0],
        b = [length, top, 0],
        c = [length, top, -depth],
        d = [0, top, -depth];
    const rise = depth * 0.39;
    const l = [depth * 0.45, top + rise, -depth / 2],
        r = [length - l[0], l[1], l[2]];
    poly([a, b, r, l], '#a35e45');
    poly([b, c, r], '#884b39');
    poly([c, d, l, r], '#92513d');
    poly([d, a, l], '#884b39');
}

// Frames 094–096. Five residential levels above the double-height shops.
// The existing arcade has an open ground plane, the other bays are glazed.
/**
 * @param {number} edge
 * @param {number} top
 * @param {number} count
 * @param {number} length
 * @param {Rectangle} rect
 * @param {Polygon} poly
 * @param {number} [firstRearFloor]
 */
function squareBlock(edge, top, count, length, rect, poly, firstRearFloor) {
    const base = 7.2;
    const pitch = length / count;
    const floor = (top - base - 0.45) / 5;
    const rear = firstRearFloor !== undefined;
    if (!rear) rect(0, base, length, 0.22, '#efebe4', 0.08);
    rect(0, top - 0.45, length, 0.45, '#76534b', 0.1);
    for (let i = 0; i < count; i++) {
        const x = (i + 0.5) * pitch;
        const projecting = !rear && pitch > 3.2 && (i === 1 || count === 1);
        for (let j = firstRearFloor ?? 0; j < 5; j++) {
            const y = base + 0.27 + j * floor;
            if (projecting) {
                rect(x - 1.12, y, 2.24, 2.65, '#554c49', 0.02);
                framedWindow(x, y + 0.12, 1.67, 2.3, rect);
                balcony(x, y + 0.14, 2.44, 0.85, '#997566', '#584447', rect, poly);
            } else framedWindow(x, y + 0.71, Math.min(1.75, pitch - 0.47), 1.61, rect);
        }
    }
}

/**
 * @param {number} length
 * @param {Rectangle} rect
 */
function glazedBase(length, rect) {
    rect(0, 0, length, 7.2, '#334047', 0.02);
    for (let x = 0; x < length; x += 1.38) rect(x, 0, 0.08, 7.2, '#242427', 0.06);
    for (const y of [0.14, 2.78, 3.63, 5.28]) rect(0, y, length, 0.12, '#191f24', 0.07);
    for (const x of [0, length - 0.38]) rect(x, 0, 0.38, 7.2, '#ebeae4', 0.21);
}

/**
 * @param {Pick<RowShape, 'floors'> & Partial<RowShape>} spec
 * @param {number} top
 * @param {number} count
 * @param {number} offset Bays already drawn on earlier edges.
 * @param {number} length
 * @param {Rectangle} rect
 * @param {Polygon} poly
 */
function elevation(spec, top, count, offset, length, rect, poly) {
    const step = length / Math.max(1, count);
    const bottom = spec.lift ?? 0;
    const floor = (top - 0.55) / spec.floors;
    const belt = spec.top ? floor : 4.1;
    if (!bottom) {
        if (spec.base) rect(0, 0, length, belt, spec.base, 0.01);
        rect(0, 0, length, 0.5, '#938677', 0.035);
    }
    if (spec.split && spec.second && offset + count > spec.split) {
        const seam = step * Math.max(0, spec.split - offset);
        rect(seam, 0.5, length - seam, top - 0.5, spec.second, 0.02);
        rect(seam - 0.12, 0, 0.24, top, stone, 0.12);
    }
    rect(0, top - 0.42, length, 0.23, stone, 0.16);
    rect(0, top - 0.19, length, 0.19, '#765b49', 0.23);
    if (spec.blank) return;
    for (let i = 0; i < count; i++) {
        const x = (i + 0.5) * step;
        const bay = offset + i;
        if (!bottom) {
            if (spec.gate && i === 1) {
                rect(x - 1.53, 0, 3.06, 4.48, stone, 0.08);
                rect(x - 1.37, 0, 2.74, 4.32, '#50362c', 0.1);
                for (const side of [-1, 1]) {
                    const left = x + side * 0.68 - 0.59;
                    rect(left, 0.17, 1.18, 2.86, '#77503c', 0.12);
                    rect(left, 3.19, 1.18, 0.98, glass, 0.12);
                }
                balcony(x, belt, 3.55, 0.86, stone, '#3d3734', rect, poly);
            } else if (bay === spec.portal) {
                poly(arch(x, 0, 3.26, 2.43, 1.4), stone, 0.08);
                poly(arch(x, 0, 2.92, 2.42, 1.21), '#342e29', 0.11);
            } else if (
                spec.shop ||
                spec.modern ||
                bay === (spec.portal ? 8 : 1) ||
                bay === spec.split
            ) {
                const width = Math.min(3, step - 0.45);
                rect(x - width / 2, 0.05, width, 3.36, frame, 0.07);
                rect(x - width / 2 + 0.12, 0.18, width - 0.24, 3.1, glass, 0.09);
                rect(x - 0.06, 0.18, 0.12, 3.1, stone, 0.12);
                rect(x - width / 2, 2.68, width, 0.1, stone, 0.12);
            } else {
                const width = spec.gate ? 1.14 : 1.55;
                framedWindow(x, 0.91, width, spec.top ? belt - 1.65 : 2.32, rect);
                rect(x - width / 2 - 0.18, 0.7, width + 0.36, 0.15, stone, 0.15);
            }
        }
        for (let level = bottom ? 2 : 1; level < spec.floors; level++) {
            const y = spec.top ? floor * level : 4.25 + (level - 1) * 3.3;
            const h = spec.top ? floor * 0.68 : 2.1;
            framedWindow(x, y + 0.48, Math.min(step - 0.57, spec.modern ? 2.3 : 1.53), h, rect);
            if (!spec.modern) rect(x - 1, y + h + 0.62, 2, 0.13, stone, 0.14);
        }
    }
    if (spec.floors > 1) rect(0, bottom || belt - 0.1, length, 0.2, stone, 0.18);
}

// The arcade uses the chord across the stepped street front as its local
// x axis. Depth increases inward. Use the same pier centres for walking.
const piers = [0.65, 4.45, 8.85, 12.12];
/**
 * Facade frame along the whole street run of `spec`.
 * @param {Pick<Row, 'street'>} spec
 */
function basis(spec) {
    const [x, z] = spec.street[0],
        [a, b] = spec.street[spec.street.length - 1];
    const length = Math.hypot(a - x, b - z);
    const dx = (a - x) / length,
        dz = (b - z) / length;
    return {
        length,
        point: (u, d) => [x + dx * u + dz * d, z + dz * u - dx * d],
        local: (px, pz) => [(px - x) * dx + (pz - z) * dz, (px - x) * dz - (pz - z) * dx],
    };
}

// Continue through the rear opening into the gap between 40 and 25.
/** @param {SceneData} data */
export function passagePlan(data) {
    if (!data.buildings.some((b) => match(b) === arcade)) return null;
    const { point } = basis(arcade);
    return [
        point(5.1, -0.5),
        point(8.2, -0.5),
        point(8.2, 3.9),
        [-3.87, -134.25],
        [-6.3, -131.1],
        [-3.2, -128.8],
        [-0.76, -131.89],
        point(5.1, 3.9),
        point(5.1, -0.5),
    ];
}

/**
 * @param {SceneData} data
 * @returns {(x: number, z: number) => boolean}
 */
export function arcadeAccess(data) {
    if (!data.buildings.some((b) => match(b) === arcade)) return () => false;
    const { local } = basis(arcade);
    return (x, z) => {
        const [u, d] = local(x, z);
        if (d < -1.5 || d > 16.3 || u < 1.25 || u > 11.6) return false;
        if (d > 3.45) {
            const t = Math.min(1, Math.max(0, (d - 3.9) / 8.6));
            return u > 5.4 + 1.5 * t && u < 7.9 + 2 * t;
        }
        return !piers.some((p) => Math.abs(u - p) < 0.68 && Math.abs(d - 2) < 0.68);
    };
}

/**
 * @param {Row} spec
 * @param {number} lift Height of the open storey.
 * @param {number[][]} ring
 * @param {Frontage[]} faces Receives the colonnade frontages.
 */
function colonnade(spec, lift, ring, faces) {
    const { point, length } = basis(spec);
    const mall = spec === shops;
    const depth = mall ? 3 : 3.9;
    const columns = mall
        ? Array.from({ length: 6 }, (_, i) => 0.5 + (i * (length - 1)) / 5)
        : piers;
    const wall = (a, b, color) => faces.push([a, b, (w, rect) => rect(0, 0, w, lift, color, 0)]);
    for (const u of columns) {
        const d = mall ? 0.5 : 2;
        const corners = [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
        ].map(([i, j]) => point(u + i * 0.34, d + j * 0.34));
        corners.forEach((p, i) => wall(p, corners[(i + 1) % 4], '#fffaf0'));
    }
    function shop(a, b) {
        faces.push([
            point(a, depth),
            point(b, depth),
            (w, rect) => {
                rect(0, 0, w, lift, '#595753', 0);
                rect(0, 0.12, w, lift - 0.3, glass, 0.04);
                for (let x = 0; x < w; x += 1.5) rect(x, 0, 0.08, lift, stone, 0.08);
                rect(0, 2.9, w, 0.09, stone, 0.08);
                if (!mall) rect(0, 3.65, w, 0.2, frame, 0.08);
            },
        ]);
    }
    if (mall) shop(0, length);
    else {
        shop(0, 5);
        shop(8.3, length);
        wall(point(5, depth), ring[3], '#988979');
        wall(ring[2], point(8.3, depth), '#988979');
        faces.push([
            point(5, depth),
            point(8.3, depth),
            (_, rect, poly) => {
                poly(
                    [
                        [0, 0.01, 0],
                        [3.3, 0.01, 0],
                        [4.95, 0.01, -8.4],
                        [1.48, 0.01, -8.73],
                    ],
                    '#a59985',
                );
            },
        ]);
        // The photographed passage has a straight lintel between the piers.
        faces.push([
            point(5, depth),
            point(8.3, depth),
            (w, rect) => rect(0, 6.88, w, 0.32, stone, 0),
        ]);
    }
    for (let i = 0; i < ring.length - 1; i++) {
        if (!mall && i === 2) continue;
        if (i >= spec.start && i < spec.start + spec.street.length - 1) continue;
        wall(ring[i], ring[i + 1], spec.color);
        wall(ring[i + 1], ring[i], '#988979');
    }
}

/** @param {SceneBuilding} building */
export function streetRow(building) {
    const spec = match(building);
    if (!spec) return null;
    const { street, floors, lift } = spec;
    const top = spec.top ?? (spec === shops ? 13 : 4.55 + (floors - 1) * 3.3);
    const faces = [];
    if (!spec.modern && !lift && (!spec.draw || floors === 1)) {
        faces.push([
            street[0],
            street.at(spec.roofEnd ?? -1),
            (w, rect, poly) => roof(w, top, poly, spec.roofDepth),
        ]);
    }
    if (spec.backdrop) {
        // The next low shop is just east of the walk limit. Close the visible
        // end of the row without adding a selectable building or collision.
        const end = [159.2, 103.6];
        faces.push(
            [
                street[1],
                end,
                (w, rect, poly) => {
                    rect(0, 0, w, 4.55, '#ffca31', 0);
                    roof(w, 4.55, poly);
                    elevation({ floors: 1 }, 4.55, 6, 0, w, rect, poly);
                },
            ],
            [end, [165, 101.5], (w, rect) => rect(0, 0, w, 4.55, '#efb829', 0)],
        );
    }
    if (lift) colonnade(spec, lift, building.geometry.coordinates[0], faces);
    const counts = spec.counts ? spec.counts : [spec.bays];
    let offset = 0;
    counts.forEach((count, i) => {
        const first = offset;
        if (spec.draw === squareBlock && !lift) faces.push([street[i], street[i + 1], glazedBase]);
        faces.push([
            street[i],
            counts.length === 1 ? street.at(-1) : street[i + 1],
            (w, rect, poly) =>
                spec.draw
                    ? spec.draw(i, top, count, w, rect, poly)
                    : elevation(spec, top, count, first, w, rect, poly),
        ]);
        offset += count;
    });
    for (const [, counts, points, firstFloor = 0] of spec.sides ?? []) {
        counts.forEach((count, i) => {
            // Infer the rear spacing from the street windows, without balconies.
            faces.push([
                points[i],
                points[i + 1],
                (w, rect, poly) =>
                    spec.draw === squareBlock
                        ? squareBlock(i, top, count, w, rect, poly, firstFloor)
                        : elevation(spec, top, count, offset, w, rect, poly),
            ]);
        });
    }
    return {
        geometry: reliefGeometry(faces),
        wallHeight: top,
        lift,
        palette: ['#786258', spec.color],
    };
}

// The hotel parking entrance has two closed iron leaves with open bars.
/**
 * @param {number} w
 * @param {Rectangle} rect
 */
function hotelGate(w, rect) {
    const iron = '#222326';
    for (const x of [0, w / 2 - 0.065, w - 0.13]) rect(x, 0, 0.13, 2.48, iron, 0.06);
    for (const y of [0.12, 0.55, 1.97, 2.25]) rect(0, y, w, 0.075, iron, 0.04);
    for (let i = 1; i < 24; i++) {
        if (i === 12) continue;
        const x = (w * i) / 24;
        rect(x - 0.018, 0.14, 0.036, 2.24, iron, 0.02);
        rect(x - 0.032, 2.36, 0.064, 0.065, iron, 0.03);
    }
}

// Both endpoints of each barrier must match the snapshot.
/** @param {Required<SceneData>} data */
export function courtyardGates(data) {
    const present = new Set(data.buildings.map(match));
    /** @param {number} id */
    function presentRow(id) {
        const row = rows.get(id);
        return row && present.has(row) ? row : null;
    }
    const faces = [],
        obstacles = [];
    function barrier(a, b, draw, height, color) {
        faces.push(
            [a, b, draw],
            [
                b,
                a,
                draw === hotelGate
                    ? hotelGate
                    : (w, rect, poly) => {
                          rect(0, 0, w, height, color, 0.02);
                          if (draw === gardenGate)
                              poly(arch(w - 1.38, 2.87, 2.26, 3, 0.72), mint, 0.04);
                      },
            ],
        );
        const dx = b[0] - a[0],
            dz = b[1] - a[1];
        const radius = data.player_radius_m + 0.1;
        obstacles.push((x, z) => {
            const t = Math.max(
                0,
                Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)),
            );
            return (x - a[0] - dx * t) ** 2 + (z - a[1] - dz * t) ** 2 <= radius ** 2;
        });
    }
    const hotel = data.buildings.find(
        (b) =>
            b.osm_type === 'way' &&
            b.osm_id === 77685163 &&
            b.osm_version === 1 &&
            b.geometry.type === 'Polygon',
    );
    const anchor = hotel?.geometry.coordinates[0][2];
    const shop = presentRow(77685235);
    if (anchor?.[0] === -53.27 && anchor[1] === -130.77 && shop) {
        barrier(anchor, shop.street[0], hotelGate);
    }
    const house = presentRow(77810070),
        neighbour = presentRow(77810092);
    const yellow = presentRow(77810112);
    function gateAnchor(id, version, index, x, z) {
        const building = data.buildings.find(
            (b) =>
                b.osm_type === 'way' &&
                b.osm_id === id &&
                b.osm_version === version &&
                b.geometry.type === 'Polygon',
        );
        const point = building?.geometry.coordinates[0][index];
        return point && point[0] === x && point[1] === z ? point : null;
    }
    const office = gateAnchor(77810159, 8, 1, 58.62, 96.32);
    const cornerHouse = gateAnchor(77810174, 4, 8, 44.36, 93.99);
    if (office && house) barrier(office, house.street[0], entranceGate, 3.35, '#373431');
    if (cornerHouse && yellow)
        barrier(yellow.street[1], cornerHouse, entranceGate, 3.35, '#a88c71');
    // The lane between 78 and 63 leads only into the closed yard behind the
    // hotel, whose other side already has the hotel gate.
    const tucovica = gateAnchor(77685155, 3, 1, -98.38, -114.08);
    const green = gateAnchor(77685130, 2, 0, -95.8, -109.44);
    if (tucovica && green) barrier(tucovica, green, entranceGate, 3.35, '#a88c71');
    if (house && neighbour) {
        barrier(house.street.at(-1), neighbour.street[0], gardenGate, 3.05, mint);
    }
    const grey = presentRow(77810072),
        corner = presentRow(77810192);
    if (grey && corner) {
        const turn = [74.8, 138.2];
        const end = grey.street[0];
        barrier(turn, end, yardFront, 2.63, '#8c826e');
        const { local, length } = basis({ street: [turn, end] });
        obstacles.push((x, z) => {
            const [u, d] = local(x, z);
            const r = data.player_radius_m;
            return (
                u >= length * (1 - annex.fraction) - r &&
                u <= length + r &&
                d >= -r &&
                d <= annex.depth + r
            );
        });
        barrier(
            corner.street[1],
            turn,
            (w, rect) => {
                rect(0, 0, w, 2.61, '#958775', 0);
                rect(0, 2.61, w, 0.16, '#6a5b48', 0.08);
            },
            2.77,
            '#877969',
        );
    }
    return faces.length
        ? {
              geometry: () => reliefGeometry(faces),
              blocks: (x, z) => obstacles.some((hit) => hit(x, z)),
          }
        : null;
}
