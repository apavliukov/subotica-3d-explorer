/** @import { ColorRepresentation } from 'three' */
/** @import { Polygon, Rectangle } from './facade-relief.js' */

/**
 * A rectangular slab with returns and an open railing on three sides.
 * @param {number} x Centre along the frontage.
 * @param {number} y Slab top.
 * @param {number} width
 * @param {number} depth
 * @param {ColorRepresentation} stone
 * @param {ColorRepresentation} rail
 * @param {Rectangle} rect
 * @param {Polygon} poly
 */
export function balcony(x, y, width, depth, stone, rail, rect, poly) {
    const left = x - width / 2,
        right = x + width / 2;
    const path = [
        [left, 0],
        [left, depth],
        [right, depth],
        [right, 0],
    ];
    poly(
        path.map(([u, d]) => [u, y, d]),
        stone,
    );
    poly(path.map(([u, d]) => [u, y - 0.18, d]).reverse(), '#716454');
    for (let i = 0; i < 3; i++) {
        const [a, d] = path[i],
            [b, e] = path[i + 1];
        function band(bottom, top, shade) {
            poly(
                [
                    [a, bottom, d],
                    [b, bottom, e],
                    [b, top, e],
                    [a, top, d],
                ],
                shade,
            );
        }
        band(y - 0.18, y, stone);
        band(y + 0.08, y + 0.13, rail);
        band(y + 0.84, y + 0.91, rail);
        if (i === 1) {
            const count = Math.ceil(width / 0.18);
            for (let j = 0; j <= count; j++)
                rect(left + (width * j) / count - 0.02, y, 0.04, 0.84, rail, depth);
        } else {
            const count = Math.ceil(depth / 0.18);
            for (let j = 1; j < count; j++) {
                const z = (depth * j) / count,
                    w = i === 0 ? 0.02 : -0.02;
                poly(
                    [
                        [a, y, z - w],
                        [a, y, z + w],
                        [a, y + 0.84, z + w],
                        [a, y + 0.84, z - w],
                    ],
                    rail,
                );
            }
        }
    }
}
