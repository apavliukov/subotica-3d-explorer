import { addNorthwestGarden, northwestObstacles, railPostGeometry } from './northwest-garden.js';
import { addMonument, monumentObstacle } from './jovan-nenad.js';
import {
    addGardens,
    gardenBustGeometry,
    gardenBusts,
    gardenObstacles,
} from './city-hall-gardens.js';
import { BoxGeometry, CylinderGeometry, InstancedMesh, Matrix4, Vector3 } from 'three';
import { detailGeometry, detailMaterial, taperedRod } from '../kit/detail-mesh.js';
import { cafeTerrace } from '../buildings/hausbrandt.js';
import { terraceObstacles, terraceSet } from './hausbrandt-terrace.js';
import { masonry } from '../kit/materials.js';
import { streetLampRadius, streetLamps } from './street-lamps.js';

/** @import { DetailPart } from '../kit/detail-mesh.js' */

const snapshot = '971e81cffe7c9e5e62358cd6e2e8b43d6e155d8f532024ffe733f1d18cb71501';
const benchWidth = 1.85;
const benchDepth = 0.66;
const bollardRadius = 0.105;
// Keep only the eastern pair. The west turn is clear in the field survey.
const bollards = [
    [103.21, 32, 0],
    [103.61, 34.33, 0],
];
const lampRadius = 0.19;
const treeRadius = 0.57;
const iron = '#353935';
const bark = '#645749';

function facing(x, z, towardX, towardZ) {
    return [x, z, Math.atan2(towardX - x, towardZ - z)];
}

// Align the benches to the 55° fountain axis. Each pair at an entrance
// faces across the path. The remaining seats face the water.
function fountainBenches() {
    const benches = [];
    const axis = (55 * Math.PI) / 180;
    for (const end of [-1, 1]) {
        for (const side of [-1, 1]) {
            const x = -40.82 + end * 18.4 * Math.cos(axis);
            const z = -58.8 + end * 18.4 * Math.sin(axis);
            benches.push(
                facing(x - side * 4.85 * Math.sin(axis), z + side * 4.85 * Math.cos(axis), x, z),
            );
        }
        for (const degrees of [46, 72, 98, 124]) {
            const angle = axis + (degrees * Math.PI) / 180;
            benches.push(
                facing(
                    -40.82 + end * 16.65 * Math.cos(angle),
                    -58.8 + end * 16.65 * Math.sin(angle),
                    -40.82,
                    -58.8,
                ),
            );
        }
    }
    return benches;
}

