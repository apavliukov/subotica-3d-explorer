import {
    CylinderGeometry,
    IcosahedronGeometry,
    OctahedronGeometry,
    PlaneGeometry,
    RingGeometry,
    Shape,
    ShapeGeometry,
} from 'three';
import { sculpture, turned } from './garden-sculpture.js';

// OSM node 11799600576. Proportions estimated from the Subotica column on
// Wikimedia Commons. The top ray is about six adult heights above the paving.
const sandstone = '#d7b888',
    edge = '#efdbb6',
    shade = '#b59970';
const marble = '#f5eee1',
    iron = '#353331',
    gold = '#f7b736';

function robes(color, angel = false) {
    const figure = sculpture();
    const { parts, oval, rod } = figure;
    parts.push([
        turned(
            [
                [0.262, 0],
                [0.177, 0.66],
                [0.212, 0.89],
                [0.158, 1.04],
                [0.214, 1.32],
                [0.087, 1.419],
            ],
            8,
        ).scale(1, 1, 0.81),
        color,
    ]);
    rod([0, 1.35, 0], [0, 1.54, 0.017], 0.097, 0.066, color);
    oval(0, 1.56, 0.05, 0.128, 0.166, 0.144, color);
    oval(0, 1.61, -0.008, 0.141, 0.146, 0.143, color);
    oval(0, 1.554, 0.182, 0.029, 0.045, 0.033, color);
    for (const s of [-1, 1]) {
        rod(
            [s * 0.137, 0.02, 0.164],
            [s * 0.05, 0.937, 0.153],
            0.068,
            0.043,
            color === marble ? '#e1d6c4' : edge,
        );
        const elbow = [s * 0.286, 1.033, 0.098],
            hand = [s * 0.033, 1.217 + s * 0.056, 0.223];
        rod([s * 0.157, 1.32, 0], elbow, 0.106, 0.074, color);
        rod(elbow, hand, 0.078, 0.05, color);
        oval(...hand, 0.058, 0.071, 0.051, color);
        if (angel) {
            oval(s * 0.232, 1.274, -0.255, 0.161, 0.57, 0.182, edge, -s * 0.42);
            for (let i = 0; i < 3; i++) {
                rod(
                    [s * (0.165 + 0.083 * i), 0.73 + 0.081 * i, -0.28],
                    [s * (0.315 + 0.043 * i), 1.52, -0.232],
                    0.018,
                    0.081,
                    sandstone,
                );
            }
        }
    }
    return figure;
}

function pedestal(base) {
    const { box, place } = base;
    box(0, 0.52, 0, 3.52, 1.04, 2.65, sandstone);
    box(0, 1.063, 0, 3.75, 0.122, 2.82, edge);
    box(0, 1.952, 0, 2.72, 1.69, 2.52, sandstone);
    box(0, 2.808, 0, 3.61, 0.131, 2.73, shade);
    box(0, 2.936, 0, 3.91, 0.129, 2.92, edge);
    for (let i = 0; i < 4; i++) {
        const panel = sculpture();
        panel.box(0, 1.938, 0, 1.86, 1.575, 0.072, edge);
        panel.box(0, 1.938, 0.04, 1.736, 1.465, 0.041, i === 0 ? '#e3c7bb' : '#ded2bd');
        // Suggest lines of lettering without inventing an inscription.
        for (let j = 0; j < 12; j++) {
            const width = [0.76, 1.31, 1.47, 1.19][j % 4];
            panel.parts.push([
                new PlaneGeometry(width, 0.018).translate(
                    0,
                    2.49 - j * 0.093 - Math.floor(j / 4) * 0.046,
                    0.064,
                ),
                shade,
            ]);
        }
        const angle = (i * Math.PI) / 2;
        place(panel, 1.65 * Math.sin(angle), 0, 1.26 * Math.cos(angle), angle);
    }
    // A shell below the cornice and four scrolls at the panel corners.
    for (let i = -2; i <= 2; i++) {
        base.oval(i * 0.096, 2.712, 1.348, 0.056, 0.158, 0.079, edge, -i * 0.49);
    }
    for (const side of [-1, 1]) {
        box(side * 1.44, 1.984, 0, 0.406, 1.67, 2.46, sandstone);
        for (const face of [-1, 1]) {
            const z = face * 1.115;
            box(side * 1.546, 2.612, z, 0.478, 0.321, 0.36, edge);
            box(side * 1.58, 1.687, z, 0.39, 0.702, 0.315, sandstone, side * 0.39);
            base.parts.push([
                new CylinderGeometry(0.272, 0.272, 0.36, 12)
                    .rotateX(Math.PI / 2)
                    .translate(side * 1.69, 1.407, z),
                edge,
            ]);
            const scroll = sculpture();
            for (const r of [0.093, 0.183]) {
                scroll.parts.push([new RingGeometry(r - 0.025, r, 14, 1, 0.37, 5.84), shade]);
            }
            scroll.oval(0, 0, 0, 0.062, 0.062, 0.033, sandstone);
            place(scroll, side * 1.69, 1.407, face * 1.297, face === 1 ? 0 : Math.PI);
            base.oval(side * 1.58, 2.623, face * 1.3, 0.137, 0.137, 0.086, sandstone);
        }
        box(side * 1.215, 0.468, 2.26, 0.39, 0.936, 2.01, sandstone);
        box(side * 1.217, 0.497, 3.267, 0.293, 0.746, 0.032, edge);
        box(side * 1.217, 0.497, 3.285, 0.241, 0.688, 0.021, sandstone);
        box(side * 0.827, 0.476, 1.374, 0.116, 0.951, 0.149, edge);
        box(side * 1.215, 0.957, 2.261, 0.467, 0.099, 2.089, edge);
    }
}

