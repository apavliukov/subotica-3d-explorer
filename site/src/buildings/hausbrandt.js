import { terracePlacements } from '../environment/hausbrandt-terrace.js';
import { arch, reliefGeometry } from '../kit/facade-relief.js';
import { pinnedRing, sameRing } from '../kit/pinned-footprint.js';

/** @import { Draw, Frontage } from '../kit/facade-relief.js' */
/** @import { SceneBuilding } from '../types' */

// The three short edges between the square and the lane form the café entrance.
const outline = [
    [-52.61, -107.09],
    [-52.05, -105.39],
    [-51.19, -104.09],
    [-34.45, -99.58],
    [-30.16, -109.25],
    [-32.81, -109.3],
    [-39.85, -111.54],
    [-45.08, -116.28],
    [-52.3, -108.36],
    [-52.61, -107.09],
];
const plaster = '#d88670',
    cream = '#ffe1b1',
    gold = '#d4a16d';
const iron = '#30272a',
    glass = '#384452',
    wood = '#593932';
const eaves = 8.6;

function bands(length, rect) {
    rect(0, 0, length, 0.68, '#b79171', 0.035);
    for (const [y, h, shade, depth] of [
        [0.66, 0.07, cream, 0.05],
        [2.1, 0.09, cream, 0.05],
        [3.93, 0.18, cream, 0.08],
        [7.66, 0.14, cream, 0.09],
        [7.8, 0.4, '#a65446', 0.05],
        [8.2, 0.17, gold, 0.1],
        [8.37, 0.16, cream, 0.15],
        [8.53, 0.07, iron, 0.17],
    ])
        rect(0, y, length, h, shade, depth);
    const n = Math.round(length / 0.52);
    for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) * length) / n;
        rect(x - 0.17, 7.85, 0.34, 0.3, cream, 0.07);
        rect(x - 0.14, 7.88, 0.28, 0.24, plaster, 0.08);
        rect(x - 0.08, 8.13, 0.16, 0.2, cream, 0.13);
    }
}

function upper(x, w, rect, poly) {
    poly(arch(x, 6.69, w + 0.38, 6.94, 0.26), cream, 0.11);
    poly(arch(x, 6.83, w + 0.21, 6.93, 0.16), gold, 0.13);
    rect(x - w / 2 - 0.12, 4.35, w + 0.24, 2.45, cream, 0.1);
    rect(x - w / 2, 4.48, w, 2.17, glass, 0.13);
    rect(x - w / 2, 5.99, w, 0.08, cream, 0.15);
    if (w > 1) rect(x - 0.035, 4.48, 0.07, 2.17, cream, 0.15);
    rect(x - w / 2 - 0.18, 4.28, w + 0.36, 0.14, cream, 0.18);
}

function shop(x, w, rect) {
    rect(x - w / 2 - 0.1, 0.12, w + 0.2, 2.73, cream, 0.07);
    rect(x - w / 2, 0.12, w, 2.6, wood, 0.09);
    rect(x - w / 2 + 0.08, 0.38, w - 0.16, 2.23, '#23232a', 0.11);
    rect(x - 0.04, 0.38, 0.08, 2.23, wood, 0.13);
    rect(x - w / 2, 2.19, w, 0.08, wood, 0.13);
    rect(x - w / 2 - 0.09, 0, w + 0.18, 0.14, gold, 0.15);
}

function wing(count) {
    return (length, rect, poly) => {
        bands(length, rect);
        for (const x of [0, length - 0.48]) rect(x, 0.69, 0.48, 6.97, cream, 0.06);
        for (let i = 0; i < count; i++) {
            const x = ((i + 0.5) * length) / count;
            upper(x, 1.14, rect, poly);
            shop(x, 1.56, rect);
            // Iron brackets below the projecting awning.
            for (const u of [x - 1, x + 1]) {
                rect(u, 1.94, 0.08, 1.55, iron, 0.09);
                const brace = [
                    [u, 2.12, 0.09],
                    [u, 3.58, 1.42],
                    [u, 3.58, 1.3],
                    [u, 2.24, 0.09],
                ];
                poly(brace, iron);
                poly(brace.reverse(), iron);
            }
        }
    };
}

