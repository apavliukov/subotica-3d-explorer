import { balcony } from '../kit/balcony.js';
import { arch, archedWindow, framedWindow, reliefGeometry } from '../kit/facade-relief.js';
import { pinnedRing } from '../kit/pinned-footprint.js';

/** @import { Frontage, Polygon, Rectangle } from '../kit/facade-relief.js' */
/** @import { SceneBuilding } from '../types' */

/**
 * Draws one street edge of a junction building.
 * @callback JunctionDraw
 * @param {number} length
 * @param {Rectangle} rect
 * @param {Polygon} poly
 * @param {number} bays
 * @param {number} edge Ring index of the edge start.
 * @param {Junction} spec
 * @returns {void}
 */

/**
 * @typedef {object} Junction
 * @property {number} version
 * @property {number} eaves
 * @property {number} peak
 * @property {string} plaster
 * @property {string} tile
 * @property {number[][]} outline The ring without its closing vertex.
 * @property {number} first Ring index of the first street edge.
 * @property {number[]} bays Window bays per street edge.
 * @property {JunctionDraw} draw
 * @property {number[]} roof Outline indices along the eaves.
 * @property {number[][]} ridge Ridge point above each eave corner.
 * @property {number} [partyWall] Outline index of the eave edge left unroofed.
 * @property {string} [base]
 * @property {boolean} [low]
 * @property {string} [ochreBase] Ground-floor colour of the arcade continuation.
 */

const stone = '#fff1d5',
    iron = '#413a38',
    wood = '#573d33';

/** @type {JunctionDraw} */
function greenFront(length, rect, poly, bays, edge) {
    rect(0, 0, length, 4.45, '#a5b69c', 0.02);
    rect(0, 0, length, 0.48, '#746e67', 0.04);
    for (const y of [4.37, 8.32, 9.31]) {
        rect(0, y, length, 0.17, stone, 0.16);
        rect(0, y + 0.17, length, 0.09, '#88917c', 0.21);
    }
    if (!bays) return;
    const step = length / bays;
    for (let i = 0; i < bays; i++) {
        const x = (i + 0.5) * step;
        const door = edge === 1 && i === bays - 1;
        const central = edge === 3 && i === 1;
        rect(x - 1, 0.06, 2, 3.17, wood, 0.07);
        rect(x - 0.88, 0.2, 1.76, 2.88, '#48575a', 0.09);
        rect(x - 0.05, 0.2, 0.1, 2.88, iron, 0.12);
        rect(x - 0.88, 2.57, 1.76, 0.11, iron, 0.12);
        if (door) {
            poly(
                [
                    [x - 1.41, 3.3],
                    [x + 1.41, 3.3],
                    [x, 4.09],
                ],
                stone,
                0.24,
            );
            poly(
                [
                    [x - 1.08, 3.39],
                    [x + 1.08, 3.39],
                    [x, 3.94],
                ],
                '#bac6a9',
                0.26,
            );
            for (const side of [-1, 1]) rect(x + side * 1.13 - 0.1, 0, 0.2, 3.31, stone, 0.17);
        }
        framedWindow(x, central ? 4.51 : 4.94, 1.58, central ? 3.12 : 2.69, rect);
        rect(x - 0.06, 4.91, 0.12, 2.75, stone, 0.13);
        rect(x - 1.08, 7.88, 2.16, 0.14, stone, 0.16);
        rect(x - 0.95, 8.72, 1.9, 0.24, '#b6bea8', 0.06);
        for (const side of [-1, 1]) rect(x + side * 1.15 - 0.09, 4.63, 0.18, 3.65, stone, 0.14);
        if (central) balcony(x, 4.54, 3.11, 0.93, stone, iron, rect, poly);
    }
}

