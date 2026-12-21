import { arch, framedWindow, reliefGeometry } from '../kit/facade-relief.js';
import { balcony } from '../kit/balcony.js';
import { pinnedRing, runsAlong } from '../kit/pinned-footprint.js';

const trim = '#f3e2c6',
    iron = '#433b38',
    glass = '#39434a',
    wood = '#674634';

/** @import { Frontage, Polygon, Rectangle } from '../kit/facade-relief.js' */
/** @import { SceneBuilding } from '../types' */

/**
 * One reviewed house of the row.
 * @typedef {object} Front
 * @property {number} version
 * @property {number} first Ring index of the first street vertex.
 * @property {number[]} bays Window bays per street edge.
 * @property {number} eaves
 * @property {number} rise Roof rise above the eaves.
 * @property {string} plaster
 * @property {string} base
 * @property {string} tile
 * @property {number[][]} street
 * @property {number[][]} back Inner edge of the roof apron.
 * @property {number[][]} ridge
 * @property {number[]} hips High point for each low corner.
 * @property {number} [rows]
 * @property {number} [levels] Set where the import estimates the height from levels.
 * @property {boolean} [openStart]
 * @property {boolean} [openEnd]
 * @property {boolean} [arches]
 * @property {boolean} [brick]
 * @property {boolean} [rusticated]
 * @property {boolean} [shutters]
 * @property {number[]} [balconies] Street edges with a balcony on the middle bay.
 * @property {boolean} [balusters]
 * @property {number} [portal]
 * @property {number} [portalBay]
 * @property {number[]} [door] Edge and bay of the door.
 * @property {number[][]} [side] Street vertices of a side frontage.
 * @property {number[]} [sideBays]
 * @property {number} [sideStart] Ring index of the first side vertex; 5 by default.
 */

// Directed street vertices, followed by the inner edge of the roof apron.
// Ridge indices pair each low corner with its high point, including hips.
/** @type {Map<number, Front>} */
const fronts = new Map([
    [
        77691071,
        {
            version: 3,
            first: 10,
            bays: [1, 3, 1, 1, 2, 3, 2],
            eaves: 13,
            rise: 2.8,
            plaster: '#dcc9ac',
            base: '#cbb191',
            tile: '#806052',
            rows: 2,
            street: [
                [-116.7, 4.69],
                [-119.3, 1.68],
                [-126.26, -5.22],
                [-129.74, -8.67],
                [-133.92, -5.77],
                [-140.5, -0.8],
                [-149.75, 6.25],
                [-157.22, 11.64],
            ],
            back: [
                [-152, 17],
                [-130, 1],
                [-122, 10],
            ],
            ridge: [
                [-122, 5],
                [-130, -3.6],
                [-151, 11],
            ],
            hips: [0, 0, 1, 1, 1, 1, 2, 2, 2, 1, 0],
        },
    ],
    [
        77691084,
        {
            version: 3,
            first: 6,
            balusters: true,
            bays: [0, 1, 0, 4, 1, 0, 0, 1, 3, 1, 0],
            eaves: 14.4,
            rise: 3.8,
            plaster: '#bc9fae',
            base: '#e2bf70',
            tile: '#584c48',
            rows: 2,
            street: [
                [-115.82, 40.31],
                [-114.92, 39.48],
                [-114, 37.38],
                [-113.39, 36.12],
                [-106.11, 24.37],
                [-103.68, 19.74],
                [-103.36, 18.48],
                [-104.52, 17.18],
                [-106.85, 15.03],
                [-113.51, 8.13],
                [-115.53, 5.55],
                [-116.7, 4.69],
            ],
            back: [
                [-123, 12.2],
                [-115, 20],
                [-124, 35],
            ],
            ridge: [
                [-117, 34],
                [-109.7, 19],
                [-117, 11.4],
            ],
            hips: [0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 1, 0],
            brick: true,
            balconies: [4, 7],
        },
    ],
    [
        77894282,
        {
            version: 3,
            first: 7,
            bays: [1, 3, 1, 0, 1, 0, 1, 3, 1, 1, 2],
            eaves: 10.5,
            rise: 2.45,
            plaster: '#c8dbb5',
            base: '#dfbdb5',
            tile: '#756156',
            street: [
                [-77.58, 46.04],
                [-79.58, 42.62],
                [-86.22, 34.03],
                [-88.81, 30.6],
                [-89.99, 30.15],
                [-94.71, 30.5],
                [-95.61, 31.33],
                [-97.74, 34.68],
                [-103.2, 43.92],
                [-105.32, 47.28],
                [-106.84, 50.22],
                [-111.7, 58.2],
            ],
            back: [
                [-103, 61],
                [-90, 43],
                [-84, 52],
            ],
            ridge: [
                [-84, 46],
                [-92, 36],
                [-105, 56],
            ],
            hips: [0, 0, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 1, 0],
            arches: true,
            portal: 4,
        },
    ],
]);

