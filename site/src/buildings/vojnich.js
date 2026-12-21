import { balcony } from '../kit/balcony.js';
import { arch, archedWindow, createFacadeRelief } from '../kit/facade-relief.js';
import { masonry } from '../kit/materials.js';
import { pinnedRing } from '../kit/pinned-footprint.js';

/** @import { SceneBuilding } from '../types' */

// Visual estimates from Korzo frames 066, 069, 070 and 081.
const eaves = 13.2;
const red = '#b85949';
const stone = '#ead5ad';
const tile = '#65565a';
const start = [101.1, -75.43];
const end = [128.84, -80.47];

function streetRoof(length, polygon) {
    // Only the street wing, clear of the courtyard. Ends follow the party walls.
    const a = [0, eaves, 0],
        b = [length, eaves, 0];
    const c = [length - 1.1, eaves, -9],
        d = [-1.24, eaves, -9];
    const left = [4, 17, -3.4],
        right = [length - 5, 17, -3.4];
    polygon([a, b, right, left], tile);
    polygon([b, c, right], tile);
    polygon([c, d, left, right], tile);
    polygon([d, a, left], tile);
}

function pointedBay(center, polygon) {
    const half = 1.85;
    const base = 4.83;
    const peak = [center, 18.5, 0];
    // Each half has its own sloping plane. Keep frames parallel to the glazing.
    for (const side of [-1, 1]) {
        const point = (t, y, offset = 0) => {
            const u = side < 0 ? 1 - t : t;
            return [center + side * half * u, y, half * (1 - u) + offset];
        };
        function panel(a, b, bottom, top, shade, offset) {
            polygon(
                [
                    point(a, bottom, offset),
                    point(b, bottom, offset),
                    point(b, top, offset),
                    point(a, top, offset),
                ],
                shade,
            );
        }
        panel(0, 1, base, eaves, red, 0);
        panel(0, 1, base, base + 0.25, stone, 0.04);
        panel(0, 1, 12.55, eaves, stone, 0.04);
        panel(0, 0.045, base, eaves, stone, 0.06);
        panel(0.955, 1, base, eaves, stone, 0.06);
        for (const sill of [5.35, 9.5]) {
            const top = sill + (sill < 6 ? 2.7 : 2);
            panel(0.16, 0.84, sill - 0.12, top + 0.12, stone, 0.05);
            panel(0.21, 0.79, sill, top, '#586579', 0.07);
            panel(0.48, 0.52, sill, top, stone, 0.09);
            panel(0.21, 0.79, top - 0.55, top - 0.46, stone, 0.09);
        }
        const a = point(0, eaves),
            b = point(1, eaves);
        polygon([a, b, peak], '#626071');
        const rear = [center, eaves, -half];
        const edge = side < 0 ? a : b;
        polygon(side < 0 ? [rear, edge, peak] : [edge, rear, peak], '#626071');
    }
    polygon(
        [
            [center - half, base, 0],
            [center + half, base, 0],
            [center, base, half],
        ],
        masonry.shadow,
    );
}

// Frame 068 shows paired lights flanking a single light on each wing.
function windows(x, paired, rect, poly) {
    const width = paired ? 2.56 : 1.46;
    const left = x - width / 2;
    for (const [bottom, height] of [
        [5.4, 2.57],
        [9.62, 1.91],
    ]) {
        const top = bottom + height;
        rect(left - 0.12, bottom - 0.09, width + 0.24, height + 0.18, stone, 0.06);
        const count = paired ? 2 : 1;
        const span = width / count;
        for (let i = 0; i < count; i++) {
            const u = left + i * span;
            rect(u + 0.08, bottom, span - 0.16, height, '#586579', 0.08);
            rect(u + 0.08, top - 0.61, span - 0.16, 0.09, '#fff0db', 0.1);
            rect(u + span / 2 - 0.04, bottom, 0.08, height - 0.6, '#fff0db', 0.1);
            if (bottom < 6) {
                rect(u + 0.04, 4.91, span - 0.08, 0.42, stone, 0.08);
                const mid = u + span / 2;
                poly(
                    [
                        [mid, 4.95],
                        [mid + 0.35, 5.12],
                        [mid, 5.29],
                        [mid - 0.35, 5.12],
                    ],
                    '#ad936b',
                    0.11,
                );
            }
        }
        rect(left - 0.19, bottom - 0.12, width + 0.38, 0.13, stone, 0.21);
        const rise = bottom < 6 ? 0.69 : 0.17;
        poly(arch(x, top, width + 0.38, top + 0.12, rise), '#a78561', 0.12);
        poly(arch(x, top, width + 0.21, top + 0.1, rise - 0.05), stone, 0.14);
        const tip = top + rise;
        poly(
            [
                [x, tip - 0.12],
                [x + 0.14, tip + 0.06],
                [x, tip + 0.31],
                [x - 0.14, tip + 0.06],
            ],
            stone,
            0.18,
        );
        rect(left - 0.19, top, width + 0.38, 0.1, '#fff0db', 0.2);
    }
}

