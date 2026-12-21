import { balcony as schoolBalcony } from '../kit/balcony.js';
import { archedWindow, framedWindow, reliefGeometry } from '../kit/facade-relief.js';
import { pinnedRing, runsAlong } from '../kit/pinned-footprint.js';

/** @import { Frontage } from '../kit/facade-relief.js' */
/** @import { SceneBuilding } from '../types' */

const stone = '#faf0da';
const shade = '#a49480';
const tile = '#765047';
const glass = '#414953';

// Frames 023–024, 028–029 and 035. The two short faces have paired end gables.
function schoolFace(start, end, innerStart, innerEnd, long, entrance) {
    return (length, rect, poly) => {
        const count = long ? 15 : 9;
        const bay = length / count;
        rect(0, 0, length, 0.55, shade, 0.04);
        for (const y of [5, 10.5]) {
            rect(0, y, length, 0.35, stone, 0.19);
            rect(0, y + 0.35, length, 0.15, shade, 0.24);
            for (let u = 0.15; u < length - 0.2; u += 0.51)
                rect(u, y - 0.25, 0.21, 0.28, stone, 0.15);
        }
        for (let i = 0; i < count; i++) {
            const x = (i + 0.5) * bay;
            const gable = long ? i === 7 : i === 1 || i === 7;
            if (gable) {
                const w = bay * 1.4;
                poly(
                    [
                        [x - w, 10],
                        [x + w, 10],
                        [x + w, 11],
                        [x + 1.6, 14],
                        [x, 14.5],
                        [x - 1.6, 14],
                        [x - w, 11],
                    ],
                    '#ded2bb',
                    0.29,
                );
                rect(x - 0.55, 10.45, 1.1, 2.91, stone, 0.32);
                rect(x - 0.41, 10.59, 0.82, 2.63, '#657080', 0.35);
                for (let j = 1; j <= 3; j++)
                    rect(x - 0.41, 10.59 + j * 0.65, 0.82, 0.07, stone, 0.37);
                for (const side of [-1, 1]) rect(x + side * (w - 0.3), 5.5, 0.25, 5.5, stone, 0.31);
            }
            const width = gable ? 1.55 : 2.16;
            rect(x - width / 2 - 0.17, 0.1, width + 0.34, 3.87, stone, 0.06);
            poly(
                [
                    [x - 1.3, 3.96],
                    [x + 1.3, 3.96],
                    [x, 4.32],
                ],
                stone,
                0.06,
            );
            rect(x - width / 2, 0.12, width, 3.62, '#393637', 0.09);
            rect(x - width / 2, 2.72, width, 0.1, shade, 0.12);
            rect(x - 0.04, 0.12, 0.08, 2.6, shade, 0.12);
            // Frame 024 shows the balcony only on the short street elevation.
            if (entrance && i === 4) {
                rect(x - 1.41, 0, 2.82, 4.96, stone, 0.16);
                rect(x - 1.15, 0, 2.3, 4.3, '#47312a', 0.19);
                for (const offset of [-1, 0.08]) {
                    rect(x + offset, 0.69, 0.92, 2.42, glass, 0.21);
                    rect(x + offset, 3.26, 0.92, 0.8, glass, 0.21);
                }
                for (const u of [-2.52, 2.2]) rect(x + u, 0, 0.32, 5.16, stone, 0.22);
                schoolBalcony(x, 5.35, 6.12, 1.04, stone, '#51463d', rect, poly);
                framedWindow(x, 5.38, 1.64, 3.83, rect);
                continue;
            }
            framedWindow(x, 6.32, 1.21, 2.89, rect);
            rect(x - 0.86, 6.12, 1.72, 0.14, stone, 0.14);
            for (let j = -2; j <= 2; j++) rect(x + j * 0.25, 5.65, 0.11, 0.46, stone, 0.09);
        }
        // Inner eaves follow the courtyard ring. Each ridge corner bisects a hip.
        const a = [0, 11, 0],
            b = [length, 11, 0];
        function local([x, z]) {
            const dx = (end[0] - start[0]) / length,
                dz = (end[1] - start[1]) / length;
            const u = x - start[0],
                v = z - start[1];
            return [u * dx + v * dz, 11, v * dx - u * dz];
        }
        const c = local(innerEnd),
            d = local(innerStart);
        /**
         * @param {readonly number[]} point0
         * @param {readonly number[]} point1
         */
        const peak = ([x], [u, , depth]) => [(x + u) / 2, 14.2, depth / 2];
        const left = peak(a, d),
            right = peak(b, c);
        poly([a, b, right, left], tile);
        poly([left, right, c, d], tile);
    };
}