// Gold lettering on the outward face of the canopy, in the doorway frame.
// Each pair of digits gives a point in a four-by-six lettering grid.
const lettering = {
    H: ['0006', '4046', '0343'],
    A: ['002640', '1232'],
    U: ['060110304146'],
    S: ['46160504133342413000'],
    B: ['00063645443303', '3342413000'],
    R: ['00063645443303', '2340'],
    N: ['00064046'],
    D: ['00062645412000'],
    T: ['0646', '2620'],
    C: ['461605011040'],
    F: ['000646', '0333'],
    E: ['46060040', '0333'],
};

function sign(length, rect, poly) {
    const label = 'HAUSBRANDT CAFFE';
    const pitch = 0.194;
    const left = (length - pitch * label.length) / 2;
    const depth = 2.02;
    const right = length - left + 0.1;
    const bottom = 3.27,
        top = 3.79;
    const face = [
        [left - 0.1, bottom],
        [right, bottom],
        [right, top],
        [left - 0.1, top],
    ];
    const back = face.map(([x, y]) => [x, y, depth - 0.34]);
    poly(face, '#432823', depth);
    for (let i = 0; i < face.length; i++) {
        const j = (i + 1) % face.length;
        poly([face[j], face[i], back[i], back[j]], wood, depth);
    }
    poly(back.reverse(), iron);
    for (const y of [3.28, 3.75]) rect(left - 0.1, y, 3.3, 0.025, gold, depth + 0.01);
    for (const [index, letter] of [...label].entries()) {
        if (letter === ' ') continue;
        const x = left + index * pitch + 0.03;
        for (const path of lettering[letter]) {
            for (let i = 2; i < path.length; i += 2) {
                const a = x + path[i - 2] * 0.033,
                    b = 3.37 + path[i - 1] * 0.052;
                const u = x + path[i] * 0.033,
                    v = 3.37 + path[i + 1] * 0.052;
                const scale = 0.018 / Math.hypot(u - a, v - b);
                const dx = (u - a) * scale,
                    dy = (v - b) * scale;
                poly(
                    [
                        [a - dx + dy, b - dy - dx],
                        [u + dx + dy, v + dy - dx],
                        [u + dx - dy, v + dy + dx],
                        [a - dx - dy, b - dy + dx],
                    ],
                    '#ffe098',
                    depth + 0.02,
                );
            }
        }
    }
}

function entrance(length, rect, poly) {
    sign(length, rect, poly);
    bands(length, rect);
    const x = length / 2;
    upper(x, 0.8, rect, poly);
    shop(x, 1.12, rect);
    // Fluted shell above the door.
    for (let i = 0; i < 15; i++) {
        const u = x - 0.9 + i * 0.12;
        const foot = x + (u - x) * 0.52;
        const y = 2.78 + 0.22 * ((u - x) / 0.9) ** 2;
        poly(
            [
                [foot, y],
                [foot + 0.063, y],
                [u + 0.12, 3.52],
                [u, 3.52],
            ],
            i % 2 ? '#e1b67f' : cream,
            0.19,
        );
    }
    poly(arch(x, 2.73, 0.58, 2.8, 0.16), gold, 0.22);
    rect(0, 3.52, length, 0.37, wood, 0.16);
    for (const u of [0.12, length - 0.12]) {
        rect(u - 0.025, 2.34, 0.05, 0.46, iron, 0.19);
        rect(u - 0.08, 2.41, 0.16, 0.22, iron, 0.21);
        rect(u - 0.05, 2.45, 0.1, 0.14, gold, 0.22);
        poly(
            [
                [u - 0.12, 2.63],
                [u + 0.12, 2.63],
                [u, 2.76],
            ],
            iron,
            0.24,
        );
    }
}