/** @type {JunctionDraw} */
function arcade(length, rect, poly, bays, edge) {
    const corner = edge === 9;
    rect(0, 0, length, 4.72, '#b68c56', 0.02);
    for (let i = 1; i < 12; i++) rect(0, i * 0.39, length, 0.034, '#856243', 0.04);
    for (const y of [4.52, 5.41, 9.58, 10.02]) {
        rect(0, y, length, 0.23, stone, 0.18);
        rect(0, y + 0.23, length, 0.11, '#97734c', 0.24);
    }
    if (!bays) return;
    const step = length / bays;
    for (let i = 0; i < bays; i++) {
        const x = step * (i + 0.5);
        const width = Math.min(2.26, step * 0.72);
        archedWindow(x, 0.14, width, 3.02, 1.03, rect, poly);
        if (corner) {
            rect(x - 1.13, 0, 2.26, 2.84, wood, 0.14);
            for (const u of [x - 0.99, x + 0.07]) {
                rect(u, 0.78, 0.92, 1.92, '#384049', 0.16);
                rect(u, 0.13, 0.92, 0.49, iron, 0.16);
            }
            balcony(x, 5.12, 3.25, 0.8, stone, iron, rect, poly);
        }
        poly(
            [
                [x - 0.12, 4],
                [x + 0.12, 4],
                [x + 0.23, 4.5],
                [x - 0.23, 4.5],
            ],
            stone,
            0.15,
        );
        framedWindow(x, 5.79, 1.58, 2.75, rect);
        rect(x - 0.97, 8.71, 1.94, 0.14, stone, 0.17);
        if (corner || i % 2) {
            poly(arch(x, 8.85, 2.37, 8.9, 0.54), stone, 0.19);
            poly(arch(x, 8.86, 1.86, 8.9, 0.36), '#c39a58', 0.21);
        } else {
            poly(
                [
                    [x - 1.23, 8.85],
                    [x + 1.23, 8.85],
                    [x, 9.49],
                ],
                stone,
                0.19,
            );
            poly(
                [
                    [x - 0.88, 8.91],
                    [x + 0.88, 8.91],
                    [x, 9.31],
                ],
                '#c39a58',
                0.21,
            );
        }
        if (!corner) {
            rect(x - 0.85, 4.94, 1.7, 0.47, '#765944', 0.07);
            for (let j = -3; j <= 3; j++) rect(x + j * 0.23 - 0.05, 4.94, 0.1, 0.47, stone, 0.11);
        }
    }
}

/** @type {JunctionDraw} */
function continuation(length, rect, poly, bays, edge, { ochreBase }) {
    rect(0, 0, length, 4.52, ochreBase ?? '#bea581', 0.025);
    // Frame 141 across the garden shows horizontal courses around the arches.
    if (ochreBase) {
        for (let y = 0.5; y < 4.52; y += 0.38) rect(0, y, length, 0.03, '#9d7747', 0.04);
    }
    for (const y of [4.52, 5.41, 9.58, 10.02]) rect(0, y, length, 0.26, stone, 0.18);
    const span = length / bays;
    for (let i = 0; i < bays; i++) {
        const x = span * (i + 0.5);
        archedWindow(x, 0.14, span * 0.68, 3.02, 1.03, rect, poly);
        framedWindow(x, 5.79, 1.58, 2.75, rect);
        rect(x - 1, 5.51, 2, 0.17, stone, 0.21);
        rect(x - 1.05, 8.76, 2.1, 0.22, stone, 0.17);
        rect(x - 0.65, 4.96, 1.3, 0.34, '#b69a6b', 0.06);
    }
}

// Frames 090–092. Shop divisions behind the trees are estimates.
/** @type {JunctionDraw} */
function shops(length, rect, poly, bays, edge, { plaster, base = plaster, eaves, low }) {
    const step = length / bays;
    rect(0, 0, length, 4.1, base, 0.02);
    rect(0, 0, length, 0.4, '#79675b', 0.04);
    rect(0, 4, length, 0.18, stone, 0.14);
    rect(0, eaves - 0.47, length, 0.22, stone, 0.13);
    rect(0, eaves - 0.22, length, 0.22, wood, 0.24);
    for (let i = 0; i < bays; i++) {
        const x = step * (i + 0.5),
            w = step * 0.73;
        rect(x - w / 2, 0.04, w, 3.38, wood, 0.06);
        rect(x - w / 2 + 0.11, 0.19, w - 0.22, 3.12, '#45545a', 0.08);
        rect(x - 0.05, 0.18, 0.1, 3.14, iron, 0.1);
        rect(x - w / 2, 2.62, w, 0.1, iron, 0.1);
        if (low) {
            rect(x - w / 2, 3.46, w, 0.49, i % 2 ? '#ab693d' : '#694739', 0.16);
            rect(x - step / 2, 0.41, 0.31, 4.36, stone, 0.1);
            rect(x - step / 2, 4.52, 0.47, 0.22, stone, 0.15);
        } else {
            framedWindow(x, 5.48, 1.52, 2.61, rect);
            for (const y of [5.21, 8.28]) rect(x - 1.02, y, 2.04, 0.18, stone, 0.17);
            poly(
                [
                    [x - 1, 8.46],
                    [x + 1, 8.46],
                    [x, 8.78],
                ],
                stone,
                0.16,
            );
            rect(x - 0.2, 8.86, 0.4, 0.34, stone, 0.17);
        }
    }
}

