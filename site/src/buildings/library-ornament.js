/** @import { Draw, Polygon, Rectangle } from '../kit/facade-relief.js' */
const marble = '#e3dfd5';
const recess = '#a59c8c';
const bronze = '#a77835';

// Each horizontal section gives centre, elevation, projection and two radii.
// Join consecutive sections with outward-facing facets in facade space.
function carving(polygon, sections, shade = marble) {
    let previous;
    for (const [x, y, depth, width, radius] of sections) {
        const ring = Array.from({ length: 8 }, (_, i) => {
            const angle = (i * Math.PI) / 4;
            return [x + width * Math.cos(angle), y, depth + radius * Math.sin(angle)];
        });
        if (previous) {
            for (let i = 0; i < 8; i++) {
                const j = (i + 1) % 8;
                polygon([previous[i], ring[i], ring[j], previous[j]], shade);
            }
        } else polygon(ring, shade);
        previous = ring;
    }
    polygon(previous.reverse(), shade);
}

// Frame 053. The outer hand rests on a block, the inner arm bends to the hip.
function atlas(x, sign, polygon) {
    function sculpt(rows, shade) {
        carving(
            polygon,
            rows.map(([u, ...rest]) => [x + sign * u, ...rest]),
            shade,
        );
    }
    sculpt([
        [0, 1.98, 0.24, 0.31, 0.18],
        [0, 2.62, 0.31, 0.57, 0.3],
        [0, 3.02, 0.33, 0.46, 0.31],
        [0, 3.32, 0.31, 0.3, 0.24],
        [0, 3.85, 0.4, 0.43, 0.32],
        [0, 4.17, 0.46, 0.5, 0.36],
        [0, 4.7, 0.36, 0.28, 0.24],
    ]);
    for (const side of [-1, 1]) {
        sculpt([
            [side * 0.1, 2.04, 0.43, 0.06, 0.05],
            [side * 0.35, 2.61, 0.52, 0.16, 0.13],
            [side * 0.35, 3.03, 0.49, 0.12, 0.12],
            [side * 0.2, 3.22, 0.47, 0.08, 0.09],
        ]);
        sculpt([
            [side * 0.14, 3.83, 0.6, 0.12, 0.07],
            [side * 0.2, 4.04, 0.65, 0.23, 0.15],
            [side * 0.23, 4.27, 0.52, 0.17, 0.13],
        ]);
    }
    sculpt([
        [0.68, 3.03, 0.72, 0.16, 0.14],
        [0.69, 3.2, 0.74, 0.17, 0.14],
        [0.68, 3.55, 0.58, 0.13, 0.15],
        [0.56, 3.92, 0.51, 0.18, 0.2],
        [0.4, 4.22, 0.48, 0.18, 0.18],
        [0.28, 4.39, 0.42, 0.1, 0.12],
    ]);
    sculpt(
        [
            [0.67, 2.77, 0.33, 0.09, 0.31],
            [0.68, 3.04, 0.46, 0.23, 0.44],
        ],
        recess,
    );
    sculpt([
        [-0.25, 3.04, 0.67, 0.11, 0.09],
        [-0.36, 3.24, 0.68, 0.14, 0.13],
        [-0.78, 3.51, 0.49, 0.13, 0.14],
        [-0.76, 3.66, 0.48, 0.14, 0.15],
        [-0.48, 4.06, 0.5, 0.2, 0.19],
        [-0.3, 4.32, 0.43, 0.12, 0.15],
    ]);
    // Bowed head, hair, brow, nose and tapered beard.
    sculpt([
        [0.12, 4.05, 0.84, 0.15, 0.13],
        [0.14, 4.37, 0.86, 0.23, 0.21],
        [0.12, 4.59, 0.77, 0.19, 0.19],
    ]);
    sculpt(
        [
            [0.11, 4.4, 0.83, 0.26, 0.26],
            [0.11, 4.55, 0.8, 0.3, 0.3],
            [0.08, 4.7, 0.74, 0.19, 0.23],
        ],
        '#ccc6b9',
    );
    sculpt([
        [0.19, 4.19, 1.07, 0.068, 0.09],
        [0.16, 4.4, 1.03, 0.04, 0.04],
    ]);
    sculpt(
        [
            [0.04, 3.73, 0.91, 0.04, 0.04],
            [0.11, 3.97, 0.98, 0.16, 0.13],
            [0.15, 4.16, 0.96, 0.23, 0.15],
        ],
        '#cbc6bc',
    );
    for (const side of [-1, 1]) {
        const eye = 0.17 + side * 0.1;
        sculpt(
            [
                [eye, 4.29, 1.04, 0.046, 0.015],
                [eye, 4.33, 1.04, 0.06, 0.02],
            ],
            '#756d60',
        );
    }
}