function cheek(length, rect, poly) {
    bands(length, rect);
    upper(length / 2, 0.59, rect, poly);
    rect(length / 2 - 0.21, 0.69, 0.42, 2.94, cream, 0.08);
    for (let i = -2; i <= 2; i++) rect(length / 2 + i * 0.07, 0.69, 0.025, 1.06, gold, 0.1);
}

function silhouette(_, rect, poly) {
    const edge = outline.map(([x, z]) => [x, eaves, z]);
    const west = [-49.6, 10.45, -107.2],
        east = [-37, 10.45, -105];
    const tile = '#a5563c';
    for (const i of [7, 8, 0, 1]) poly([edge[i], edge[i + 1], west], tile);
    poly([edge[2], edge[3], east, west], tile);
    for (const i of [3, 4, 5]) poly([edge[i], edge[i + 1], east], tile);
    poly([edge[6], edge[7], west, east], tile);

    // Silver cap and raised seams over the three entrance windows.
    const peak = [-50.85, 13.45, -106.55];
    const base = [8, 0, 1, 2].map((i) => edge[i]);
    base.push([-49.35, eaves, -105.67], [-49.88, eaves, -108.64], base[0]);
    for (let i = 0; i < base.length - 1; i++) {
        const a = base[i],
            b = base[i + 1];
        const seam = a.map((v, j) => v + (b[j] - v) * 0.045);
        poly([a, seam, peak], '#788491');
        poly([seam, b, peak], '#c2cbd6');
    }

    // Continuous canopy follows both wings and flares around the entrance.
    const rim = [
        [-46.23, -117.33],
        [-53.83, -109],
        [-54.47, -107.15],
        [-53.66, -104.28],
        [-51.85, -102.54],
        [-34.85, -98.1],
    ];
    const wall = [7, 8, 0, 1, 2, 3].map((i) => outline[i]);
    for (let i = 0; i < rim.length - 1; i++) {
        const [x, z] = rim[i],
            [u, v] = rim[i + 1];
        const a = [wall[i][0], 4, wall[i][1]],
            b = [wall[i + 1][0], 4, wall[i + 1][1]];
        const c = [u, 3.8, v],
            d = [x, 3.8, z];
        poly([d, c, b, a], '#8b7860');
        poly([a, b, c, d], '#493e36');
        poly([[x, 3.52, z], [u, 3.52, v], c, d], iron);
        const n = Math.ceil(Math.hypot(u - x, v - z) / 0.23);
        const point = (t, y) => [x + (u - x) * t, y, z + (v - z) * t];
        for (let k = 0; k < n; k++) {
            poly(
                [
                    point(k / n, 3.8),
                    point((k + 0.9) / n, 3.8),
                    point((k + 0.86) / n, 4.04),
                    point((k + 0.1) / n, 4.04),
                ],
                cream,
            );
        }
    }
}

/** @param {SceneBuilding} building */
function matchesCafe(building) {
    const ring = pinnedRing(building, {
        id: 77765210,
        version: 3,
        levels: 2,
        height: { value: 6.6 },
    });
    return ring !== null && sameRing(ring, outline);
}

/** @param {{ buildings: SceneBuilding[] }} data */
export function cafeTerrace(data) {
    return data.buildings.some(matchesCafe) ? terracePlacements(outline[2], outline[3]) : [];
}

/** @param {SceneBuilding} building */
export function hausbrandtFacade(building) {
    if (!matchesCafe(building)) return null;
    const ring = outline;
    const geometry = reliefGeometry([
        [[0, 0], [1, 0], silhouette],
        .../** @type {[number, Draw][]} */ ([
            [7, wing(3)],
            [8, cheek],
            [0, entrance],
            [1, cheek],
            [2, wing(5)],
        ]).map(([i, draw]) => /** @type {Frontage} */ ([ring[i], ring[i + 1], draw])),
    ]);
    return { geometry, palette: ['#a5563c', plaster], wallHeight: eaves };
}