/** @type {Map<number, Junction>} */
const buildings = new Map([
    [
        77685163,
        {
            version: 1,
            eaves: 5.4,
            peak: 8.7,
            plaster: '#e7bd84',
            tile: '#a55739',
            outline: [
                [-73.03, -130.68],
                [-63.76, -120.78],
                [-53.27, -130.77],
                [-62.54, -140.68],
                [-67.62, -136.52],
                [-65.61, -133.52],
                [-67.1, -132.28],
                [-69.43, -134.43],
            ],
            first: 1,
            bays: [5],
            draw: shops,
            low: true,
            base: '#e0b57e',
            roof: [0, 1, 2, 3, 5, 6],
            ridge: [
                [-69, -128],
                [-69, -128],
                [-61, -134],
                [-61, -134],
                [-63, -133],
                [-66, -130.73],
            ],
        },
    ],
    [
        77685155,
        {
            version: 3,
            eaves: 9.8,
            peak: 12.1,
            plaster: '#ceab92',
            tile: '#785447',
            outline: [
                [-116.71, -146.61],
                [-98.38, -114.08],
                [-92.1, -119.06],
                [-95.83, -125.06],
                [-90.77, -127.94],
                [-102.25, -147.22],
                [-105.97, -154.06],
            ],
            first: 0,
            bays: [10, 2],
            draw: shops,
            base: '#aa8974',
            roof: [0, 1, 2, 3, 6],
            ridge: [
                [-111, -145],
                [-97, -120],
                [-97, -120],
                [-100, -125],
                [-111, -145],
            ],
        },
    ],
    [
        77685066,
        {
            version: 4,
            eaves: 9.8,
            peak: 12.4,
            plaster: '#e0a99e',
            tile: '#754d3d',
            outline: [
                [-144.96, -135.51],
                [-137.97, -123.26],
                [-140.8, -121.8],
                [-135.2, -111.35],
                [-122.05, -118.9],
                [-132.42, -136.82],
                [-132.28, -137.33],
                [-134.67, -141.57],
                [-134.99, -141.45],
            ],
            first: 4,
            bays: [6, 0, 1],
            draw: shops,
            base: '#c77e72',
            roof: [0, 1, 3, 4, 5, 7],
            ridge: [
                [-137, -133],
                [-132, -124],
                [-130, -121],
                [-130, -121],
                [-137, -133],
                [-137, -133],
            ],
        },
    ],
    [
        77685068,
        {
            version: 3,
            eaves: 10.4,
            peak: 13.4,
            plaster: '#d6b78c',
            tile: '#795545',
            outline: [
                [-201.18, -81.51],
                [-193.96, -72.49],
                [-185.01, -60.89],
                [-180.67, -55.73],
                [-165.07, -36.39],
                [-157, -42.61],
                [-142.06, -54.65],
                [-152.18, -66.69],
                [-154.86, -65.05],
                [-152.54, -62.46],
                [-163.3, -53.74],
                [-166.2, -57.18],
                [-168.51, -60.19],
                [-166.71, -61.43],
                [-169.01, -64.86],
                [-170.22, -63.61],
                [-190.72, -89.39],
            ],
            first: 4,
            bays: [3, 6],
            draw: continuation,
            roof: [4, 5, 6, 9, 10, 12],
            ridge: [
                [-165, -45],
                [-160, -49],
                [-151, -56],
                [-151, -56],
                [-163, -46.56],
                [-165, -45],
            ],
        },
    ],
    [
        77685048,
        {
            version: 2,
            eaves: 10.4,
            peak: 13.7,
            plaster: '#e1be78',
            ochreBase: '#c89b59',
            tile: '#754d3d',
            outline: [
                [-158.54, -74.01],
                [-152.18, -66.69],
                [-142.06, -54.65],
                [-137.26, -58.82],
                [-131.89, -62.96],
                [-129.5, -65.04],
                [-124.41, -69.19],
                [-119.34, -72.93],
                [-127.1, -84.09],
                [-135.48, -77.44],
                [-138.94, -81.74],
                [-146.72, -75.5],
                [-142.95, -71.21],
                [-146.25, -68.29],
                [-154.05, -78.17],
            ],
            first: 2,
            bays: [2, 2, 1, 2, 2],
            draw: continuation,
            partyWall: 7,
            roof: [2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 1],
            ridge: [
                [-141, -64],
                [-141, -64],
                [-133.888, -69.804],
                [-132.11, -71.255],
                [-126.776, -75.608],
                [-123.22, -78.51],
                [-123.22, -78.51],
                [-132.11, -71.255],
                [-141, -64],
                [-141, -64],
                [-141, -64],
            ],
        },
    ],
    [
        77685062,
        {
            version: 3,
            eaves: 10.4,
            peak: 13.7,
            plaster: '#e5bd70',
            tile: '#754d3d',
            outline: [
                [-146.51, -105.19],
                [-143.95, -100.05],
                [-131.01, -107.66],
                [-120.62, -89.33],
                [-127.1, -84.09],
                [-119.34, -72.93],
                [-115.91, -75.61],
                [-114.55, -76.66],
                [-109.76, -80.83],
                [-105.29, -84.14],
                [-104.55, -88.42],
                [-107.77, -93.83],
                [-112.42, -101.9],
                [-122.05, -118.9],
                [-135.2, -111.35],
                [-140.26, -108.47],
            ],
            first: 5,
            bays: [1, 0, 2, 2, 1, 2, 3, 6],
            draw: arcade,
            partyWall: 4,
            roof: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 2],
            ridge: [
                [-113, -88],
                [-123.22, -78.51],
                [-123.22, -78.51],
                [-120.154, -81.357],
                [-119.132, -82.306],
                [-115.044, -86.102],
                [-113, -88],
                [-113, -88],
                [-114.8, -91],
                [-119, -98],
                [-125, -108],
                [-125, -108],
                [-125, -108],
            ],
        },
    ],
    [
        77685130,
        {
            version: 2,
            eaves: 9.6,
            peak: 12.6,
            plaster: '#c4d1b6',
            tile: '#79584a',
            outline: [
                [-95.8, -109.44],
                [-94.99, -108.1],
                [-88.92, -97.88],
                [-79.93, -105.78],
                [-71.85, -112.85],
                [-63.76, -120.78],
                [-73.03, -130.68],
                [-85.9, -119.03],
            ],
            first: 0,
            bays: [0, 4, 3, 3, 3],
            draw: greenFront,
            roof: [0, 1, 2, 3, 4, 5, 6, 7],
            ridge: [
                [-87, -108],
                [-87, -108],
                [-87, -108],
                [-84, -111],
                [-75, -119],
                [-75, -119],
                [-75, -119],
                [-84, -111],
            ],
        },
    ],
]);

