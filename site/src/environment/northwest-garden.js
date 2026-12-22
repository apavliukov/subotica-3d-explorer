import { BoxGeometry, CircleGeometry, CylinderGeometry, IcosahedronGeometry, Mesh } from 'three';
import { detailGeometry, detailMaterial, taperedRod } from '../kit/detail-mesh.js';
import { createWaterSurfaceMaterial, followSky, registerWater } from './water.js';

/** @import { DetailPart } from '../kit/detail-mesh.js' */

// OSM artwork centres, December 18. Dimensions and poses are estimates.
/** @type {[x: number, z: number, radius: number]} */
const basin = [-99.06, -33.94, 1.96];
/** @type {[x: number, z: number, radius: number, type: string][]} */
const statues = [
    [-102.71, -21.43, 0.62, 'reaper'],
    [-83.46, -48.06, 0.48, 'bust'],
    [-84.35, -51.89, 0.48, 'bust'],
    [-78.24, -63.98, 1.1, 'trinity'],
    [-61.87, -70.41, 0.56, 'standing'],
    [13.59, -68.21, 0.65, 'standing'], // Bíró Károly
];

export function northwestObstacles(radius) {
    return [basin, ...statues].map(([x, z, r]) => [x, z, (r + radius) ** 2]);
}

const blackIron = '#29292b';

// Frames 139, 141 and 142. Each pair picks the start and end of a run
// in the exported ring order. Leave the paths into the circle unfenced.
const railRuns = [
    [
        [-107.3, -19.36],
        [-80.7, -13.9],
    ], // Жетелац
    [
        [-121.6, -52.6],
        [-110.46, -20.96],
    ], // Across the flower bed
    [
        [-79.4, -19.8],
        [-117.8, -56.3],
    ], // Fork and outer pavement
];

export function railPostGeometry() {
    /** @type {DetailPart[]} */
    const parts = [];
    // A square stone shoe, flared foot, narrow shaft and rounded cap.
    parts.push([new BoxGeometry(0.19, 0.065, 0.19).translate(0, 0.0325, 0), '#77736a']);
    for (const [
        bottom,
        top,
        y,
        h,
        open = true,
    ] of /** @type {[number, number, number, number, boolean?][]} */ ([
        [0.077, 0.045, 0.065, 0.07],
        [0.045, 0.032, 0.135, 0.27],
        [0.053, 0.053, 0.16, 0.035, false],
        [0.032, 0.067, 0.405, 0.035],
        [0.067, 0.058, 0.44, 0.055],
        [0.058, 0, 0.495, 0.025],
    ])) {
        parts.push([
            new CylinderGeometry(top, bottom, h, 6, 1, open).translate(0, y + h / 2, 0),
            blackIron,
        ]);
    }
    return detailGeometry(parts);
}

function addRails(parts, data) {
    const posts = [];
    for (const lawn of data.surfaces.filter((s) => s.kind === 'grass')) {
        const polygons =
            lawn.geometry.type === 'Polygon'
                ? [lawn.geometry.coordinates]
                : lawn.geometry.coordinates;
        for (const [ring] of polygons) {
            /**
             * @param {readonly number[]} point0
             */
            const indexOf = ([x, z]) => ring.findIndex(([u, v]) => Math.hypot(x - u, z - v) < 0.1);
            // Fence the two whole lawns flanking the Blue Fountain, including
            // the circular edges and both sides of each straight entrance.
            const fountain = indexOf([-71.37, -17.6]) >= 0 || indexOf([-4.7, -76.38]) >= 0;
            const closed = fountain || lawn.sources.includes('way/77856819');
            for (const [start, end] of closed ? [[ring[0], ring[0]]] : railRuns) {
                let i = indexOf(start);
                const last = indexOf(end);
                if (i < 0 || last < 0) continue;
                let [x, z] = ring[i];
                posts.push([x, z, 0]);
                do {
                    i = (i + 1) % (ring.length - 1);
                    const [u, v] = ring[i];
                    const length = Math.hypot(u - x, v - z);
                    // Skip closely spaced vertices on the rounded kerbs.
                    if (length < 0.55 && i !== last) continue;
                    const count = Math.max(1, Math.round(length / 1.45));
                    for (let j = 1; j <= count; j++) {
                        if (closed && i === last && j === count) break;
                        posts.push([x + ((u - x) * j) / count, z + ((v - z) * j) / count, 0]);
                    }
                    for (const y of [0.18, 0.455]) {
                        parts.push([taperedRod([x, y, z], [u, y, v], 0.015, 0.015), blackIron]);
                    }
                    x = u;
                    z = v;
                } while (i !== last);
            }
        }
    }
    return posts;
}

