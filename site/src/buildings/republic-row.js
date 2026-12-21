import { balcony } from '../kit/balcony.js';
import { framedWindow, reliefGeometry } from '../kit/facade-relief.js';
import { pinnedRing, runsAlong } from '../kit/pinned-footprint.js';

const cream = '#fff0d2',
    glass = '#566472',
    wood = '#554139';

/** @import { Draw, Polygon, Rectangle } from '../kit/facade-relief.js' */
/** @import { SceneBuilding } from '../types' */

/**
 * @typedef {object} Front
 * @property {number} version
 * @property {number[]} start First street vertex, ring index 0.
 * @property {number[]} end
 * @property {number} bays
 * @property {string} plaster
 * @property {number} eaves
 * @property {number} ridge
 * @property {string} tile
 * @property {boolean} [pilasters]
 * @property {boolean} [gables]
 */

// West to east from Hausbrandt. The fair hides the individual shop entrances.
/** @type {Map<number, Front>} */
const fronts = new Map([
    [
        77765200,
        {
            version: 6,
            start: [-34.45, -99.58],
            end: [-16.26, -94.18],
            bays: 6,
            pilasters: true,
            plaster: '#e4c997',
            eaves: 8.9,
            ridge: 12.1,
            tile: '#984d39',
        },
    ],
    [
        77765205,
        {
            version: 3,
            start: [-16.26, -94.18],
            end: [-0.7, -89.68],
            bays: 5,
            plaster: '#f0dfb9',
            eaves: 8.6,
            ridge: 11.65,
            tile: '#80564a',
        },
    ],
    [
        77765202,
        {
            version: 2,
            start: [-0.7, -89.68],
            end: [14.56, -85.18],
            bays: 5,
            gables: true,
            plaster: '#dfd9c8',
            eaves: 9.15,
            ridge: 12.45,
            tile: '#64534b',
        },
    ],
]);

/**
 * @param {number} x
 * @param {number} width
 * @param {Rectangle} rect
 */
function shop(x, width, rect) {
    rect(x - width / 2, 0.18, width, 3.36, wood, 0.06);
    rect(x - width / 2 + 0.11, 0.34, width - 0.22, 3.09, glass, 0.08);
    rect(x - width / 2 + 0.11, 2.79, width - 0.22, 0.64, '#81939c', 0.09);
    rect(x - 0.05, 0.34, 0.1, 3.09, wood, 0.11);
    rect(x - width / 2, 2.68, width, 0.11, wood, 0.11);
}

/**
 * @param {number} x
 * @param {Rectangle} rect
 */
function upperWindow(x, rect) {
    framedWindow(x, 5.15, 1.34, 2.51, rect);
    rect(x - 0.67, 5.99, 1.34, 0.07, wood, 0.11);
    rect(x - 0.94, 7.85, 1.88, 0.17, cream, 0.18);
    rect(x - 0.86, 4.94, 1.72, 0.16, cream, 0.17);
}

// Follow the party walls for the first ten metres of each roof.
/**
 * @param {Front} front
 * @param {Polygon} poly
 */
function roof({ start, end, eaves, ridge, tile }, poly) {
    /** @param {readonly number[]} point */
    const section = ([x, z]) => [
        [x, eaves, z],
        [x + 3, ridge, z - 5],
        [x + 6, eaves, z - 10],
    ];
    const a = section(start),
        b = section(end);
    poly([a[0], b[0], b[1], a[1]], tile);
    poly([a[1], b[1], b[2], a[2]], tile);
    poly(a, tile);
    poly(b.reverse(), tile);
}

/**
 * @param {number} length
 * @param {number} eaves
 * @param {Rectangle} rect
 * @param {Polygon} poly
 */
function twinGables(length, eaves, rect, poly) {
    const span = length / 5;
    for (const x of [span, length - span]) {
        const w = span * 0.93;
        poly(
            [
                [x - w, eaves],
                [x + w, eaves],
                [x, eaves + 2.19],
            ],
            '#994e3d',
            0.21,
        );
        poly(
            [
                [x - w + 0.35, eaves],
                [x + w - 0.35, eaves],
                [x, eaves + 1.83],
            ],
            cream,
            0.24,
        );
        rect(x - 0.27, eaves + 0.37, 0.54, 0.68, wood, 0.29);
    }
    balcony(length / 2, 4.92, 2.94, 0.83, cream, wood, rect, poly);
}

/**
 * @param {Front} front
 * @returns {Draw}
 */
function elevation({ bays, eaves, pilasters, gables }) {
    return (length, rect, poly) => {
        if (gables) twinGables(length, eaves, rect, poly);
        const span = length / bays;
        rect(0, 0, length, 0.66, '#b09a81', 0.03);
        for (const y of [3.94, 4.88, eaves - 0.34]) {
            rect(0, y, length, 0.22, cream, 0.13);
            rect(0, y + 0.22, length, 0.09, '#a58565', 0.2);
        }
        for (let i = 0; i < bays; i++) {
            const x = span * (i + 0.5);
            shop(x, span * 0.78, rect);
            if (pilasters) upperWindow(x, rect);
            else {
                framedWindow(x, 5.08, 1.58, 2.48, rect);
                if (gables) {
                    rect(x - 0.42, 4.37, 0.84, 0.39, '#b56b57', 0.09);
                    rect(x - 0.08, 5.08, 0.16, 2.48, cream, 0.12);
                }
                rect(x - 1, 4.82, 2, 0.17, cream, 0.18);
                rect(x - 1, 7.77, 2, 0.16, cream, 0.17);
            }
        }
        if (!pilasters) {
            for (const left of [0, length - 0.4]) {
                for (let i = 0; i < 9; i++) rect(left, 4.18 + i * 0.45, 0.4, 0.41, cream, 0.15);
            }
            return;
        }
        for (let i = 0; i <= bays; i++) {
            const center = i * span;
            const axes =
                i === 0
                    ? [0.25]
                    : i === bays
                      ? [length - 0.25]
                      : i === bays / 2
                        ? [center - 0.23, center + 0.23]
                        : [center];
            for (const x of axes) {
                rect(x - 0.14, 4.17, 0.28, eaves - 4.57, cream, 0.16);
                rect(x - 0.22, eaves - 0.62, 0.44, 0.24, cream, 0.21);
            }
        }
    };
}

/** @param {SceneBuilding} building */
export function republicRow(building) {
    const front = fronts.get(building.osm_id);
    if (!front) return null;
    const ring = pinnedRing(building, {
        version: front.version,
        height: { rule: '9 m fallback', value: 9 },
    });
    if (!ring || !runsAlong(ring, [front.start, front.end])) return null;
    const geometry = reliefGeometry([
        [[0, 0], [1, 0], (length, rect, poly) => roof(front, poly)],
        [front.start, front.end, elevation(front)],
    ]);
    return { geometry, wallHeight: front.eaves, palette: [front.tile, front.plaster] };
}
