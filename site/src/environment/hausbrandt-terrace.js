import { CylinderGeometry } from 'three';
import { detailGeometry, taperedRod } from '../kit/detail-mesh.js';

/** @import { DetailPart } from '../kit/detail-mesh.js' */

const iron = '#30292a',
    walnut = '#8d4d32',
    brass = '#c79454';
const chairOffset = 0.61;
const chairRadius = 0.34;
const tableRadius = 0.38;

// Distances along the square wing and out from its wall, in metres.
/** @type {[along: number, depth: number, parasol?: boolean][]} */
const layout = [
    [0, 0.93],
    [3.46, 0.93],
    [6.93, 0.93],
    [10.4, 0.93],
    [13.86, 0.93],
    [2.25, 3.18, true],
    [9.2, 3.18, true],
];

/**
 * @param {readonly number[]} start Street edge start [x, z].
 * @param {readonly number[]} end
 */
export function terracePlacements([x, z], [endX, endZ]) {
    const angle = Math.atan2(z - endZ, endX - x);
    const cos = Math.cos(angle),
        sin = Math.sin(angle);
    return layout.map(([u, d, parasol = false]) => ({
        x: x + u * cos + d * sin,
        z: z - u * sin + d * cos,
        angle,
        parasol,
    }));
}

export function terraceObstacles(placements, radius) {
    return placements.flatMap(({ x, z, angle }) => [
        [x, z, (tableRadius + radius) ** 2],
        ...[-chairOffset, chairOffset].map((u) => [
            x + u * Math.cos(angle),
            z - u * Math.sin(angle),
            (chairRadius + radius) ** 2,
        ]),
    ]);
}

export function terraceSet(parasol) {
    /** @type {DetailPart[]} */
    const parts = [];
    function round(x, y, top, base, height, color, sides = 12) {
        parts.push([new CylinderGeometry(top, base, height, sides).translate(x, y, 0), color]);
    }
    round(0, 0.035, 0.18, 0.27, 0.07, iron);
    round(0, 0.39, 0.035, 0.057, 0.66, iron, 8);
    round(0, 0.724, tableRadius, tableRadius, 0.045, brass, 20);
    round(0, 0.757, tableRadius, tableRadius, 0.022, walnut, 20);

    for (const side of [-1, 1]) {
        const x = side * chairOffset;
        round(x, 0.45, 0.225, 0.21, 0.055, walnut);
        for (const dx of [-1, 1]) {
            for (const dz of [-1, 1]) {
                parts.push([
                    taperedRod(
                        [x + dx * 0.17, 0, dz * 0.17],
                        [x + dx * 0.135, 0.44, dz * 0.135],
                        0.015,
                        0.021,
                        5,
                    ),
                    iron,
                ]);
            }
        }
        // Bentwood back with a curved top rail.
        const point = (angle, y) => [
            x + side * (0.22 * Math.cos(angle) + (y - 0.45) * 0.09),
            y,
            0.22 * Math.sin(angle),
        ];
        for (let i = -3; i <= 3; i++) {
            const a = i * 0.34;
            const top = 0.86 + 0.1 * Math.cos(a);
            parts.push([taperedRod(point(a, 0.45), point(a, top), 0.015, 0.015, 5), iron]);
            if (i < 3)
                parts.push([
                    taperedRod(
                        point(a, top),
                        point(a + 0.34, 0.86 + 0.1 * Math.cos(a + 0.34)),
                        0.027,
                        0.027,
                        6,
                    ),
                    walnut,
                ]);
        }
    }

    if (parasol) {
        round(0, 1.88, 0.026, 0.035, 2.24, walnut, 8);
        round(0, 2.64, 0.09, 1.34, 0.56, '#fff0ca', 8);
        round(0, 2.29, 1.34, 1.34, 0.14, '#f0d49c', 8);
        round(0, 2.23, 1.35, 1.35, 0.035, '#983e31', 8);
        for (let i = 0; i < 8; i++) {
            const angle = (i * Math.PI) / 4;
            parts.push([
                taperedRod(
                    [0, 2.16, 0],
                    [1.32 * Math.sin(angle), 2.22, 1.32 * Math.cos(angle)],
                    0.014,
                    0.01,
                    4,
                ),
                walnut,
            ]);
        }
    }
    return detailGeometry(parts);
}