// Shared party-wall endpoints keep the eaves and ridges continuous at
// changes of bearing. The first and last exposed ends slope down to hips.
function terrace(ids, street, inner, eaves, rise, tile) {
    let first = 0;
    ids.forEach(([id, version, index, bays, plaster, base, details], i) => {
        const last = first + bays.length;
        const back = [inner[i + 1], inner[i]];
        const ridge = [first, last].map((j, k) =>
            street[j].map((v, axis) => (v + inner[i + k][axis]) / 2),
        );
        if (!i || i === ids.length - 1) {
            const end = i ? 1 : 0;
            ridge[end] = ridge[end].map((v, axis) => v + (ridge[1 - end][axis] - v) * 0.28);
        }
        fronts.set(id, {
            version,
            first: index,
            bays,
            plaster,
            base,
            eaves,
            rise,
            tile,
            ...details,
            street: street.slice(first, last + 1),
            back,
            ridge,
            hips: [...bays.map((_, j) => (j < bays.length / 2 ? 0 : 1)), 1, 1, 0],
            // The shared end has no slope along the party wall.
            openStart: i > 0,
            openEnd: i < ids.length - 1,
        });
        first = last;
    });
}

// South to north, frames 013, 017 and 025–026.
terrace(
    [
        [77894386, 3, 9, [5], '#dabda1', '#ae8871', { door: [0, 1], shutters: true }],
        [77894366, 4, 2, [3, 1], '#d5c4aa', '#a99985', { door: [1, 0] }],
        [77894340, 4, 5, [4], '#ead1a8', '#c39e79', { door: [0, 2], rusticated: true }],
        [77894291, 4, 9, [3, 1], '#cda999', '#a57e73', { door: [0, 0], shutters: true }],
        [
            77894311,
            3,
            4,
            [2, 3, 2],
            '#ecc488',
            '#d6ae84',
            { portal: 1, portalBay: 1, door: [0, 1], rusticated: true },
        ],
        [77894252, 3, 13, [3, 3, 3], '#d6baab', '#b59b89', { balconies: [1], door: [2, 0] }],
        [77894266, 3, 2, [3], '#e2bc86', '#a5503d', { arches: true }],
    ],
    [
        [2.29, 155.08],
        [-9.23, 138.77],
        [-16.64, 129.35],
        [-18.75, 125.9],
        [-27.98, 113.86],
        [-34.04, 105.29],
        [-36.63, 101.85],
        [-42.11, 94.13],
        [-50.19, 83.39],
        [-55.66, 75.67],
        [-62, 67.08],
        [-67.47, 58.94],
        [-74.12, 50.77],
        [-77.58, 46.04],
    ],
    [
        [-3.974, 159.85],
        [-15.495, 143.161],
        [-25.0275, 130.88],
        [-33.96, 118.43],
        [-42.6555, 106.712],
        [-61.573, 80.1475],
        [-79.58, 56.321],
        [-82.446, 51.302],
    ],
    10.2,
    3.2,
    '#795348',
);

