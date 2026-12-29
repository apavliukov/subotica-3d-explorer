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

/**
 * @param {number} center
 * @param {Rectangle} rectangle
 * @param {Polygon} polygon
 */
export function entrance(center, rectangle, polygon) {
    for (const sign of [-1, 1]) {
        const x = center + sign * 0.32;
        rectangle(x - 0.32, 0.08, 0.64, 2.06, '#795436', 0.13);
        rectangle(x - 0.25, 0.69, 0.5, 1.38, '#374043', 0.14);
        rectangle(x - 0.24, 0.22, 0.48, 0.32, '#543822', 0.14);
        rectangle(x - 0.2, 0.26, 0.4, 0.24, '#936944', 0.15);
        rectangle(center + sign * 0.09, 0.96, 0.033, 0.26, bronze, 0.16);
    }
    // White bracket under the eagle. The sculptures come from library-sculptures.js.
    for (const [half, bottom, top, depth] of [
        [0.2, 3.38, 3.6, 0.45],
        [0.185, 3.3, 3.38, 0.36],
    ]) {
        const [l, r] = [center - half, center + half];
        for (const face of [
            [
                [l, bottom, depth],
                [r, bottom, depth],
                [r, top, depth],
                [l, top, depth],
            ],
            [
                [l, top, depth],
                [r, top, depth],
                [r, top, 0],
                [l, top, 0],
            ],
            [
                [l, bottom, 0],
                [r, bottom, 0],
                [r, bottom, depth],
                [l, bottom, depth],
            ],
            [
                [l, bottom, 0],
                [l, bottom, depth],
                [l, top, depth],
                [l, top, 0],
            ],
            [
                [r, bottom, depth],
                [r, bottom, 0],
                [r, top, 0],
                [r, top, depth],
            ],
        ]) {
            polygon(face, '#efece4');
        }
    }
    rectangle(center - 1.71, 1.36, 0.6, 0.46, '#44362b', 0.14);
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