/**
 * @param {number} center
 * @param {Rectangle} rectangle
 * @param {Polygon} polygon
 */
export function entrance(center, rectangle, polygon) {
    for (const sign of [-1, 1]) {
        atlas(center + sign * 1.41, sign, polygon);
        const x = center + sign * 0.32;
        rectangle(x - 0.32, 0.08, 0.64, 2.06, '#795436', 0.13);
        rectangle(x - 0.25, 0.69, 0.5, 1.38, '#374043', 0.14);
        rectangle(x - 0.24, 0.22, 0.48, 0.32, '#543822', 0.14);
        rectangle(x - 0.2, 0.26, 0.4, 0.24, '#936944', 0.15);
        rectangle(center + sign * 0.09, 0.96, 0.033, 0.26, bronze, 0.16);
        for (let i = 0; i < 4; i++) {
            const y = 3.98 + i * 0.11;
            const wing = [
                [center, y],
                [center + sign * 0.63, y + 0.3],
                [center + sign * 0.51, y + 0.49],
                [center, y + 0.18],
            ];
            polygon(sign > 0 ? wing : wing.reverse(), bronze, 0.23 + i * 0.01);
        }
    }
    carving(
        polygon,
        [
            [center, 3.62, 0.29, 0.08, 0.06],
            [center, 4.2, 0.32, 0.26, 0.18],
            [center, 4.53, 0.33, 0.1, 0.09],
        ],
        bronze,
    );
    rectangle(center - 1.71, 1.44, 0.6, 0.48, '#44362b', 0.14);
}

// Frames 047 and 052. Follow the front roof plane as it recedes.
/**
 * @param {number} center
 * @param {Rectangle} rectangle
 * @param {Polygon} polygon
 */
export function roofOrnaments(center, rectangle, polygon) {
    for (const sign of [-1, 1]) {
        const x = center + sign * 4.05;
        function rim(r, offset, slope) {
            return Array.from({ length: 16 }, (_, i) => {
                const angle = (i * Math.PI) / 8;
                const y = 14.28 + r * Math.sin(angle);
                return [x + r * Math.cos(angle), y, offset - (y - 13) * slope];
            });
        }
        const back = rim(0.69, 0, 1.5);
        const front = rim(0.69, -0.62, 0.24);
        for (let i = 0; i < front.length; i++) {
            const j = (i + 1) % front.length;
            polygon([back[i], back[j], front[j], front[i]], '#635e56');
        }
        polygon(front, recess);
        polygon(rim(0.56, -0.58, 0.24), marble);
        polygon(rim(0.43, -0.54, 0.24), '#292732');
        for (const distance of [3.44, 7.26]) {
            const u = center + sign * distance;
            carving(
                polygon,
                [
                    [u, 13, -0.15, 0.29, 0.23],
                    [u, 13.22, -0.15, 0.14, 0.14],
                    [u, 13.47, -0.15, 0.3, 0.25],
                    [u, 13.64, -0.15, 0.12, 0.12],
                    [u, 13.79, -0.15, 0.06, 0.06],
                ],
                recess,
            );
        }
        const bay = center + sign * 5.67;
        for (let i = -3; i <= 3; i++) {
            rectangle(bay + i * 0.28 - 0.05, 5.04, 0.1, 0.64, marble, 0.11);
            rectangle(bay + i * 0.48 - 0.08, 12.12, 0.16, 0.45, marble, 0.09);
        }
        const u = center + sign * 0.96;
        carving(polygon, [
            [u, 10.05, 0.22, 0.24, 0.1],
            [u, 10.68, 0.27, 0.13, 0.1],
            [u, 11, 0.28, 0.22, 0.14],
            [u, 11.32, 0.27, 0.1, 0.1],
        ]);
        const wing = [
            [u, 10.69],
            [u + sign * 0.87, 10.72],
            [u, 11.09],
        ];
        polygon(sign > 0 ? wing : wing.reverse(), marble, 0.23);
    }
    polygon(
        [
            [center, 10.33],
            [center + 0.42, 10.69],
            [center + 0.47, 11.45],
            [center - 0.47, 11.45],
            [center - 0.42, 10.69],
        ],
        bronze,
        0.16,
    );
    carving(polygon, [
        [center, 14.94, 0.22, 0.35, 0.13],
        [center, 15.39, 0.27, 0.18, 0.14],
        [center, 15.73, 0.24, 0.12, 0.1],
        [center, 15.91, 0.24, 0.07, 0.07],
    ]);
}
