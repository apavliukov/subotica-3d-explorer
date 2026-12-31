// Lamps around City Hall and along the streets, beyond the triple lanterns of
// the squares. The owner's frames of December 2026 show the four
// types and which streets have them. Exact positions, spacing and dimensions
// are estimates. See docs/WALK.md.
import { CylinderGeometry } from 'three';
import { promenadeLamps } from './promenade.js';
import { taperedRod } from '../kit/detail-mesh.js';

/** @import { DetailPart } from '../kit/detail-mesh.js' */

const iron = '#353935';
const glass = '#ccc7ad';
export const streetLampRadius = 0.17;

/** @type {(top: number, bottom: number, height: number, x: number, y: number, z?: number, shade?: string) => DetailPart} */
const ring = (top, bottom, height, x, y, z = 0, shade = iron) => [
    new CylinderGeometry(top, bottom, height, 6).translate(x, y + height / 2, z),
    shade,
];

/** A round lantern that widens upward, on its foot at `y`. */
function lantern(x, y, z, size) {
    return [
        ring(size * 0.62, size * 0.3, size * 0.4, x, y, z),
        ring(size, size * 0.6, size * 2, x, y + size * 0.4, z, glass),
        ring(size * 0.45, size * 1.15, size * 0.75, x, y + size * 2.4, z),
        ring(0.012, size * 0.3, size * 0.7, x, y + size * 3.15, z),
    ];
}

function post(height, girth) {
    return [
        ring(girth * 0.75, streetLampRadius, 0.3, 0, 0),
        ring(girth * 0.62, girth * 0.72, 0.6, 0, 0.3),
        ring(girth * 0.85, girth * 0.85, 0.07, 0, 0.9),
        ring(girth * 0.3, girth * 0.5, height - 0.97, 0, 0.97),
        ring(girth * 0.6, girth * 0.4, 0.1, 0, height - 0.1),
    ];
}

/** One lantern on a post: Korzo and the side streets, frames 060, 067, 098 and 144. */
function singleParts() {
    return [...post(3.05, 0.16), ...lantern(0, 3.05, 0, 0.23)];
}

/** Four lanterns around a taller fifth, by the main entrance, frames 005 to 007. */
function grandParts() {
    const parts = [...post(4.1, 0.17), ...lantern(0, 4.1, 0, 0.25)];
    for (const [dx, dz] of [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
    ]) {
        const reach = 0.72;
        parts.push(
            [taperedRod([0, 3, 0], [dx * reach, 3.22, dz * reach], 0.045, 0.035, 5), iron],
            [taperedRod([0, 3.4, 0], [dx * 0.42, 3.13, dz * 0.42], 0.025, 0.02, 4), iron],
            ...lantern(dx * reach, 3.2, dz * reach, 0.24),
        );
    }
    return parts;
}

/** Two shades hanging from curved arms on a tall post, frames 012, 028, 029 and 031. */
function roadParts() {
    const parts = post(6.3, 0.17);
    for (const side of [-1, 1]) {
        const curve = [
            [0.03, 5.45],
            [0.3, 5.95],
            [0.68, 6.05],
            [0.95, 5.78],
        ];
        for (let i = 1; i < curve.length; i++) {
            const [[ax, ay], [bx, by]] = [curve[i - 1], curve[i]];
            parts.push([taperedRod([side * ax, ay, 0], [side * bx, by, 0], 0.028, 0.024, 4), iron]);
        }
        parts.push(
            ring(0.05, 0.25, 0.22, side * 0.95, 5.56),
            ring(0.23, 0.12, 0.17, side * 0.95, 5.39, 0, glass),
        );
    }
    return parts;
}

