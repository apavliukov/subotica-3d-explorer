import { addNorthwestGarden, northwestObstacles, railPostGeometry } from './northwest-garden.js';
import { addMonument, monumentObstacle } from './jovan-nenad.js';
import {
    addGardens,
    gardenBustGeometry,
    gardenBusts,
    gardenObstacles,
} from './city-hall-gardens.js';
import {
    BoxGeometry,
    Color,
    CylinderGeometry,
    InstancedMesh,
    Matrix4,
    RingGeometry,
    Vector3,
} from 'three';
import { detailGeometry, detailMaterial, taperedRod } from '../kit/detail-mesh.js';
import { cafeTerrace } from '../buildings/hausbrandt.js';
import { terraceObstacles, terraceSet } from './hausbrandt-terrace.js';
import { masonry } from '../kit/materials.js';
import section from './promenade.json' with { type: 'json' };
import { promenadePoint } from './promenade.js';
import { streetLampRadius, streetLamps } from './street-lamps.js';
import { hitsRectangle } from './collision.js';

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
const matureTint = new Color(0xb6b1ab);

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

// D09, D21–23 and D78–80. The two rows flank the brick courses.
// Estimate the house-side spacing between the lamps, leaving the footway clear.
const promenadeTrees = [
    ...[-52, -44, -36, -28, -20, -12, -4].map((x, i) => [
        ...promenadePoint(x, section.width - section.treesFromRail),
        i,
        // Lower crowns under the opening flight as it descends to the court.
        [1.4, 1.35, 0.54, 0.56, 0.65, 0.74, 0.9][i],
    ]),
    ...[-46.5, -39.6, -34, -28.5, -23, -17, -10.5, -4, 1, 8].map((x, i) => [
        ...promenadePoint(x, section.houseTrees),
        2.4 * i,
    ]),
].map(([x, z, yaw, height = 1.65], i) => [
    x,
    z,
    yaw,
    (0.825 + 0.04 * Math.sin(i * 2.4)) / treeRadius,
    height,
]);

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
            facing(9.12, -65.5, 11.1, -65.5), // D33, against the rail behind the city model.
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
            ...promenadeTrees,
        ],
        separatePits: true,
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

// OSM node 10968134967. The front faces Liberty Square.
const postBox = facing(40.51, -77.09, 52, -61);

function postBoxParts() {
    const red = '#b4202b';
    const trim = '#8f1823';
    const brass = '#b69b61';
    const patina = '#554935';
    /** @type {DetailPart[]} */
    const parts = [];
    const block = (w, h, d, x, y, z, color) =>
        parts.push([new BoxGeometry(w, h, d).translate(x, y, z), color]);
    const square = (bottom, top, y, height, color) =>
        parts.push([
            new CylinderGeometry(top / Math.SQRT2, bottom / Math.SQRT2, height, 4)
                .rotateY(Math.PI / 4)
                .translate(0, y + height / 2, 0),
            color,
        ]);

    // D75–D77. Two stone steps, a moulded foot and a gently flared casting.
    square(0.63, 0.63, 0, 0.09, '#d1cfc5');
    square(0.57, 0.55, 0.09, 0.09, '#ede9dc');
    square(0.52, 0.52, 0.18, 0.07, trim);
    square(0.53, 0.45, 0.25, 0.05, red);
    square(0.47, 0.43, 0.3, 0.025, trim);
    square(0.42, 0.49, 0.325, 1.025, red);
    square(0.48, 0.48, 1, 0.013, trim);
    square(0.49, 0.49, 1.17, 0.013, trim);
    square(0.5, 0.58, 1.35, 0.067, trim);
    square(0.6, 0.6, 1.417, 0.02, red);
    square(0.6, 0.12, 1.437, 0.095, red);

    // Envelopes and raised monograms on all four sides.
    for (let side = 0; side < 4; side++) {
        const start = parts.length;
        block(0.105, 0.072, 0.012, 0, 1.265, 0.245, patina);
        for (const s of [-1, 1])
            parts.push([
                taperedRod([s * 0.05, 1.297, 0.252], [0, 1.26, 0.252], 0.004, 0.004),
                brass,
            ]);
        parts.push([
            new CylinderGeometry(0.049, 0.049, 0.014, 12)
                .rotateX(Math.PI / 2)
                .translate(0, 1.09, 0.239),
            patina,
        ]);
        for (const x of [-0.02, 0, 0.02]) block(0.006, 0.056, 0.006, x, 1.09, 0.248, brass);
        block(0.06, 0.007, 0.006, 0, 1.11, 0.248, brass);
        for (const [shape] of parts.slice(start)) shape.rotateY((side * Math.PI) / 2);
    }
    for (const s of [-1, 1]) {
        block(0.127, 0.1, 0.012, s * 0.143, 1.09, 0.239, patina);
        for (const y of [1.067, 1.09, 1.113])
            block(0.092, 0.005, 0.004, s * 0.143, y, 0.246, brass);
        block(0.012, 0.153, 0.012, s * 0.085, 1.578, 0, patina);
        parts.push([
            new CylinderGeometry(0.002, 0.018, 0.048, 6).translate(s * 0.085, 1.673, 0),
            brass,
        ]);
    }
    block(0.16, 0.055, 0.012, 0, 1.57, 0, patina);
    block(0.135, 0.025, 0.014, 0, 1.57, 0, brass);

    // Brass flap with a scalloped surround and a shield below.
    for (const x of [-0.081, 0, 0.081])
        parts.push([
            new CylinderGeometry(0.071, 0.071, 0.022, 12)
                .rotateX(Math.PI / 2)
                .translate(x, 0.87, 0.235),
            patina,
        ]);
    block(0.29, 0.089, 0.025, 0, 0.857, 0.246, patina);
    block(0.253, 0.059, 0.013, 0, 0.857, 0.264, brass);
    block(0.131, 0.105, 0.024, 0, 0.552, 0.224, patina);
    parts.push([
        new CylinderGeometry(0.072, 0.072, 0.024, 8)
            .rotateX(Math.PI / 2)
            .translate(0, 0.524, 0.224),
        patina,
    ]);
    for (const x of [-0.035, 0, 0.035])
        block(0.018, x === 0 ? 0.087 : 0.057, 0.01, x, 0.545, 0.24, brass);
    block(0.101, 0.011, 0.01, 0, 0.511, 0.24, brass);
    return parts;
}