const squares = [
    {
        benches: [
            facing(-93.25, -32.1, -99.06, -33.94),
            facing(-100.33, -39.92, -99.06, -33.94),
            // The northwest row faces southeast, perpendicular to the line of seats.
            [-84.42, -83.17, 0.6],
            [-80.28, -86.34, 0.6],
            [-76.26, -88.8, 0.6],
            ...fountainBenches(),
        ],
        lamps: [
            [-105, -19, 0],
            [-107, -39, 0],
            [-56.1, -64.8, 0.55],
            [-25.5, -52.8, 0.55],
            [-43, -75, 0.55],
        ],
        trees: [
            [-118, -37, 3],
            [-92, -18, 2],
            [-88, -60, 1],
            [-93, -42, 2],
            [-85, -38, 4],
            [-96, -55, 5],
            [-64, -62, 3],
            [-112, -42, 2],
            [-98, -14, 5],
            // Трг републике tree pits sit on paving, 3 m outside the lawn.
            ...[-52, -44, -36, -28, -20, -12, -4].map((x, i) => [x, 0.294 * x - 78, i]),
        ],
        park: true,
    },
    {
        benches: [
            // Face the four open sectors of the circle between the paths.
            facing(55.5, 34.53, 60.84, 37.49),
            facing(65.64, 33.73, 60.84, 37.49),
            facing(55.84, 40.99, 60.84, 37.49),
            facing(62.42, 43.38, 60.84, 37.49),
            facing(-5, 53, 0, 60),
            facing(16, 38, 21, 45),
            facing(48, 39.18, 47.94, 38.2),
            facing(66.57, 39.65, 60.84, 37.49),
            facing(81, 34.62, 81.1, 35.6),
        ],
        lamps: [
            [-10, 61, 0.65],
            [42, 42, 0],
            [74, 32, 0],
        ],
        trees: [
            [-13, 57, 1],
            [-4, 51, 4],
            [6, 46, 3],
            [18, 36, 2],
            [31.96, 46.28, 1],
            [34.61, 50.25, 3],
            [37.73, 54.35, 2],
            [40.73, 58.2, 5],
            [43.45, 61.89, 3],
            [46.34, 65.86, 1],
            [50, 53, 2],
            [55, 44, 4],
            [58, 26, 1],
            [61, 51, 2],
            [73, 42, 5],
            [74, 20, 4],
            [81, 22, 3],
            [89, 30, 5],
        ],
        park: true,
    },
    {
        benches: [
            // Offset the mapped rim nodes onto paving, with backs along the coping.
            facing(82.76, -11.49, 96.16, -9.37),
            facing(87.32, -0.52, 96.16, -9.37),
            facing(103.91, 14.67, 104.15, 15.67),
            facing(107.38, 13.57, 107.82, 14.57),
        ],
        lamps: [
            [82, -22, 0],
            [104, 0, 0],
            [113, -12, 0],
            [94, 7, 0],
        ],
        trees: [
            [34.16, -53.35, 1],
            [43.22, -41.26, 3],
            [52.64, -27.38, 4],
            [61.06, -15.18, 5],
            [99.64, -32.29, 1],
            [105.3, -27.81, 3],
            [110.93, -22.32, 5],
            [116.26, -16.83, 2],
        ],
        park: false,
    },
];

// OSM node 10968134967. The wreath hides the base in 20261219_140119.
const postBox = facing(40.51, -77.09, 52, -61);

function postBoxParts() {
    const red = '#b7202c';
    const trim = '#801526';
    const slab = (width, depth, height, y) =>
        new BoxGeometry(width, height, depth).translate(0, y, 0);
    /** @type {DetailPart[]} */
    const parts = [
        [slab(0.68, 0.5, 0.12, 0.06), trim],
        [slab(0.62, 0.44, 1.23, 0.725), red],
        [slab(0.65, 0.47, 0.045, 0.17), trim],
        [slab(0.65, 0.47, 0.04, 1.02), trim],
        [slab(0.72, 0.52, 0.055, 1.35), trim],
        [
            new CylinderGeometry(0.15, 0.51, 0.085, 4)
                .rotateY(Math.PI / 4)
                .scale(1, 1, 0.73)
                .translate(0, 1.42, 0),
            red,
        ],
        [
            new CylinderGeometry(0.038, 0.038, 0.015, 10)
                .rotateX(Math.PI / 2)
                .translate(0, 1.17, 0.224),
            '#c99c54',
        ],
        [new BoxGeometry(0.52, 0.69, 0.012).translate(0, 0.6, 0.222), trim],
        [new BoxGeometry(0.5, 0.67, 0.012).translate(0, 0.6, 0.226), red],
    ];
    for (const x of [-0.17, 0.17]) {
        parts.push(
            [new BoxGeometry(0.19, 0.06, 0.012).translate(x, 1.17, 0.222), '#321d21'],
            [new BoxGeometry(0.21, 0.022, 0.055).translate(x, 1.215, 0.23), trim],
        );
    }
    return parts;
}

// Estimated from 20261219_140111, 140119 and 140157. The older trees grow
// straight out of the paving. Positive tilt leans west, away from Lilly.
const matureTrees = [
    // x, z, yaw, scale, tilt
    [33, -75, 2.8, 1.48, 0.06],
    [42, -83, 1.2, 1.42, 0.08],
    [46, -90, 4, 1.32, 0.09],
    [64, -76, 0.18, 1.7, 0.17],
    [63.5, -82, -0.35, 1.58, 0.13],
    [63, -88, 0.4, 1.65, 0.14],
    [62.5, -94, -0.2, 1.5, 0.09],
];