function stoneBalcony(x, rect, poly) {
    balcony(x, 4.83, 4.78, 2.36, stone, stone, rect, poly);
    for (let i = -6; i <= 6; i++) {
        const u = x + i * 0.39;
        rect(u - 0.06, 4.83, 0.12, 0.84, stone, 2.37);
        rect(u - 0.09, 5.03, 0.18, 0.19, stone, 2.38);
    }
    for (const u of [x - 2.21, x + 2.21]) {
        rect(u - 0.13, 4.82, 0.26, 1.04, stone, 2.39);
        for (const side of [-1, 1]) {
            const a = u + side * 0.12;
            const cheek = [
                [a, 3.71, 0],
                [a, 4.65, 2.26],
                [a, 4.65, 0],
            ];
            poly(side < 0 ? cheek : cheek.reverse(), '#b09472');
        }
        poly(
            [
                [u - 0.12, 3.71, 0],
                [u + 0.12, 3.71, 0],
                [u + 0.12, 4.65, 2.26],
                [u - 0.12, 4.65, 2.26],
            ],
            stone,
        );
    }
}

/** @param {SceneBuilding} building */
export function vojnichFacade(building) {
    if (
        !pinnedRing(building, {
            type: 'relation',
            id: 1180038,
            rings: 2,
            height: { origin: 'estimated' },
        })
    )
        return null;

    function front(length, rectangle, polygon) {
        streetRoof(length, polygon);
        pointedBay(length / 2, polygon);
        stoneBalcony(length / 2, rectangle, polygon);
        rectangle(0, 12.55, length, 0.65, '#987452', 0.03);
        rectangle(0, 12.38, length, 0.2, stone, 0.12);
        rectangle(0, 13, length, 0.2, stone, 0.24);
        for (let i = 0; i < 35; i++) {
            const x = ((i + 0.5) * length) / 35;
            rectangle(x - 0.12, 12.58, 0.24, 0.42, stone, 0.18);
            polygon(
                [
                    [x, 12.09],
                    [x + 0.29, 12.39],
                    [x - 0.29, 12.39],
                ],
                stone,
                0.09,
            );
        }
        rectangle(0, 4.6, length, 0.25, stone, 0.03);
        const span = length / 7;
        for (let i = 0; i < 7; i++) {
            const x = (i + 0.5) * span;
            archedWindow(x, 0.15, 3, 2.6, 1.5, rectangle, polygon);
            polygon(
                [
                    [x - 0.12, 4],
                    [x + 0.12, 4],
                    [x + 0.25, 4.54],
                    [x - 0.25, 4.54],
                ],
                stone,
                0.13,
            );
            rectangle(x - 1.43, 2.26, 2.86, 0.31, '#382f35', 0.12);
            for (const side of [-1, 1])
                rectangle(x + side * 0.68 - 0.04, 0.15, 0.08, 2.11, '#493631', 0.13);
            if (i !== 3) windows(x, i !== 1 && i !== 5, rectangle, polygon);
        }
    }
    const mesh = createFacadeRelief(building, 4, 9.9, 'Vojnich palace', [[start, end, front]]);
    return mesh ? { mesh, palette: [tile, red], wallHeight: eaves } : null;
}