export function addNorthwestGarden(scene, data) {
    /** @type {DetailPart[]} */
    const parts = [];
    const stone = '#bcb7a6',
        iron = '#363936',
        bronze = '#53675e';
    function drum(x, z, y, r, h, color, sides = 12) {
        parts.push([new CylinderGeometry(r, r, h, sides).translate(x, y + h / 2, z), color]);
    }
    function oval(x, y, z, w, h, d, color) {
        parts.push([new IcosahedronGeometry(1).scale(w, h, d).translate(x, y, z), color]);
    }

    // Frame 140 shows breaks in the dark coping and a cluster of small vessels.
    const [cx, cz, radius] = basin;
    drum(cx, cz, 0, radius, 0.14, stone, 48);
    // Still water: faint ripples only.
    const surface = createWaterSurfaceMaterial({ color: '#4a6763', strength: 0.3 });
    const water = new Mesh(
        new CircleGeometry(radius - 0.16, 48).rotateX(-Math.PI / 2).translate(cx, 0.16, cz),
        surface,
    );
    water.name = 'Ћупови basin water';
    water.onBeforeRender = (renderer, scene) => followSky(surface, scene);
    scene.add(water);
    registerWater([cx, 0.2, cz], radius);
    for (let i = 0; i < 48; i++) {
        if (i % 12 < 3) continue;
        const a = (i * Math.PI) / 24;
        const x = cx + 1.78 * Math.sin(a),
            z = cz + 1.78 * Math.cos(a);
        for (const [y, h, depth, color] of /** @type {[number, number, number, string][]} */ ([
            [0.22, 0.16, 0.22, stone],
            [0.34, 0.08, 0.33, iron],
        ])) {
            parts.push([new BoxGeometry(0.24, h, depth).rotateY(a).translate(x, y, z), color]);
        }
    }
    drum(cx, cz, 0.16, 0.31, 0.14, stone);
    for (const [dx, dz, h] of [
        [0, 0, 0.49],
        [0.21, 0.1, 0.26],
        [-0.2, -0.08, 0.32],
    ]) {
        oval(cx + dx, 0.3 + h / 2, cz + dz, 0.14, h / 2, 0.14, bronze);
        drum(cx + dx, cz + dz, 0.26 + h, 0.09, 0.07, bronze);
        drum(cx + dx, cz + dz, 0.33 + h, 0.06, 0.01, iron);
    }

    for (const [x, z, r, type] of statues) {
        drum(x, z, 0, r, 0.16, stone);
        if (type === 'trinity') {
            drum(x, z, 0.16, 0.73, 1.24, stone, 8);
            drum(x, z, 1.4, 0.82, 0.15, stone, 8);
            drum(x, z, 1.55, 0.23, 2.7, stone);
            drum(x, z, 4.25, 0.42, 0.14, stone);
            for (const dx of [-0.24, 0, 0.24]) oval(x + dx, 4.64, z, 0.19, 0.36, 0.2, stone);
            continue;
        }
        const bust = type === 'bust';
        const color = bust ? '#ede9de' : type === 'reaper' ? '#dad6c6' : bronze;
        if (bust) {
            drum(x, z, 0.16, 0.31, 1.16, '#d2cec4', 4);
            drum(x, z, 1.32, 0.37, 0.07, color, 4);
        }
        for (const side of [-1, 1]) {
            if (!bust) {
                parts.push([
                    taperedRod([x + side * 0.23, 0.16, z], [x + side * 0.11, 1.08, z], 0.09, 0.14),
                    color,
                ]);
                parts.push([
                    taperedRod(
                        [x + side * 0.21, 1.52, z],
                        [x + side * 0.32, 1.07, z + 0.22],
                        0.09,
                        0.06,
                    ),
                    color,
                ]);
            }
        }
        oval(x, bust ? 1.49 : 1.29, z, 0.29, bust ? 0.22 : 0.43, 0.19, color);
        oval(x, 1.8, z, 0.14, 0.19, 0.16, color);
    }

    const posts = addRails(parts, data);
    for (let i = 0; i < 30; i++) {
        const a = -1.48 + i * 0.042;
        oval(
            cx + 10 * Math.cos(a),
            0.37,
            cz + 10 * Math.sin(a),
            0.65,
            0.48,
            0.59,
            i % 2 ? '#716142' : '#665238',
        );
    }
    for (let i = 0; i < 64; i++) {
        // End the row before the lawn edge turns into the southwest path.
        const a = 2.48 + (1.15 * i) / 64;
        const r = 7.2 + (i % 3) * 0.21;
        const x = cx + r * Math.cos(a),
            z = cz + r * Math.sin(a);
        oval(x, 0.1, z, 0.19, 0.16, 0.19, '#476036');
        oval(x, 0.26, z, 0.09, 0.07, 0.09, ['#efbc43', '#983940', '#e8db9c'][i % 3]);
    }
    for (const [x, z] of [
        [-113, -33],
        [-105, -18],
        [-96, -45],
        [-89, -54],
        [-63, -47],
    ]) {
        for (let i = 0; i < 14; i++) {
            oval(
                x + Math.cos(i * 2.4) * Math.sqrt(i) * 0.45,
                0.39,
                z + Math.sin(i * 2.4),
                0.66,
                0.48 + 0.12 * Math.cos(i),
                0.61,
                i % 2 ? '#5b703c' : '#485b36',
            );
        }
    }
    const mesh = new Mesh(detailGeometry(parts), detailMaterial);
    mesh.name = 'Northwest garden';
    scene.add(mesh);
    return posts;
}
