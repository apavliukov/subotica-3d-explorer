import { arch, archedWindow, framedWindow } from '../kit/facade-relief.js';

/** @import { RowDraw } from './street-rows.js' */
/** @import { Draw, Polygon, Rectangle } from '../kit/facade-relief.js' */

const stone = '#f6e2be';
const metal = '#364955';

// Baked bands of sky and street color keep the glazing in the masonry batch.
function glazing(left, width, bottom, top, rect, poly) {
    const panes = Math.max(2, Math.round(width / 1.55));
    const step = width / panes;
    const height = top - bottom;
    rect(left, bottom, width, height, metal, 0.035);
    for (let i = 0; i < panes; i++) {
        const x = left + step * i + 0.05;
        const w = step - 0.1;
        const horizon = bottom + height * (0.34 + (0.16 * i) / panes);
        rect(x, bottom + 0.12, w, height - 0.24, i % 3 ? '#80a8bc' : '#7197ad', 0.06);
        rect(x, bottom + 0.12, w, horizon - bottom - 0.12, '#536c77', 0.075);
        poly(
            [
                [x, horizon],
                [x + w, horizon + 0.18],
                [x + w, horizon + 0.63],
                [x, horizon + 0.45],
            ],
            '#b8ced2',
            0.09,
        );
    }
    const rows = Math.max(2, Math.round(height / 2));
    for (let i = 1; i < rows; i++)
        rect(left, bottom + (height * i) / rows, width, 0.07, metal, 0.12);
}

// The three long edges run from Maksima Gorkog toward the centre.
// Continue the sand finish around the short return at the junction.
/** @type {RowDraw} */
export function sandWings(edge, top, count, length, rect, poly) {
    if (edge === 1) {
        glazing(0, length, 0, top, rect, poly);
        return;
    }
    const mid = top / 2;
    rect(0, 0, length, mid, '#c3934c', 0.02);
    for (let y = 0.67; y < mid; y += 0.39) rect(0, y, length, 0.036, '#9d733e', 0.03);
    for (const y of [mid + 0.2, top - 0.62]) rect(0, y, length, 0.11, stone, 0.2);
    rect(0, 0, length, 0.55, '#847261', 0.04);
    rect(0, mid - 0.12, length, 0.24, stone, 0.16);
    rect(0, top - 0.45, length, 0.28, stone, 0.19);
    const step = length / Math.max(1, count);
    for (let i = 0; i < count; i++) {
        const x = (i + 0.5) * step;
        const entrance = edge === 9 && i === 2;
        archedWindow(x, entrance ? 0.14 : 1.1, 1.71, 3.75, 0.98, rect, poly);
        framedWindow(x, mid + 0.86, 1.62, 3.14, rect);
        rect(x - 1.16, mid + 0.63, 2.32, 0.18, stone, 0.15);
        rect(x - 1.18, mid + 4.19, 2.36, 0.14, stone, 0.17);
        poly(
            [
                [x - 1.21, mid + 4.33],
                [x + 1.21, mid + 4.33],
                [x, mid + 4.96],
            ],
            stone,
            0.17,
        );
        poly(
            [
                [x - 0.81, mid + 4.4],
                [x + 0.81, mid + 4.4],
                [x, mid + 4.8],
            ],
            '#b68d53',
            0.19,
        );
        if (edge === 9) rect(x - step / 2, mid, 0.38, top - mid, stone, 0.24);
    }
    // Shallow projecting eaves on the solid wings only.
    const tile = '#804b39';
    rect(0, top - 0.17, length, 0.17, tile, 0.52);
    poly(
        [
            [0, top - 0.17, 0],
            [length, top - 0.17, 0],
            [length, top - 0.17, 0.52],
            [0, top - 0.17, 0.52],
        ],
        '#543a32',
    );
    if (edge > 2) {
        poly(
            [
                [0, top, 0.52],
                [length, top, 0.52],
                [length, top, 0],
                [0, top, 0],
            ],
            tile,
        );
        return;
    }
    const a = [0, top, 0.52],
        b = [length, top, 0.52];
    const c = [length, top, -4],
        d = [0, top, -4];
    const l = [2, top + 1.8, -2],
        r = [length - 2, top + 1.8, -2];
    poly([a, b, r, l], tile);
    poly([b, c, r], tile);
    poly([c, d, l, r], tile);
    poly([d, a, l], tile);
}