/** @param {SceneBuilding} building */
export function gardenFrontage(building) {
    const {
        osm_id: id,
        osm_type: type,
        osm_version: version,
        geometry,
        height_m: height,
    } = building;
    if (geometry.type !== 'Polygon' || height?.origin !== 'estimated') return null;
    const [ring, court] = geometry.coordinates;
    if (
        type === 'relation' &&
        id === 1180037 &&
        version === 10 &&
        height.value === 6.6 &&
        geometry.coordinates.length === 2 &&
        court.length === 5 &&
        ring.length === 5 &&
        runsAlong(ring, [
            [-10.12, 75.16],
            [6.75, 97.82],
            [44.9, 69.59],
            [28.02, 46.93],
        ]) &&
        runsAlong(court, [
            [10.03, 71.55],
            [21.36, 63.04],
            [24.93, 67.77],
            [13.6, 76.27],
        ])
    ) {
        return {
            wallHeight: 11,
            palette: [tile, '#d8c9ad'],
            geometry: reliefGeometry(
                ring
                    .slice(1)
                    .map((end, i) => [
                        ring[i],
                        end,
                        schoolFace(ring[i], end, court[(4 - i) % 4], court[3 - i], i % 2, i === 0),
                    ]),
            ),
        };
    }
    if (type !== 'way' || geometry.coordinates.length !== 1) return null;
    if (
        id === 79401086 &&
        version === 3 &&
        height.value === 9 &&
        ring.length === 6 &&
        runsAlong(ring, [
            [89.1, 45.19],
            [91.25, 53.39],
            [121.77, 42.86],
            [117.99, 31.67],
            [96.31, 39.51],
        ])
    ) {
        return {
            wallHeight: 10.5,
            palette: [tile, '#eeeae2'],
            geometry: reliefGeometry([
                [ring[3], ring[4], villa],
                [ring[4], ring[0], corner],
                [[0, 0], [1, 0], villaRoof(ring)],
            ]),
        };
    }
    if (
        id === 77810159 &&
        version === 8 &&
        height.value === 13.2 &&
        ring.length === 11 &&
        runsAlong(ring, [
            [45.93, 78.17],
            [58.62, 96.32],
            [68.67, 88.47],
        ]) &&
        runsAlong(ring.slice(9), [[89.1, 45.19]])
    ) {
        return {
            palette: ['#655f55', '#aba693'],
            geometry: reliefGeometry([
                [ring[9], ring[0], office],
                [ring[0], ring[1], (length, rect) => officeGrid(0, length, 5, rect)],
                [ring[1], ring[2], (length, rect) => officeGrid(0, length, 3, rect)],
            ]),
        };
    }
    return null;
}

// The white villa turns at the short chamfer. Keep the hip on the library side.
function villa(length, rect, poly) {
    rect(0, 0, length, 0.68, shade, 0.06);
    for (let y = 0.8; y < 5; y += 0.34) rect(0, y, length, 0.036, '#c1bcb3', 0.04);
    for (const y of [4.95, 9.7, 10.24]) {
        rect(0, y, length, 0.21, shade, 0.12);
        rect(0, y + 0.17, length, 0.26, stone, 0.23);
    }
    const split = length * 0.58;
    const center = split / 2;
    poly(
        [
            [center - 2, 10.5],
            [center + 2, 10.5],
            [center + 2, 11.1],
            [center, 11.79],
            [center - 2, 11.1],
        ],
        stone,
        0.16,
    );
    rect(split, 5.36, length - split, 4.32, '#777777', 0.055);
    for (let i = 0; i < 5; i++) {
        const x = i < 3 ? ((i + 0.5) * split) / 3 : split + ((i - 2.5) * (length - split)) / 2;
        archedWindow(x, 0.95, 1.94, 3.82, 0.55, rect, poly);
        framedWindow(x, 5.94, 1.68, 2.84, rect);
        rect(x - 1.1, 8.94, 2.2, 0.18, stone, 0.17);
    }
    for (const x of [0.3, split - 0.75, length - 0.66]) rect(x, 5.36, 0.48, 4.37, stone, 0.19);
    balcony(center - 2.45, 4.9, rect, poly);
    balcony(split, length - split, rect, poly);
}