// D06. The post curves directly over the shade, without a central finial.
function facadeParts() {
    const parts = post(5.78, 0.17);
    const point = (angle) => [0.48 * (Math.cos(angle) - 1), 5.78 + 0.38 * Math.sin(angle), 0];
    const step = Math.PI / 8;
    for (let i = 0; i < 8; i++)
        parts.push([taperedRod(point(i * step), point((i + 1) * step), 0.026, 0.026, 5), iron]);
    parts.push(
        ring(0.06, 0.2, 0.1, -0.96, 5.68),
        ring(0.2, 0.25, 0.08, -0.96, 5.6),
        ring(0.14, 0.085, 0.16, -0.96, 5.44, 0, glass),
    );
    return parts;
}

// The arms of the tall lamps point across the street or the wall they follow.
const strossmayer = 0.634;
const park = -0.94;

/**
 * Ground points [x, z, angle], `height` of the light and its strength on the
 * ground. Every point is off the carriageway and clear of walls and trunks.
 */
export const streetLamps = [
    {
        name: 'Entrance lamps',
        parts: grandParts,
        height: 4.4,
        power: 1.25,
        // One on each side of the main entrance.
        places: [
            [-33.1, -28.9, 0.63],
            [-18.6, -39.5, 0.63],
        ],
    },
    {
        name: 'Road lamps',
        parts: roadParts,
        height: 5.6,
        power: 1,
        places: [
            // Strossmayerova, by City Hall and across the street.
            [-59.8, 16.4, strossmayer],
            [-46, 34.1, strossmayer],
            [-36.5, 46.3, strossmayer],
            [-13.6, 77.7, strossmayer],
            [0.6, 97, strossmayer],
            [14.8, 116.4, strossmayer],
            [29, 135.7, strossmayer],
            [-83, 36.3, strossmayer],
            [-68.8, 55.7, strossmayer],
            [-54.6, 75, strossmayer],
            [-40.4, 94.3, strossmayer],
            [-26.6, 113.7, strossmayer],
            [-12.4, 133, strossmayer],
            // The park front of City Hall and the bank opposite.
            [-8.5, 43.7, park],
            [9.3, 30.7, park],
            [27, 17.7, park],
            [44.8, 4.7, park],
            [-7.1, 68.2, park],
            [8.6, 56.4, park],
            [24, 47, park],
        ],
    },
    {
        // D06. Local -X points away from the main facade, towards the square.
        name: 'Facade lamps',
        parts: facadeParts,
        height: 5.6,
        power: 1,
        places: [
            [-38.5, -2, park],
            [7, -34.6, park],
        ],
    },
    {
        name: 'Street lamps',
        parts: singleParts,
        height: 3.6,
        power: 1,
        places: [
            // Liberty Square, by City Hall and the theatre.
            [39.9, -48.2],
            [47.6, -34.1],
            [58.1, -22.2],
            [103.6, -31.1],
            [114.6, -20.7],
            [28, -66],
            // Outer lamps flanking the gyros and pizza kiosks.
            [47, -84],
            [61, -84],
            // Korzo, both sides.
            [84.5, -69.1],
            [106.2, -72.8],
            [127.8, -76.6],
            [145.6, -79.6],
            [98.5, -62.5],
            [117, -66.6],
            [138, -70.6],
            // Republic Square and the edge of the western garden.
            ...promenadeLamps,
            [-72, -92],
            [-78, -55],
            [-76.5, -9],
            [-121.5, -70],
            // Streets to the north.
            [-102.8, -119.7],
            [-112.8, -137.3],
            [-120, -122],
            [-109.5, -104],
            [-130.5, -139],
            [-47, -117],
            [-33, -131.5],
            [-62, -121],
            [56, -95],
            [55, -118],
            [53.5, -140],
            // Streets to the south and east.
            [45.6, 92],
            [59.2, 111.8],
            [72.8, 131.6],
            [51.8, 88.4],
            [78.6, 127.4],
            [60.6, 65.6],
            [83.3, 48.3],
            [36.5, 52.6],
            [47.4, 75],
            [122.8, 42.8],
            [139, 50],
            [147, 80],
            [-108, 50],
            [-118.9, 71.5],
            [-127.7, 95.7],
            [-127.1, 123.5],
        ],
    },
];