/** @type {RowDraw} */
export function glassStorey(edge, top, count, length, rect, poly) {
    const split = length * 0.76;
    rect(0, 0, split, 4.6, '#f3f2ea', 0.02);
    // Frames 119–120 show two banks of glass above narrow ground-floor openings.
    for (const y of [0.46, 2.85, 3.74, 4, 4.26]) rect(0, y, split, 0.045, '#b7b4aa', 0.05);
    const pitch = split / count;
    for (const i of [1, 2, 4, 5]) {
        const x = pitch * (i + 0.1);
        rect(x, 0.49, 1.02, 2.13, metal, 0.06);
        rect(x + 0.08, 0.57, 0.86, 1.97, '#42525b', 0.09);
    }
    const bank = (split - 0.64) / 2;
    glazing(0, bank, 4.6, top, rect, poly);
    glazing(bank + 0.64, bank, 4.6, top, rect, poly);
    rect(bank, 4.6, 0.64, top - 4.6, '#eee9de', 0.14);
    glazing(split, length - split, 0, top, rect, poly);
}

/** @type {RowDraw} */
export function sandBlock(edge, top, count, length, rect, poly) {
    const step = length / count;
    glazing(0, step, 0, top, rect, poly);
    for (let level = 0; level < 3; level++) {
        const y = (level * top) / 3;
        rect(step, y + top / 3 - 0.26, length - step, 0.18, stone, 0.14);
        for (let i = 1; i < count; i++) {
            const door = level === 0 && i === 2;
            framedWindow((i + 0.5) * step, y + (door ? 0.14 : 0.8), 1.68, door ? 3.13 : 2.47, rect);
        }
    }
}

// Frames 109–111. Build each scallop from strips so the relief fan never
// triangulates across a concave join. Close the coping on the garden side.
export const mint = '#bfd0ad';
const coral = '#bb6557';
const pine = '#244039';
const ivory = '#fff8ea';

/** @type {RowDraw} */
export function mintHouse(edge, top, count, length, rect, poly) {
    const middle = length / 2;
    const profile = [[0, top]];
    for (let i = 0; i < 7; i++) {
        const step = length / 7;
        const y = top + Math.min(i, 7 - i) * 0.72;
        const next = top + Math.min(i + 1, 6 - i) * 0.72;
        for (let j = 1; j <= 6; j++) {
            const t = j / 6;
            profile.push([(i + t) * step, y + (next - y) * t + 0.34 * Math.sin(Math.PI * t)]);
        }
    }
    for (let i = 1; i < profile.length; i++) {
        const [x, y] = profile[i - 1],
            [u, v] = profile[i];
        const strip = [
            [x, top - 0.1],
            [u, top - 0.1],
            [u, v],
            [x, y],
        ];
        poly(strip, mint, 0.02);
        poly(strip.reverse(), mint, -0.25);
        poly(
            [
                [x, y, 0.02],
                [u, v, 0.02],
                [u, v, -0.25],
                [x, y, -0.25],
            ],
            pine,
        );
        poly(
            [
                [x, y - 0.07],
                [u, v - 0.07],
                [u, v],
                [x, y],
            ],
            pine,
            0.04,
        );
    }
    for (const x of [middle - 0.6, middle + 0.6]) {
        poly(arch(x, top + 0.76, 0.54, top + 1.1, 0.27), coral, 0.06);
        poly(arch(x, top + 0.82, 0.32, top + 1.1, 0.16), pine, 0.08);
    }
    rect(0, 0, length, 0.58, coral, 0.04);
    rect(0, 1.02, length, 0.13, coral, 0.04);
    rect(0, top - 0.19, length, 0.12, ivory, 0.12);
    for (let i = 0; i < count; i++) {
        const x = ((i + 0.5) * length) / count;
        poly(arch(x, 1.43, 1.5, 3.59, 0.45), coral, 0.05);
        rect(x - 0.61, 1.51, 1.22, 2.01, ivory, 0.08);
        for (const dx of [-0.54, 0.04]) {
            rect(x + dx, 1.59, 0.5, 1.3, '#394548', 0.1);
            rect(x + dx, 2.99, 0.5, 0.45, '#283332', 0.1);
        }
        rect(x - 0.82, 1.36, 1.64, 0.11, coral, 0.18);
    }
}