// Estimated from 20261219_140111, 140119 and 140157. The older trees grow
// straight out of the paving. Yaw determines the direction of the lean.
const kioskTrees = [
    // x, z, yaw, scale, tilt
    [33, -75, 2.8, 1.48, 0.06],
    [42, -83, 1.2, 1.42, 0.08],
    [46, -90, 4, 1.32, 0.09],
    [64, -76, 0.18, 1.7, 0.17],
    [63.5, -82, -0.35, 1.58, 0.13],
    [63, -88, 0.4, 1.65, 0.14],
    [62.5, -94, -0.2, 1.5, 0.09],
];
export const frontTrees = [
    // D01. Parallel to the front, ending level with the cut by Bíró.
    [-16, -38.25, 1.8, 1.56, 0.08],
    [-10, -42.64, 4.2, 1.69, 0.1],
    [-1, -49.22, 2.5, 1.62, 0.06],
    [4.5, -53.24, 0.5, 1.72, 0.12],
    [10, -57.26, 3.6, 1.54, 0.1],
];

const matureTrees = [...kioskTrees, ...frontTrees];

/** @param {number[]} tree */
export function maturePose([x, z, yaw, scale, tilt]) {
    const pose = new Matrix4().makeRotationY(yaw).multiply(new Matrix4().makeRotationZ(tilt));
    return pose.scale(new Vector3(scale, scale, scale)).setPosition(x, -0.16, z);
}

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

function treePit(park) {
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
    ];
    if (park) {
        // D80. The dark rim shows through the joints between ochre bricks.
        const step = (2 * Math.PI) / sides;
        for (let i = 0; i < sides; i++) {
            parts.push([
                new RingGeometry(0.47, 0.55, 3, 1, i * step, step - 0.025)
                    .rotateX(-Math.PI / 2)
                    .translate(0, rim + 0.006, 0),
                i % 3 === 0 ? '#d2aa70' : '#e6c585',
            ]);
        }
    }
    return parts;
}

export function bareBranch(i) {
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
    return { joint, fork, twig, spur, point, y };
}

export function bareTreeParts() {
    /** @type {DetailPart[]} */
    const parts = [
        [taperedRod([0, 0.07, 0], [0.12, 2.8, 0.08], 0.18, 0.105, 8), bark],
        [taperedRod([0.12, 2.7, 0.08], [-0.19, 5.9, -0.13], 0.11, 0.024), bark],
    ];
    for (let i = 0; i < 7; i++) {
        const { joint, fork, twig, spur, point, y } = bareBranch(i);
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

function addInstances(scene, name, placements, geometry, material = detailMaterial) {
    const mesh = new InstancedMesh(geometry, material, placements.length);
    mesh.name = name;
    const matrix = new Matrix4();
    for (const [index, [x, z, angle = 0, scale = 1]] of placements.entries()) {
        matrix.makeRotationY(angle);
        if (scale !== 1) {
            matrix.scale(new Vector3(scale, scale, scale));
            mesh.setColorAt(index, matureTint);
        }
        matrix.setPosition(x, 0, z);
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
    const benchMaterial = detailMaterial.clone();
    benchMaterial.userData.snowRim = true;
    const bench = detailGeometry(benchParts());
    for (const square of squares) {
        addInstances(scene, 'Square benches', square.benches, bench, benchMaterial);
        addInstances(scene, 'Square lamps', square.lamps, detailGeometry(lampParts(square.park)));
        if (!square.trees.length) continue;
        // Only the northern park needs independent pit and trunk scales.
        // Keep the southern trees in their own batch for frustum culling.
        const pit = treePit(square.park);
        if (square.separatePits) {
            addInstances(scene, 'Tree pits', square.trees, detailGeometry(pit));
            const trunks = square.trees.map(([x, z, yaw, , height]) => [x, z, yaw, height]);
            addInstances(scene, 'Square trees', trunks, detailGeometry(bareTreeParts()));
        } else {
            addInstances(
                scene,
                'Square trees',
                square.trees,
                detailGeometry([...pit, ...bareTreeParts()]),
            );
        }
    }
    const trees = new InstancedMesh(
        detailGeometry(bareTreeParts()),
        detailMaterial,
        matureTrees.length,
    );
    trees.name = 'Square trees';
    for (const [i, tree] of matureTrees.entries()) {
        trees.setMatrixAt(i, maturePose(tree));
        if (i >= kioskTrees.length) trees.setColorAt(i, matureTint);
    }
    scene.add(trees);
}

export function createFurnitureCollisionCheck(data) {
    if (data.source_sha256 !== snapshot) return () => false;
    const radius = data.player_radius_m;
    const supports = squares.flatMap(({ lamps, trees }) => [
        ...lamps.map(([x, z]) => [x, z, (radius + lampRadius) ** 2]),
        ...trees.map(([x, z, , scale = 1]) => [x, z, (radius + treeRadius * scale) ** 2]),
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
        benches.some(([px, pz, cos, sin]) =>
            hitsRectangle(x - px, z - pz, cos, sin, benchWidth, benchDepth, radius),
        );
}
