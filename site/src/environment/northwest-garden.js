import { biro, biroColumn } from './biro.js';
import { BoxGeometry, CylinderGeometry, Mesh } from 'three';
import { detailGeometry, detailMaterial, taperedRod } from '../kit/detail-mesh.js';
import { bronzeBust, reaper, sculpture, turned } from './garden-sculpture.js';
import { gardenJugs } from './garden-jugs.js';
import { holyTrinity } from './holy-trinity.js';

/** @import { DetailPart } from '../kit/detail-mesh.js' */

const memorialSide = 0.9;

// OSM artwork centres, December 18. Dimensions and poses are estimates.
/** @type {[x: number, z: number, radius: number]} */
const jugs = [-99.06, -33.94, 3.12];
/** @type {[x: number, z: number, radius: number, type: string][]} */
const statues = [
    [-102.71, -21.43, 1.15, 'reaper'],
    [-83.46, -48.06, 0.48, 'bust'],
    [-84.35, -51.89, 0.48, 'bust-moustache'],
    [-78.24, -63.98, 3.65, 'trinity'],
    [-61.87, -70.41, memorialSide / Math.SQRT2, 'chinmoy'],
    [13.59, -68.21, 0.65, 'mayor'], // Bíró Károly, node 8828246857
    [11.1, -65.5, Math.hypot(0.59, 0.47), 'model'],
    [11.7, -68.85, 0.54, 'column'], // Estimated from opening photographs
];

export function northwestObstacles(radius) {
    return [jugs, ...statues].map(([x, z, r]) => [x, z, (r + radius) ** 2]);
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
            const fountain = indexOf([-71.37, -17.6]) >= 0 || indexOf([8.59, -59.96]) >= 0;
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

// A schematic marble marker for OSM node 11799600577. Dimensions are estimates.
function peaceMemorial() {
    const stone = sculpture();
    stone.box(0, 0.39, 0, memorialSide, 0.78, memorialSide, '#d6d5ce');
    stone.box(0, 0.79, 0, memorialSide - 0.02, 0.02, memorialSide - 0.02, '#e6e4dc');
    const cap = turned(
        [
            [0.26, 0.8],
            [0.32, 0.82],
            [0.35, 0.87],
            [0.35, 0.97],
            [0.32, 1.04],
            [0.25, 1.08],
            [0, 1.1],
        ],
        16,
    );
    stone.parts.push([cap.scale(1.18, 1, 0.9), '#e2e0db']);
    return stone;
}

// D33. A bronze relief on a tapered dark stone pedestal. The streets and
// rooflines are schematic, with City Hall and its tower at the centre.
function cityModel() {
    const model = sculpture();
    const { box, rod, parts } = model;
    const bronze = '#49564e';
    const edge = '#8c8971';
    const stone = '#403d46';
    parts.push([
        new CylinderGeometry(1, 0.89, 0.88, 4)
            .rotateY(Math.PI / 4)
            .scale(0.78, 1, 0.62)
            .translate(0, 0.44, 0),
        stone,
    ]);
    box(0, 0.89, 0, 1.18, 0.04, 0.94, '#24272a');
    box(0, 0.918, 0, 1.15, 0.016, 0.91, edge);
    box(0, 0.935, 0, 1.12, 0.02, 0.88, bronze);
    box(0, 0.715, 0.44, 0.34, 0.16, 0.015, '#232526');
    for (const x of [-0.145, 0.145]) {
        for (const y of [0.66, 0.77]) box(x, y, 0.45, 0.009, 0.009, 0.006, edge);
    }
    function block(x, z, width, depth, height) {
        box(x, 0.945 + height / 2, z, width, height, depth, '#687165');
        parts.push([
            new CylinderGeometry(0.45, 1, 0.028, 4)
                .rotateY(Math.PI / 4)
                .scale(width * 0.73, 1, depth * 0.73)
                .translate(x, 0.959 + height, z),
            '#364942',
        ]);
    }
    for (let i = 0; i < 7; i++) {
        const x = (i - 3) * 0.145;
        block(x, -0.32, 0.123, 0.12, 0.04 + 0.012 * (i % 3));
        block(x, 0.32, 0.128, 0.13, 0.035 + 0.014 * (i % 2));
    }
    for (const x of [-0.46, 0.46]) {
        for (const z of [-0.16, 0, 0.16]) block(x, z, 0.11, 0.13, 0.048);
    }
    for (const z of [-0.1, 0.1]) block(0, z, 0.36, 0.066, 0.078);
    for (const x of [-0.146, 0, 0.146]) block(x, 0, 0.063, 0.13, 0.067);
    box(-0.08, 1.03, 0.1, 0.062, 0.17, 0.062, bronze);
    rod([-0.08, 1.115, 0.1], [-0.08, 1.205, 0.1], 0.052, 0.009, bronze, 8);
    rod([-0.08, 1.205, 0.1], [-0.08, 1.23, 0.1], 0.006, 0.002, edge);
    for (const x of [-0.29, 0.29]) {
        rod([x, 0.945, 0], [x, 0.961, 0], 0.076, 0.076, edge, 12);
        rod([x, 0.961, 0], [x, 0.965, 0], 0.06, 0.06, bronze, 12);
    }
    return model;
}

export function addNorthwestGarden(scene, data) {
    const { parts, place, oval } = sculpture();
    const [cx, cz, radius] = jugs;
    place(gardenJugs(radius), cx, 0, cz, -Math.PI / 4);
    for (const [x, z, r, type] of statues) {
        if (type === 'trinity') {
            place(holyTrinity(r), x, 0, z, 0.44);
        } else if (type === 'reaper') {
            place(reaper(), x, 0, z, -2.18);
        } else if (type === 'mayor') {
            place(biro(), x, 0, z, 1.32);
        } else if (type === 'model') {
            place(cityModel(), x, 0, z, Math.PI / 2);
        } else if (type === 'column') {
            place(biroColumn(r), x, 0, z, 1.57);
        } else if (type === 'chinmoy') {
            place(peaceMemorial(), x, 0, z, -0.32);
        } else {
            // City Hall architects Marcell Komor and Dezső Jakab, facing the path.
            const bust = bronzeBust(type === 'bust-moustache');
            const yaw = 1.795;
            parts.push([
                new BoxGeometry(0.568, 1.46, 0.531).rotateY(yaw).translate(x, 0.73, z),
                '#d6cebc',
            ]);
            place(bust, x, 1.46, z, yaw);
        }
    }

    const posts = addRails(parts, data);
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