// The gate spans the gap between two independent footprints.
/** @type {Draw} */
export function gardenGate(length, rect, poly) {
    rect(0, 0, length, 3.05, mint, 0);
    rect(0, 0, length, 0.58, coral, 0.03);
    rect(0, 1.02, length, 0.13, coral, 0.03);
    rect(0, 3.02, length, 0.08, pine, 0.04);
    const x = 1.38;
    poly(arch(x, 2.87, 2.26, 3, 0.72), mint, 0.06);
    poly(arch(x, 0, 2.05, 2.63, 0.7), coral, 0.08);
    poly(arch(x, 0, 1.65, 2.58, 0.49), ivory, 0.1);
    poly(arch(x, 0, 1.32, 2.49, 0.47), pine, 0.12);
    rect(x - 0.75, 0, 1.5, 0.18, '#877362', 0.2);
    rect(length - 5.1, 0, 5.1, 3.24, coral, 0.05);
    rect(length - 4.87, 0, 4.64, 3.03, mint, 0.07);
    rect(length - 4.22, 0, 3.4, 3, pine, 0.09);
    for (let i = 1; i < 16; i++) rect(length - 4.22 + (i * 3.4) / 16, 0, 0.03, 3, '#172d29', 0.11);
}

// Frames 114–115 and 119 show a plain and an ornamented single-storey house.
/** @type {RowDraw} */
export function yellowHouse(edge, top, count, length, rect, poly) {
    const ornate = count === 3;
    const door = length - 1.72;
    rect(0, 0, length, 0.8, '#998f81', 0.02);
    for (let y = 0.92; y < top - 0.4; y += 0.36) rect(0, y, length, 0.023, '#b69c72', 0.02);
    rect(0, top - 0.34, length, 0.22, stone, 0.14);
    rect(0, top - 0.12, length, 0.12, '#685440', 0.2);
    for (let i = 0; i < count; i++) {
        const x = ((i + 0.5) * (length - 3.4)) / count;
        rect(x - 0.45, 0.12, 0.9, 0.41, '#413933', 0.06);
        framedWindow(x, 1.22, 1.32, 2.08, rect);
        rect(x - 0.93, 1.05, 1.86, 0.14, stone, 0.17);
        rect(x - 0.94, 3.46, 1.88, 0.13, stone, 0.16);
        if (ornate) {
            poly(
                [
                    [x - 1.1, 3.59],
                    [x + 1.1, 3.59],
                    [x, 4.13],
                ],
                stone,
                0.16,
            );
            poly(
                [
                    [x - 0.74, 3.65],
                    [x + 0.74, 3.65],
                    [x, 4],
                ],
                '#b69c72',
                0.18,
            );
        }
    }
    rect(door - 1.33, 0, 2.66, 3.71, '#795933', 0.05);
    rect(door - 1.16, 3, 2.32, 0.55, '#463e33', 0.08);
    for (const dx of [-1.24, 0.04]) {
        rect(door + dx, 0, 1.2, 2.89, '#bf995b', 0.08);
        for (const y of [0.16, 1.08])
            rect(door + dx + 0.14, y, 0.92, y < 1 ? 0.71 : 1.64, '#aa8045', 0.11);
    }
}

