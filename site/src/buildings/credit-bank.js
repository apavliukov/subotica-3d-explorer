import { balcony } from '../kit/balcony.js';
import { archedWindow, framedWindow, reliefGeometry } from '../kit/facade-relief.js';
import { pinnedRing, runsAlong } from '../kit/pinned-footprint.js';

/** @import { Draw, Frontage } from '../kit/facade-relief.js' */
/** @import { SceneBuilding } from '../types' */

// Frames 049 and 079–080. The entrance faces the monument between the two wings.
const street = [
    [14.56, -85.18],
    [22.77, -82.5],
    [26.59, -81.59],
    [30.45, -82.8],
    [34.04, -85.7],
    [37.02, -88.2],
    [40.66, -93.65],
    [41.58, -96.18],
    [42.85, -101.25],
    [42.03, -105.5],
    [39.44, -108.93],
    [35.1, -114.09],
];
const ochre = '#ffd05a',
    trim = '#ffedc1',
    tile = '#654b40',
    iron = '#493a35';
const eaves = 15;

/** @type {Draw} */
function roof(length, rect, poly) {
    // Work in scene coordinates. The raised drum spans both near-collinear edges.
    const base = [street[3], street[4], street[5], [32.54, -93.65], [26, -88.25]];
    /** @type {(point: readonly number[], y: number) => number[]} */
    const at = ([x, z], y) => [x, y, z];
    for (let i = 0; i < base.length; i++) {
        const a = base[i],
            b = base[(i + 1) % base.length];
        poly([at(a, eaves), at(b, eaves), at(b, 17), at(a, 17)], ochre);
        poly([at(a, 17), at(b, 17), [31.5, 22, -88.25]], tile);
    }
    const tip = [
        [31.24, -88.51],
        [31.24, -87.99],
        [31.76, -87.99],
        [31.76, -88.51],
    ];
    for (let i = 0; i < 4; i++) {
        poly([at(tip[i], 21.45), at(tip[(i + 1) % 4], 21.45), [31.5, 23.9, -88.25]], iron);
    }
    for (const [start, end, ridge] of /** @type {[number, number, number[]][]} */ ([
        [0, 3, [24, 18.5, -87]],
        [5, 11, [36, 18.5, -100]],
    ])) {
        for (let i = start; i < end; i++) {
            poly([at(street[i], eaves), at(street[i + 1], eaves), ridge], tile);
        }
        const rear = start === 0 ? [17.6, -90.65] : [32.19, -116.69];
        const inner = start === 0 ? base[4] : base[3];
        const back =
            start === 0
                ? [street[end], inner, rear, street[start]]
                : [street[end], rear, inner, street[start]];
        for (let i = 0; i < back.length - 1; i++) {
            poly([at(back[i], eaves), at(back[i + 1], eaves), ridge], tile);
        }
    }
}

/**
 * @param {number} i Index of the street edge.
 * @returns {Draw}
 */
function face(i) {
    return (length, rect, poly) => {
        const portal = i === 3 || i === 4;
        const bays = Math.max(1, Math.round(length / 3.5));
        const span = length / bays;
        for (const y of [4.1, 7.15, 14.6]) {
            rect(0, y, length, 0.26, trim, 0.16);
            rect(0, y + 0.26, length, 0.11, iron, 0.22);
        }
        if (i === 1 || i === 6) {
            poly(
                [
                    [0, 14.6],
                    [length, 14.6],
                    [length - 0.3, 16.42],
                    [0.3, 16.42],
                ],
                ochre,
                0.26,
            );
            rect(0.27, 16.28, length - 0.54, 0.17, trim, 0.3);
            for (const f of [0.25, 0.5, 0.75]) {
                poly(
                    Array.from({ length: 12 }, (_, k) => {
                        const a = (k * Math.PI) / 6;
                        return [length * f + 0.28 * Math.cos(a), 15.58 + 0.21 * Math.sin(a)];
                    }),
                    iron,
                    0.33,
                );
            }
        }
        if (portal) {
            rect(0, 14.6, length, 2.4, ochre, 0.24);
            rect(0, 16.58, length, 0.36, trim, 0.35);
            const x = i === 3 ? length : 0;
            const side = i === 3 ? -1 : 1;
            for (const u of [0.12, length - 0.37]) rect(u, 14.57, 0.25, 2.56, trim, 0.39);
            rect(0, 15.03, length, 0.14, trim, 0.31);
            rect(0, 4.19, length, 0.34, trim, 0.4);
            rect(i === 3 ? length - 1.9 : 1.55, 0, 0.35, 4.67, trim, 0.37);
            const points = [
                [x, 16.58],
                [x + side * length, 16.58],
                [x, 17.9],
            ];
            poly(i === 3 ? points.reverse() : points, trim, 0.37);
            rect(i === 3 ? length - 1.54 : 0, 0, 1.54, 4.55, trim, 0.28);
            rect(i === 3 ? length - 1.28 : 0, 0, 1.28, 3.91, iron, 0.31);
            rect(i === 3 ? length - 1.15 : 0.09, 0.31, 1.06, 3.4, '#56616c', 0.34);
        }
        for (let j = 0; j < bays; j++) {
            const x = span * (j + 0.5);
            if (!portal) {
                rect(x - span * 0.4, 0.15, span * 0.8, 3.46, '#343538', 0.04);
                rect(x - 0.05, 0.15, 0.1, 3.46, trim, 0.09);
                rect(x - span * 0.4, 2.82, span * 0.8, 0.1, trim, 0.09);
            }
            if (portal) archedWindow(x, 4.68, 1.54, 5.97, 0.63, rect, poly);
            else framedWindow(x, 4.68, span * 0.81, 1.95, rect);
            for (const y of [8.08, 11.55]) {
                const rail = i === 1 || i === 5 || portal;
                framedWindow(x, y, span * 0.56, 2.34, rect);
                rect(x - span * 0.34, y + 2.47, span * 0.68, 0.15, trim, 0.14);
                if (rail) balcony(x, y - 0.09, span * 0.69, 0.61, trim, iron, rect, poly);
            }
        }
    };
}

/** @param {SceneBuilding} building */
export function creditBank(building) {
    const ring = pinnedRing(building, {
        id: 77765203,
        version: 3,
        levels: 4,
        height: { value: 13.2 },
    });
    if (!ring || !runsAlong(ring, street)) return null;
    const geometry = reliefGeometry([
        [[0, 0], [1, 0], roof],
        ...street.slice(1).map((end, i) => /** @type {Frontage} */ ([street[i], end, face(i)])),
    ]);
    return { geometry, palette: [tile, ochre], wallHeight: eaves };
}