// Opposite the pharmacy, beginning just beyond the music school.
terrace(
    [
        [
            77810174,
            4,
            0,
            [0, 7],
            '#b59e7b',
            '#a38e6e',
            {
                levels: 2,
                arches: true,
                portal: 1,
                portalBay: 3,
                side: [
                    [38.27, 108.07],
                    [31.21, 113.03],
                    [26.84, 106.63],
                    [44.36, 93.99],
                    [38.62, 84.24],
                    [14.11, 102.48],
                    [13.07, 105.32],
                ],
                sideBays: [3, 2, 6, 3, 9, 0],
            },
        ],
        [
            77810095,
            4,
            0,
            [7],
            '#dac9af',
            '#b99d86',
            {
                shutters: true,
                door: [0, 2],
                sideStart: 2,
                side: [
                    [50.93, 138.52],
                    [53.05, 136.88],
                    [50.18, 133.6],
                    [45.8, 127.75],
                ],
                sideBays: [1, 1, 2],
            },
        ],
        [
            77810081,
            4,
            0,
            [5],
            '#d3a78c',
            '#ad826d',
            {
                rusticated: true,
                door: [0, 1],
                sideStart: 1,
                side: [
                    [50.57, 160.09],
                    [62.24, 151.43],
                    [59.14, 146.7],
                    [55.28, 140.68],
                ],
                sideBays: [4, 2, 2],
            },
        ],
    ],
    [
        [13.07, 105.32],
        [13.33, 107.3],
        [26.65, 126.54],
        [41.38, 146.61],
        [50.57, 160.09],
    ],
    [
        [19.9924, 98.1024],
        [32.418, 121.8],
        [50.93, 138.52],
        [62.24, 151.43],
    ],
    10.6,
    3.1,
    '#705347',
);

/**
 * @param {Front} spec
 * @param {Polygon} poly
 */
function roof(spec, poly) {
    const { street, back, ridge, hips, eaves, rise, tile } = spec;
    const low = street.concat(back).map(([x, z]) => [x, eaves, z]);
    const high = ridge.map(([x, z]) => [x, eaves + rise, z]);
    low.forEach((a, i) => {
        if ((spec.openStart && i === low.length - 1) || (spec.openEnd && i === street.length - 1))
            return;
        const j = (i + 1) % low.length;
        const b = high[hips[i]],
            c = high[hips[j]];
        poly([a, low[j], c], tile);
        if (b !== c) poly([a, c, b], tile);
    });
}

/**
 * @param {number} x
 * @param {Rectangle} rect
 * @param {Polygon} poly
 */
function entrance(x, rect, poly) {
    poly(arch(x, 0, 3.22, 2.82, 1.35), trim, 0.12);
    poly(arch(x, 0, 2.96, 2.81, 1.18), '#332821', 0.14);
    rect(x - 0.9, 0, 1.8, 3.12, wood, 0.16);
    for (const u of [-0.78, 0.1]) {
        rect(x + u, 0.24, 0.68, 1.09, '#493427', 0.18);
        rect(x + u, 1.5, 0.68, 1.41, glass, 0.18);
    }
    for (const u of [-1.88, 1.5]) {
        rect(x + u, 0, 0.38, 4.6, trim, 0.35);
        rect(x + u - 0.1, 4.12, 0.58, 0.27, trim, 0.42);
    }
    balcony(x, 4.73, 4.18, 0.95, trim, iron, rect, poly);
}

/**
 * @param {Front} spec
 * @param {number} edge
 * @param {number} length
 * @param {Rectangle} rect
 * @param {Polygon} poly
 */