function balcony(x, width, rect, poly) {
    poly(
        [
            [x, 5, 0],
            [x + width, 5, 0],
            [x + width, 5, 1],
            [x, 5, 1],
        ],
        shade,
    );
    rect(x, 5, width, 0.24, stone, 1);
    rect(x, 6.12, width, 0.08, glass, 1);
    for (let u = 0; u < width; u += 0.22) rect(x + u, 5.24, 0.045, 0.88, glass, 1);
}

// One continuous ridge, with the projecting corner tied into its west hip.
// Work in world coordinates so all slopes share the same eaves and ridge.
function villaRoof(ring) {
    return (_, rect, poly) => {
        const [west, back, east, front, turn] = ring.map(([x, z]) => [x, 10.5, z]);
        const right = [114.2, 13.65, 39];
        const left = [96.5, 13.65, 45.4];
        poly([front, turn, left, right], tile);
        poly([east, front, right], '#68443d');
        poly([back, east, right, left], tile);
        poly([west, back, left], tile);
        const dx = west[0] - turn[0],
            dz = west[2] - turn[2];
        const length = Math.hypot(dx, dz);
        const point = (u, depth, y) => [
            turn[0] + (dx * u - dz * depth) / length,
            y,
            turn[2] + (dz * u + dx * depth) / length,
        ];
        const peak = point(length / 2, -2, 12.8);
        const edge = cornerProfile(length).map(([u, d]) => point(u, d, 10.5));
        for (let i = 1; i < edge.length; i++) poly([edge[i - 1], edge[i], peak], tile);
        poly([turn, peak, left], tile);
        poly([peak, west, left], tile);
    };
}

function cornerProfile(length) {
    return [
        [0, 0],
        [1.55, 0.89],
        [length - 1.55, 0.89],
        [length, 0],
    ];
}

function corner(length, rect, poly) {
    const x = length / 2;
    archedWindow(x, 0.15, 2, 3.75, 0.86, rect, poly);
    for (const u of [x - 2.9, x + 2.9]) archedWindow(u, 1, 1.1, 3.45, 0.58, rect, poly);
    const profile = cornerProfile(length);
    for (let i = 1; i < profile.length; i++) {
        const [a, da] = profile[i - 1],
            [b, db] = profile[i];
        for (const [y, top, color] of [
            [4.8, 5.2, shade],
            [5.2, 10.2, '#ddd8cd'],
            [10.2, 10.5, stone],
        ]) {
            poly(
                [
                    [a, y, da],
                    [b, y, db],
                    [b, top, db],
                    [a, top, da],
                ],
                color,
            );
        }
    }
    for (const u of [x - 1, x + 1]) {
        rect(u - 0.62, 5.85, 1.24, 3.4, stone, 0.92);
        rect(u - 0.48, 6, 0.96, 3.1, glass, 0.96);
    }
}

// Frame 036 shows four continuous rows with a lower wing at the villa.
function office(length, rect, poly) {
    const wing = 10;
    rect(0, 0, wing, 10.5, '#bdbab3', 0.025);
    for (const x of [2, 5, 8]) {
        framedWindow(x, 1.24, 1.62, 2.68, rect);
        framedWindow(x, 5.7, 1.68, 3.14, rect);
    }
    balcony(0, wing, rect, poly);
    officeGrid(wing, length, 10, rect);
    rect(length - 3.96, 0, 3.74, 3.2, '#31383b', 0.17);
    poly(
        [
            [length - 4, 3.2, 0],
            [length, 3.2, 0],
            [length, 3, 1.6],
            [length - 4, 3, 1.6],
        ],
        glass,
    );
    rect(length - 4, 3, 4, 0.18, '#587568', 1.6);
}

