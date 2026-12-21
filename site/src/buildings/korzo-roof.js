import dormerFaces from './korzo-dormer.json' with { type: 'json' };
import { shoppingWing, turn } from './korzo-shops.js';
import { arch, reliefGeometry } from '../kit/facade-relief.js';
import { pinnedRing, sameRing } from '../kit/pinned-footprint.js';

/** @import { Frontage } from '../kit/facade-relief.js' */
/** @import { SceneBuilding } from '../types' */

/** Shade and facade points of each dormer face, from assets/korzo/dormer.py. */
const dormer = /** @type {[string, number[][]][]} */ (dormerFaces);

// Way 77810122 v8. Frames 070, 072 and 081 constrain the street silhouette.
const outline = [
    [66.9, -103.34],
    [68.65, -77.83],
    [68.83, -74.69],
    [70.27, -72.86],
    [71.77, -71.32],
    [74.5, -71.01],
    [101.1, -75.43],
    [100.1, -78.51],
    [97.74, -85.78],
    [78.94, -83.33],
    [76.2, -109.23],
    [66.9, -103.34],
];
const tile = '#835c50';
const stone = '#dbc59c';
const copper = '#6f9e93';
const eaves = 13.2;

function tower(x, z, polygon) {
    const corners = [
        [-0.7, -1],
        [0.7, -1],
        [1, -0.7],
        [1, 0.7],
        [0.7, 1],
        [-0.7, 1],
        [-1, 0.7],
        [-1, -0.7],
    ];
    function ring(y, r) {
        return corners.map(([u, v]) => [x + r * u, y, z + r * v]);
    }
    let lower = ring(eaves, 1.07);
    function band(y, radius, color) {
        const upper = ring(y, radius);
        for (let i = 0; i < lower.length; i++) {
            const j = (i + 1) % lower.length;
            polygon([lower[j], lower[i], upper[i], upper[j]], color);
        }
        lower = upper;
    }
    band(15.35, 1.07, stone);
    const opening = arch(0, 13.55, 0.78, 14.45, 0.45);
    polygon(
        opening.map(([u, y]) => [x + u, y, z + 1.08]),
        '#443738',
    );
    polygon(
        opening.map(([u, y]) => [x - 1.08, y, z + u]),
        '#443738',
    );
    band(15.5, 1.18, '#aa926e');
    band(16.45, 0.91, copper);
    band(17, 0.16, copper);
    polygon(lower.reverse(), copper);
}

// Extend each front into the slope so its cheeks remain visible from the side.
function gable(center, width, shoulder, peak, depth, polygon) {
    const left = center - width / 2,
        right = center + width / 2;
    const front = [
        [left, eaves],
        [right, eaves],
        [right, shoulder],
        [center, peak],
        [left, shoulder],
    ];
    polygon(front, stone, 0);
    const back = front.map(([u, y]) => [u, y, -depth]);
    for (let i = 1; i < front.length; i++) {
        const next = (i + 1) % front.length;
        polygon([front[next], front[i], back[i], back[next]], i === 1 || i === 4 ? stone : tile, 0);
    }
    polygon(back.reverse(), tile);
}

function dormers(length, _, polygon) {
    for (const center of [length - 20, length - 12, length - 4]) {
        for (const [shade, points] of dormer) {
            polygon(
                points.map(([u, y, depth]) => [center + u, eaves + y, depth]),
                shade,
            );
        }
    }
}

function crest(length, rectangle, polygon) {
    gable(length / 2, 4.8, 15, 16.15, 2, polygon);
    polygon(arch(length / 2, eaves, 0.9, 14, 0.52), '#534539', 0.03);
}

function roof(_, rectangle, polygon) {
    const edge = outline.map(([x, z]) => [x, eaves, z]);
    const north = [72, 16, -101],
        elbow = [73.8, 16, -76.5],
        east = [96, 16, -79.5];
    polygon([edge[0], edge[1], elbow, north], tile);
    for (let i = 1; i < 5; i++) polygon([edge[i], edge[i + 1], elbow], tile);
    polygon([edge[5], edge[6], east, elbow], tile);
    polygon([edge[6], edge[7], east], tile);
    polygon([edge[7], edge[8], east], tile);
    polygon([edge[8], edge[9], elbow, east], tile);
    polygon([edge[9], edge[10], north, elbow], tile);
    polygon([edge[10], edge[0], north], tile);
    tower(70, -77.9, polygon);
    tower(74.7, -72.5, polygon);
}

/** @param {SceneBuilding} building */
export function korzoCorner(building) {
    const ring = pinnedRing(building, {
        id: 77810122,
        version: 8,
        height: { origin: 'estimated', value: eaves },
    });
    if (!ring || !sameRing(ring, outline)) return null;
    // Identity frame for the two wings and the rounded turn.
    const geometry = reliefGeometry([
        [[0, 0], [1, 0], roof],
        [outline[2], outline[4], crest],
        [outline[5], outline[6], dormers],
        [outline[0], outline[1], dormers],
        [outline[0], outline[1], shoppingWing(false)],
        ...[1, 2, 3, 4].map((i) => /** @type {Frontage} */ ([outline[i], outline[i + 1], turn])),
        [outline[5], outline[6], shoppingWing(true)],
    ]);
    return { geometry, palette: [tile, stone] };
}