function bollardParts() {
    // Frame 055 shows a bolted footplate and two pale reflective bands.
    const paint = '#292e34';
    /** @type {DetailPart[]} */
    const parts = [
        [new CylinderGeometry(bollardRadius, bollardRadius, 0.02, 16).translate(0, 0.01, 0), iron],
        [new CylinderGeometry(0.045, 0.045, 0.87, 12).translate(0, 0.455, 0), paint],
        [new CylinderGeometry(0.039, 0.046, 0.015, 12).translate(0, 0.8975, 0), paint],
    ];
    for (const y of [0.72, 0.8]) {
        parts.push([
            new CylinderGeometry(0.046, 0.046, 0.035, 12, 1, true).translate(0, y, 0),
            '#e5e6df',
        ]);
    }
    for (const x of [-0.055, 0.055]) {
        for (const z of [-0.055, 0.055]) {
            parts.push([
                new CylinderGeometry(0.011, 0.011, 0.012, 6).translate(x, 0.026, z),
                '#777973',
            ]);
        }
    }
    return parts;
}

function benchParts() {
    /** @type {DetailPart[]} */
    const parts = [];
    for (const x of [-0.72, 0.72]) {
        parts.push(
            [new BoxGeometry(0.09, 0.08, benchDepth).translate(x, 0.04, 0), iron],
            [taperedRod([x, 0.05, 0.2], [x, 0.46, 0.22], 0.048, 0.033), iron],
            [taperedRod([x, 0.05, -0.23], [x, 0.91, -0.27], 0.05, 0.029), iron],
            [new BoxGeometry(0.065, 0.055, 0.55).translate(x, 0.41, 0), iron],
            [taperedRod([x, 0.47, 0.22], [x, 0.67, 0.25], 0.024, 0.022), iron],
            [taperedRod([x, 0.67, -0.24], [x, 0.67, 0.25], 0.032, 0.024), iron],
        );
    }
    const boards = ['#885d3e', '#966d49', '#805939', '#906544'];
    for (const [i, z] of [-0.16, -0.035, 0.09, 0.215].entries()) {
        parts.push([new BoxGeometry(benchWidth, 0.047, 0.105).translate(0, 0.46, z), boards[i]]);
    }
    for (const [i, y] of [0.65, 0.77, 0.89].entries()) {
        parts.push([
            new BoxGeometry(benchWidth, 0.087, 0.038)
                .rotateX(-0.11)
                .translate(0, y, -0.245 - (y - 0.65) * 0.11),
            boards[i],
        ]);
    }
    return parts;
}

function lampParts(park) {
    /** @type {DetailPart[]} */
    const parts = [
        [new CylinderGeometry(0.13, lampRadius, 0.27, 10).translate(0, 0.135, 0), iron],
        [new CylinderGeometry(0.065, 0.11, 0.58, 10).translate(0, 0.56, 0), iron],
        [new CylinderGeometry(0.032, 0.059, 2.45, 10).translate(0, 2.05, 0), iron],
        [new CylinderGeometry(0.086, 0.047, 0.12, 10).translate(0, 3.15, 0), iron],
    ];
    for (const [y, radius] of [
        [0.28, 0.135],
        [0.82, 0.09],
        [0.91, 0.077],
        [2.67, 0.06],
        [3.09, 0.072],
    ]) {
        parts.push([new CylinderGeometry(radius, radius, 0.045, 10).translate(0, y, 0), iron]);
    }
    for (const x of park ? [-0.5, 0, 0.5] : [0]) {
        const y = 3.22 - Math.abs(x) * 0.44;
        const width = park ? 0.18 : 0.23;
        // The four dark corner rails follow the taper of the glass panes.
        for (const dx of [-1, 1]) {
            for (const dz of [-1, 1]) {
                const corner = width / Math.sqrt(2);
                parts.push([
                    taperedRod(
                        [x + dx * corner * 0.55, y + 0.13, dz * corner * 0.55],
                        [x + dx * corner, y + 0.53, dz * corner],
                        0.012,
                        0.015,
                        4,
                    ),
                    iron,
                ]);
            }
        }
        if (x) {
            parts.push([taperedRod([0, y - 0.31, 0], [x, y - 0.12, 0], 0.033, 0.023), iron]);
            parts.push([taperedRod([x, y - 0.12, 0], [x, y + 0.02, 0], 0.026, 0.035), iron]);
        }
        parts.push(
            [
                new CylinderGeometry(width * 0.57, 0.035, 0.13, 4)
                    .rotateY(Math.PI / 4)
                    .translate(x, y + 0.065, 0),
                iron,
            ],
            [
                new CylinderGeometry(width, width * 0.55, 0.4, 4)
                    .rotateY(Math.PI / 4)
                    .translate(x, y + 0.33, 0),
                '#ccc7ad',
            ],
            [
                new CylinderGeometry(width * 1.13, width * 1.13, 0.035, 4)
                    .rotateY(Math.PI / 4)
                    .translate(x, y + 0.53, 0),
                iron,
            ],
            [
                new CylinderGeometry(0.045, width * 1.13, 0.17, 4)
                    .rotateY(Math.PI / 4)
                    .translate(x, y + 0.61, 0),
                iron,
            ],
            [new CylinderGeometry(0.009, 0.041, 0.14, 6).translate(x, y + 0.76, 0), iron],
        );
    }
    return parts;
}