function officeGrid(wing, length, count, rect) {
    rect(wing, 0, length - wing, 13.2, '#849070', 0.03);
    const bay = (length - wing) / count;
    for (let i = 0; i < count; i++) {
        const x = wing + i * bay;
        rect(x, 0, 0.38, 13.2, '#e1ded4', 0.15);
        for (let row = 0; row < 4; row++) {
            const y = 0.86 + row * 3.22;
            rect(x + 0.38, y, bay - 0.38, 2.12, row === 1 ? '#706760' : glass, 0.055);
            rect(x + 0.38, y + 1.56, bay - 0.38, 0.07, stone, 0.09);
            for (let j = 1; j < 4; j++)
                rect(x + 0.38 + ((bay - 0.38) * j) / 4, y, 0.068, 2.12, stone, 0.09);
        }
    }
    rect(wing, 12.99, length - wing, 0.21, stone, 0.25);
}

// Frame 027 shows the above-ground portion of the sunken public toilet.
// The one observed level includes the space below the pavement.
/** @param {SceneBuilding} building */
export function gardenToilet(building) {
    const ring = pinnedRing(building, { id: 79584687, version: 4, height: { value: 3.3 } });
    if (!ring) return null;
    const outline = [
        [-18.84, 60.67],
        [-14.83, 66.22],
        [-11.13, 63.57],
        [-12.15, 62.16],
        [-10.67, 61.08],
        [-12.73, 58.23],
        [-14.24, 59.31],
        [-15.17, 58.03],
    ];
    if (ring.length !== outline.length + 1 || !runsAlong(ring, outline)) return null;

    /** @type {Frontage[]} */
    const edges = outline.map((a, i) => [
        a,
        ring[i + 1],
        (length, rect) => {
            rect(0, 0.52, length, 0.08, '#393632', 0.01);
            rect(0, 0.6, length, 0.1, '#928877', 0.025);
            const count = [5, 2][i] ?? 0;
            for (let j = 0; j < count; j++) {
                const x = 0.32 + j * 1.26;
                rect(x, 0.12, 1.08, 0.38, '#302e2a', 0.012);
                for (const offset of [0.08, 0.56])
                    rect(x + offset, 0.18, 0.43, 0.27, '#505451', 0.02);
            }
        },
    ]);

    // Inset brick planter aligned with the long street edge.
    edges.push([
        ring[0],
        ring[1],
        (length, rect, poly) => {
            const corners = [
                [0.32, -0.3],
                [length - 0.32, -0.3],
                [length - 0.32, -4.2],
                [0.32, -4.2],
            ];
            poly(
                corners.map(([x, z]) => [x, 0.86, z]),
                '#586340',
            );
            for (const [i, [x, z]] of corners.entries()) {
                const [u, v] = corners[(i + 1) % 4];
                poly(
                    [
                        [x, 0.7, z],
                        [u, 0.7, v],
                        [u, 0.86, v],
                        [x, 0.86, z],
                    ],
                    '#804d3c',
                );
            }
            for (let row = 0; row < 4; row++) {
                for (let j = 0; j < 7; j++) {
                    const x = 0.84 + j * 0.86,
                        z = -0.83 - row * 0.94;
                    const peak = [x, 1.02 + 0.13 * Math.sin(j * 4 + row), z];
                    const leaves = [
                        [x - 0.48, 0.85, z],
                        [x, 0.85, z + 0.51],
                        [x + 0.48, 0.85, z],
                        [x, 0.85, z - 0.51],
                    ];
                    leaves.forEach((a, i) =>
                        poly(
                            [a, leaves[(i + 1) % 4], peak],
                            ['#798555', '#586b47', '#919361'][(j + row) % 3],
                        ),
                    );
                }
            }
        },
    ]);
    return { wallHeight: 0.7, palette: ['#928877', '#68645c'], geometry: reliefGeometry(edges) };
}