// Each eave edge slopes up to a ridge segment or a single hip apex.
/**
 * @param {Junction} spec
 * @param {Polygon} poly
 */
function pitchedRoof({ outline, roof, ridge, partyWall, eaves, peak, tile }, poly) {
    const low = roof.map((i) => [outline[i][0], eaves, outline[i][1]]);
    const high = ridge.map(([x, z]) => [x, peak, z]);
    for (let i = 0; i < low.length; i++) {
        const j = (i + 1) % low.length;
        if (roof[i] === partyWall) continue;
        poly([low[i], low[j], high[j]], tile);
        if (high[i][0] !== high[j][0] || high[i][2] !== high[j][2]) {
            poly([low[i], high[j], high[i]], tile);
        }
    }
}

/** @param {SceneBuilding} building */
export function westJunction(building) {
    const spec = buildings.get(building.osm_id);
    if (!spec) return null;
    const ring = pinnedRing(building, {
        version: spec.version,
        height: { rule: '9 m fallback', value: 9 },
    });
    if (!ring) return null;
    const { outline, bays, draw, eaves, tile, plaster } = spec;
    if (
        ring.length !== outline.length + 1 ||
        ring.some(([x, z], i) => {
            const point = outline[i % outline.length];
            return x !== point[0] || z !== point[1];
        })
    )
        return null;
    /** @type {Frontage[]} */
    const faces = [[[0, 0], [1, 0], (_, rect, poly) => pitchedRoof(spec, poly)]];
    bays.forEach((count, offset) => {
        const i = spec.first + offset;
        faces.push([
            outline[i],
            outline[i + 1],
            (length, rect, poly) => draw(length, rect, poly, count, i, spec),
        ]);
    });
    return { geometry: reliefGeometry(faces), wallHeight: eaves, palette: [tile, plaster] };
}