function pylon(base) {
    const { parts, box, place } = base;
    box(0, 3.11, 0, 2.15, 0.22, 2.15, sandstone);
    box(0, 3.257, 0, 2.03, 0.104, 2.03, edge);
    const width = (y) => 0.945 - (y - 3.3) * 0.088;
    const shaft = new CylinderGeometry(
        width(7.66) * Math.SQRT2,
        width(3.3) * Math.SQRT2,
        4.36,
        4,
        1,
        true,
        Math.PI / 4,
    ).toNonIndexed();
    shaft.computeVertexNormals();
    parts.push([shaft.translate(0, 5.48, 0), sandstone]);
    for (const y of [4.51, 5.739, 6.889]) {
        const w = width(y) * 2;
        box(0, y, 0, w + 0.118, 0.148, w + 0.118, edge);
        box(0, y - 0.058, 0, w + 0.135, 0.037, w + 0.135, shade);
    }
    for (let i = 0; i < 4; i++) {
        const relief = sculpture();
        for (const s of [-1, 1]) {
            relief.oval(s * 0.223, 5.38, 0.765, 0.298, 0.154, 0.104, edge, s * 0.524);
            relief.oval(s * 0.277, 5.189, 0.774, 0.242, 0.109, 0.106, sandstone, s * 0.393);
            relief.oval(s * 0.129, 6.267, 0.688, 0.193, 0.079, 0.067, edge, s * 0.574);
        }
        relief.oval(0, 5.26, 0.81, 0.136, 0.221, 0.124, edge);
        place(relief, 0, 0, 0, (i * Math.PI) / 2);
    }
    for (const side of [-1, 1]) {
        box(side * 1.517, 3.056, 0, 0.62, 0.112, 0.66, sandstone);
        place(robes(sandstone, true), side * 1.517, 3.107, 0, side * 0.887);
    }
    box(0, 3.062, 1.193, 0.686, 0.124, 0.567, edge);
    parts.push([
        new IcosahedronGeometry(1, 1).scale(0.317, 0.323, 0.317).translate(0, 3.36, 1.214),
        marble,
    ]);
    place(robes(marble), 0, 3.593, 1.226, 0, 0.874);
    place(robes(edge), 0, 2.997, -1.199, Math.PI);
}