function treeParts(park) {
    // Inscribe the square planter in the same collision circle as the park edging.
    const sides = park ? 12 : 4;
    const rim = park ? 0.08 : 0.32;
    /** @type {DetailPart[]} */
    const parts = [
        [
            new CylinderGeometry(treeRadius, treeRadius, rim, sides).translate(0, rim / 2, 0),
            masonry.plinth,
        ],
        [new CylinderGeometry(0.47, 0.47, 0.012, sides).translate(0, rim + 0.003, 0), '#514a3d'],
        ...bareTreeParts(),
    ];
    return parts;
}

export function bareTreeParts() {
    /** @type {DetailPart[]} */
    const parts = [
        [taperedRod([0, 0.07, 0], [0.12, 2.8, 0.08], 0.18, 0.105, 8), bark],
        [taperedRod([0.12, 2.7, 0.08], [-0.19, 5.9, -0.13], 0.11, 0.024), bark],
    ];
    for (let i = 0; i < 7; i++) {
        const angle = i * 2.4;
        const y = 1.92 + i * 0.37;
        const point = (distance, height, turn = 0) => [
            Math.cos(angle + turn) * distance,
            height,
            Math.sin(angle + turn) * distance,
        ];
        const t = (y - 2.7) / 3.2;
        const joint = y < 2.7 ? [0.09, y, 0.06] : [0.12 - 0.31 * t, y, 0.08 - 0.21 * t];
        const fork = point(0.94 + 0.19 * Math.cos(i * 3), y + 1.19);
        const spur = point(1.42, y + 2.39, -0.4);
        const twig = point(1.78, y + 2.14, 0.16);
        parts.push(
            [taperedRod(joint, fork, 0.072, 0.044), bark],
            [taperedRod(fork, twig, 0.044, 0.012, 5), bark],
            [taperedRod(fork, spur, 0.028, 0.007, 5), bark],
            [taperedRod(spur, point(1.67, y + 2.88, -0.65), 0.01, 0.003, 3), bark],
            [taperedRod(spur, point(1.51, y + 3.11, -0.29), 0.01, 0.003, 3), bark],
            [taperedRod(twig, point(2.08, y + 2.75, 0.25), 0.014, 0.004, 5), bark],
            [taperedRod(twig, point(1.84, y + 2.66, -0.13), 0.012, 0.004, 5), bark],
        );
    }
    return parts;
}