function elevation(spec, edge, length, rect, poly) {
    const { eaves, base, rows = 1, brick, arches } = spec;
    rect(0, 0, length, 4.5, base, 0.02);
    rect(0, 0, length, 0.48, '#82756a', 0.04);
    if (brick || arches || spec.rusticated) {
        for (let y = 0.7; y < 4.5; y += 0.42) rect(0, y, length, 0.035, iron, 0.045);
    }
    for (const y of [4.5, eaves - 0.36]) {
        rect(0, y, length, 0.18, trim, 0.17);
        rect(0, y + 0.18, length, 0.15, brick ? wood : '#af937f', 0.29);
    }
    const count = spec.bays[edge];
    for (let i = 0; i < count; i++) {
        const step = length / count,
            x = (i + 0.5) * step;
        const width = Math.min(step - 0.45, 2.7);
        const portal = edge === spec.portal && i === (spec.portalBay ?? 0);
        if (portal) entrance(x, rect, poly);
        else if (arches) {
            const span = Math.min(2, step - 0.12);
            poly(arch(x, 0.17, span, 2.91, 1.04), trim, 0.07);
            poly(arch(x, 0.22, span - 0.28, 2.91, 0.89), glass, 0.09);
            rect(x - span / 2 + 0.14, 2.83, span - 0.28, 0.12, wood, 0.12);
            rect(x - 0.05, 0.22, 0.1, 2.64, wood, 0.12);
        } else if (spec.door?.[0] === edge && spec.door[1] === i) {
            rect(x - 1.08, 0, 2.16, 3.94, trim, 0.07);
            rect(x - 0.96, 0, 1.92, 3.81, wood, 0.09);
            rect(x - 0.82, 3, 1.64, 0.67, glass, 0.12);
            for (const u of [-0.83, 0.07]) {
                rect(x + u, 0.18, 0.76, 0.67, iron, 0.12);
                rect(x + u, 1, 0.76, 1.85, glass, 0.12);
            }
            rect(x - 0.15, 1.18, 0.06, 0.49, trim, 0.15);
        } else {
            rect(x - width / 2, 0.07, width, 3.92, wood, 0.06);
            rect(x - width / 2 + 0.12, 0.21, width - 0.24, 3, glass, 0.09);
            rect(x - 0.05, 0.21, 0.1, 3, iron, 0.12);
            rect(x - width / 2, 3.34, width, 0.52, brick ? iron : '#766253', 0.1);
        }
        for (let row = 0; row < rows; row++) {
            const y = 4.76 + (row * (eaves - 4.76)) / rows;
            const rail = spec.balconies?.includes(edge) && i === Math.floor(count / 2);
            const top = y + (eaves - 4.76) / rows - 1.52;
            const sill = rail || portal ? y : y + 0.66;
            framedWindow(x, sill, Math.min(1.5, step - 0.65), top - sill, rect);
            rect(x - 0.96, top + 0.15, 1.92, 0.15, trim, 0.18);
            if (spec.balusters && !row && step > 2.1) {
                rect(x - 0.85, y + 0.08, 1.7, 0.45, wood, 0.05);
                for (let j = -3; j <= 3; j++)
                    rect(x + j * 0.22 - 0.05, y + 0.08, 0.1, 0.45, trim, 0.1);
            }
            if (spec.shutters) {
                for (const offset of [-1.29, 0.9])
                    rect(x + offset, sill, 0.39, top - sill, '#686859', 0.09);
            }
            if (portal) {
                poly(
                    [
                        [x - 1.38, top + 0.3],
                        [x + 1.38, top + 0.3],
                        [x, top + 1.08],
                    ],
                    wood,
                    0.2,
                );
                poly(
                    [
                        [x - 1, top + 0.36],
                        [x + 1, top + 0.36],
                        [x, top + 0.9],
                    ],
                    trim,
                    0.22,
                );
            } else if (spec.side && spec.arches) {
                poly(arch(x, top + 0.3, 1.94, top + 0.34, 0.58), trim, 0.2);
                poly(arch(x, top + 0.31, 1.56, top + 0.33, 0.39), base, 0.21);
            } else if (!row && !spec.shutters)
                poly(
                    [
                        [x - 1, top + 0.3],
                        [x + 1, top + 0.3],
                        [x, top + 0.79],
                    ],
                    trim,
                    0.19,
                );
            if (rail) balcony(x, y, 2.27, 0.76, trim, iron, rect, poly);
            if (brick) rect(x - step / 2, y, 0.15, (eaves - 4.76) / rows - 0.4, '#c8a68c', 0.05);
        }
    }
}

/** @param {SceneBuilding} building */
export function strosmajerova(building) {
    const spec = fronts.get(building.osm_id);
    if (!spec) return null;
    const ring = pinnedRing(building, {
        version: spec.version,
        height: {
            origin: 'estimated',
            rule: spec.levels ? 'levels × 3.3 m' : '9 m fallback',
            value: spec.levels ? spec.levels * 3.3 : 9,
        },
    });
    if (!ring || !runsAlong(ring, spec.street, spec.first)) return null;

    /** @type {Frontage[]} */
    const faces = [[[0, 0], [1, 0], (_, rect, poly) => roof(spec, poly)]];
    spec.bays.forEach((_, i) =>
        faces.push([
            spec.street[i],
            spec.street[i + 1],
            (length, rect, poly) => elevation(spec, i, length, rect, poly),
        ]),
    );
    const { side: sideStreet, sideBays } = spec;
    if (sideStreet && sideBays) {
        const start = spec.sideStart ?? 5;
        if (!runsAlong(ring, sideStreet, start)) return null;
        const side = { ...spec, bays: sideBays, portal: undefined, door: undefined };
        sideBays.forEach((_, i) =>
            faces.push([
                sideStreet[i],
                sideStreet[i + 1],
                (length, rect, poly) => elevation(side, i, length, rect, poly),
            ]),
        );
    }
    return {
        geometry: reliefGeometry(faces),
        wallHeight: spec.eaves,
        palette: [spec.tile, spec.plaster],
    };
}