function crown(base) {
    const { box, rod, oval, place } = base;
    for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5;
        oval(
            0.603 * Math.sin(a),
            7.739 + 0.088 * Math.sin(3 * a),
            0.585 * Math.cos(a),
            0.387,
            0.342,
            0.382,
            marble,
        );
    }
    oval(0, 8.068, 0, 0.98, 0.613, 0.755, '#dfd9cc');
    oval(0, 8.164, 0.414, 0.411, 0.419, 0.432, marble);
    for (const s of [-1, 1]) {
        place(robes(marble), s * 0.413, 7.892, 0.123, -s * 0.259, 0.678);
        oval(s * 0.493, 8.139, 0.361, 0.175, 0.342, 0.226, marble, -s * 0.361);
    }
    box(-0.817, 8.75, 0, 0.082, 1.176, 0.089, shade, 0.41);
    box(-0.93, 9.011, 0, 0.701, 0.093, 0.091, edge, 0.41);
    rod([0.553, 8.377, 0.171], [0.863, 9.118, 0.171], 0.021, 0.018, gold);
    rod([0, 8.362, 0], [0, 9.655, 0], 0.041, 0.035, gold);
    oval(0, 9.65, 0, 0.208, 0.2, 0.103, gold);
    for (let i = 0; i < 32; i++) {
        const a = (i * Math.PI) / 16;
        const r = i % 2 ? 0.577 : 0.85;
        rod(
            [0.135 * Math.sin(a), 9.65 + 0.135 * Math.cos(a), 0],
            [r * Math.sin(a), 9.65 + r * Math.cos(a), 0],
            0.039,
            0.003,
            i % 2 ? '#ec9327' : gold,
            3,
        );
    }
}

function flowerBed(base, radius) {
    const { parts, rod, oval } = base;
    const start = 0.364,
        arc = 2 * (Math.PI - start),
        r = radius - 0.116;
    parts.push(
        [
            new CylinderGeometry(radius, radius, 0.179, 36, 1, true, start, arc).translate(
                0,
                0.0895,
                0,
            ),
            '#9f988b',
        ],
        [
            new RingGeometry(radius - 0.234, radius, 36, 1, start - Math.PI / 2, arc)
                .rotateX(-Math.PI / 2)
                .translate(0, 0.179, 0),
            '#cec4ac',
        ],
    );
    // Keep soil behind the wing walls. The front recess is paved.
    const soil = new Shape();
    soil.moveTo(1.215, -1.26);
    for (let i = 0; i <= 36; i++) {
        const a = start + (arc * i) / 36;
        soil.lineTo((radius - 0.195) * Math.sin(a), -(radius - 0.195) * Math.cos(a));
    }
    soil.lineTo(-1.215, -1.26);
    parts.push([new ShapeGeometry(soil).rotateX(-Math.PI / 2).translate(0, 0.135, 0), '#515932']);
    for (let i = 0; i <= 18; i++) {
        const a = start + (arc * i) / 18,
            x = r * Math.sin(a),
            z = r * Math.cos(a);
        rod([x, 0.175, z], [x, 0.671, z], 0.048, 0.036, iron);
        oval(x, 0.681, z, 0.072, 0.076, 0.072, iron);
        if (i === 18) break;
        const b = a + arc / 18;
        for (const y of [0.347, 0.624])
            rod([x, y, z], [r * Math.sin(b), y, r * Math.cos(b)], 0.019, 0.019, iron, 4);
        for (let j = 0; j < 2; j++) {
            const angle = a + ((j + 0.5) * arc) / 36;

            if (i !== 0 && i !== 17) {
                const shrub = new OctahedronGeometry()
                    .scale(0.377, 0.226, 0.565)
                    .translate(0, 0.14, 2.742)
                    .rotateY(angle);
                parts.push([shrub, i % 2 ? '#61703a' : '#536836']);
            }
            const bloom = new OctahedronGeometry()
                .scale(0.281, 0.123, 0.208)
                .translate(0, 0.25 + 0.046 * Math.cos(i * 4), 3.113)
                .rotateY(angle);
            parts.push([bloom, ['#a7394e', '#d28265', '#bd4056'][(i + j) % 3]]);
        }
    }
}

export function holyTrinity(radius) {
    const base = sculpture();
    flowerBed(base, radius);
    pedestal(base);
    pylon(base);
    crown(base);
    return base;
}