function addInstances(scene, name, placements, geometry) {
    const mesh = new InstancedMesh(geometry, detailMaterial, placements.length);
    mesh.name = name;
    const matrix = new Matrix4();
    for (const [index, [x, z, angle = 0]] of placements.entries()) {
        matrix.makeRotationY(angle).setPosition(x, 0, z);
        mesh.setMatrixAt(index, matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    scene.add(mesh);
}

export function addStreetFurniture(scene, data) {
    if (data.source_sha256 !== snapshot) return;
    addGardens(scene);
    addInstances(
        scene,
        'South garden busts',
        gardenBusts.map(([x, z]) => facing(x, z, 60.84, 37.49)),
        gardenBustGeometry(),
    );
    const posts = addNorthwestGarden(scene, data);
    if (posts.length) addInstances(scene, 'Garden rail posts', posts, railPostGeometry());
    addMonument(scene);
    addInstances(scene, 'Post box', [postBox], detailGeometry(postBoxParts()));
    const terrace = cafeTerrace(data);
    for (const covered of [false, true]) {
        const sets = terrace.filter((p) => p.parasol === covered).map((p) => [p.x, p.z, p.angle]);
        if (sets.length)
            addInstances(
                scene,
                covered ? 'Hausbrandt parasols' : 'Hausbrandt tables',
                sets,
                terraceSet(covered),
            );
    }
    addInstances(scene, 'Street bollards', bollards, detailGeometry(bollardParts()));
    for (const { name, places, parts } of streetLamps)
        addInstances(scene, name, places, detailGeometry(parts()));
    const bench = detailGeometry(benchParts());
    const parkTree = detailGeometry(treeParts(true));
    const plazaTree = detailGeometry(treeParts(false));
    for (const square of squares) {
        addInstances(scene, 'Square benches', square.benches, bench);
        addInstances(scene, 'Square lamps', square.lamps, detailGeometry(lampParts(square.park)));
        if (square.trees.length)
            addInstances(scene, 'Square trees', square.trees, square.park ? parkTree : plazaTree);
    }
    const trees = new InstancedMesh(
        detailGeometry(bareTreeParts()),
        detailMaterial,
        matureTrees.length,
    );
    trees.name = 'Square trees';
    for (const [i, [x, z, yaw, scale, tilt]] of matureTrees.entries()) {
        const pose = new Matrix4().makeRotationY(yaw).multiply(new Matrix4().makeRotationZ(tilt));
        pose.scale(new Vector3(scale, scale, scale)).setPosition(x, -0.16, z);
        trees.setMatrixAt(i, pose);
    }
    scene.add(trees);
}

export function createFurnitureCollisionCheck(data) {
    if (data.source_sha256 !== snapshot) return () => false;
    const radius = data.player_radius_m;
    const supports = squares.flatMap(({ lamps, trees }) => [
        ...lamps.map(([x, z]) => [x, z, (radius + lampRadius) ** 2]),
        ...trees.map(([x, z]) => [x, z, (radius + treeRadius) ** 2]),
    ]);
    for (const { places } of streetLamps)
        for (const [x, z] of places) supports.push([x, z, (radius + streetLampRadius) ** 2]);
    for (const [x, z] of bollards) supports.push([x, z, (radius + bollardRadius) ** 2]);
    supports.push(
        [postBox[0], postBox[1], (radius + 0.45) ** 2],
        ...matureTrees.map(([x, z]) => [x, z, (radius + treeRadius) ** 2]),
        monumentObstacle(radius),
        ...gardenObstacles(radius),
        ...northwestObstacles(radius),
        ...terraceObstacles(cafeTerrace(data), radius),
    );
    const benches = squares.flatMap((square) =>
        square.benches.map(([x, z, angle]) => [x, z, Math.cos(angle), Math.sin(angle)]),
    );
    return (x, z) =>
        supports.some(([px, pz, limit]) => (x - px) ** 2 + (z - pz) ** 2 < limit) ||
        benches.some(([px, pz, cos, sin]) => {
            const dx = x - px;
            const dz = z - pz;
            const across = Math.max(0, Math.abs(dx * cos - dz * sin) - benchWidth / 2);
            const depth = Math.max(0, Math.abs(dx * sin + dz * cos) - benchDepth / 2);
            return across ** 2 + depth ** 2 < radius ** 2;
        });
}