// Frames 107 and 112–113. The former openings are plastered over.
/** @type {RowDraw} */
export function greyHouse(edge, top, count, length, rect) {
    const gate = length - 3.7;
    rect(0, 0, length, 0.68, '#858584', 0.04);
    for (let y = 0.7; y < top; y += 0.46) rect(0, y, length, 0.026, '#878684', 0.02);
    rect(0, top - 0.19, length, 0.19, '#535353', 0.2);
    for (let i = 0; i < count; i++) {
        const x = ((i + 0.5) * gate) / count;
        rect(x - 0.74, 0.68, 1.48, 2.87, '#878787', 0.045);
        rect(x - 0.69, 0.72, 1.38, 2.78, '#aeaca7', 0.055);
        rect(x - 0.82, 3.55, 1.64, 0.08, '#999993', 0.1);
    }
    rect(gate, 0, 2.84, 2.75, '#6e645a', 0.05);
    for (let i = 0; i < 12; i++) rect(gate + 0.04 + i * 0.23, 0.05, 0.21, 2.64, '#9d968b', 0.07);
    for (const y of [0.34, 2.22]) rect(gate, y, 2.83, 0.1, '#746e68', 0.09);
}

// Frames 116–117. The short tiled end and brick wall enclose the yard.
export const annex = { fraction: 0.39, depth: 4 };

/** @type {Draw} */
export function yardFront(w, rect, poly) {
    const width = w * annex.fraction;
    const left = w - width;
    rect(left, 0, width, 3.18, '#565f63', 0);
    rect(left + 0.34, 0.46, 1.67, 1.93, '#adb483', 0.06);
    rect(left + 1.14, 0.46, 0.06, 1.93, '#4b5357', 0.08);
    const a = [left, 3.18, 0],
        b = [w, 3.18, 0],
        c = [w, 3.18, -annex.depth],
        d = [left, 3.18, -annex.depth];
    const peak = [left + width / 2, 4.47, -annex.depth / 2];
    for (const [p, q] of [
        [b, c],
        [c, d],
        [d, a],
    ]) {
        poly([[p[0], 0, p[2]], [q[0], 0, q[2]], q, p], '#565f63');
    }
    for (const [p, q] of [
        [a, b],
        [b, c],
        [c, d],
        [d, a],
    ])
        poly([p, q, peak], '#984e36');
    rect(0, 0, left, 2.63, '#8c826e', 0);
    const mid = left * 0.53;
    rect(mid - 2.25, 0, 4.5, 3.86, '#89775d', 0.03);
    rect(mid - 2.4, 3.8, 4.8, 0.17, '#514b43', 0.13);
    rect(mid - 1.8, 0, 3.6, 3.59, '#4a3529', 0.06);
    for (let i = 0; i < 18; i++) rect(mid - 1.78 + i * 0.2, 0.09, 0.17, 3.4, '#755136', 0.09);
    for (const side of [-1, 1]) rect(mid + side * 1.97 - 0.22, 0, 0.44, 3.77, '#a08c73', 0.12);
}

// Frames 106–107. The wider opening includes a short masonry infill.
/** @type {Draw} */
export function entranceGate(w, rect) {
    const wide = w > 4;
    const span = wide ? 3.25 : w;
    const wood = wide ? '#683b30' : '#373431';
    rect(0, 0, w, 3.32, '#a88c71', 0);
    if (wide) {
        for (let y = 0.25; y < 3.3; y += 0.18) rect(span, y, w - span, 0.025, '#c4ad90', 0.02);
    }
    rect(0, 0, span, 3.19, '#241f1d', 0.03);
    for (let i = 0; i < 12; i++) {
        rect((i * span) / 12 + 0.012, 0.06, span / 12 - 0.024, 3.07, wood, 0.05);
    }
    for (const y of [0.31, 1.24, 2.84]) rect(0, y, span, 0.09, '#493630', 0.07);
    rect(span / 2 - 0.04, 0, 0.08, 3.18, '#2b2320', 0.09);
    rect(span / 2 + 0.09, 1.03, 0.06, 0.26, '#ae9264', 0.11);
    rect(0, 3.19, w, 0.16, '#78675a', 0.16);
}
