import {
    BoxGeometry,
    BufferGeometry,
    Color,
    CylinderGeometry,
    Float32BufferAttribute,
} from 'three';
import { detailMaterial, taperedRod } from '../kit/detail-mesh.js';

import { cakePorch } from './winter-fair-cake.js';

// Width and depth at the walls, excluding overhangs, shelves and the tow bar.
const sizes = {
    log: [2.8, 2.4],
    plank: [2.45, 2.3],
    tent: [2.5, 2.5],
    grill: [3.6, 2.5],
    trailer: [5.2, 2.3],
    cake: [3.1, 2.85],
    nativity: [2.5, 2.5],
};
const sides = [-1, 1];
const iron = 0x343134;
const oak = 0x895533;
const pine = 0xd9ae73;

class Body {
    /** @type {import('../kit/detail-mesh.js').DetailPart[]} */
    parts = [];
    anchors = { goods: [0, 0, 0], sign: [0, 0, 0], lights: /** @type {number[][]} */ ([]) };

    constructor(width, depth) {
        this.x = width / 2;
        this.z = depth / 2;
    }

    add(shape, colour) {
        this.parts.push([shape, colour]);
    }

    box(colour, x, y, z, w, h, d, angle = 0) {
        this.add(new BoxGeometry(w, h, d).rotateZ(angle).translate(x, y, z), colour);
    }

    rod(colour, start, end, radius = 0.015) {
        this.add(taperedRod(start, end, radius, radius, 4), colour);
    }

    // Convex face, counterclockwise from outside.
    face(colour, ...points) {
        const vertices = [];
        for (let i = 2; i < points.length; i++)
            vertices.push(...points[0], ...points[i - 1], ...points[i]);
        const geometry = new BufferGeometry();
        geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
        geometry.computeVertexNormals();
        this.add(geometry, colour);
    }

    shelf(y, z, width, depth, colour) {
        this.box(colour, 0, y - 0.025, z, width, 0.05, depth);
        this.anchors.goods = [0, y, z];
    }

    fascia(y, z, x = this.x) {
        this.anchors.sign = [0, y, z];
        this.anchors.lights = [
            [-x, y, z],
            [x, y, z],
        ];
    }
}

function door(b, centre, colour, side = 1, bottom = 0) {
    const x = side * b.x;
    b.box(iron, x, bottom + 0.97, centre, 0.025, 1.94, 0.8);
    b.box(colour, x + side * 0.017, bottom + 0.97, centre, 0.02, 1.9, 0.76);
    for (const s of sides)
        b.box(colour, x + side * 0.03, bottom + 0.97, centre + s * 0.36, 0.025, 1.89, 0.065);
    for (let i = 1; i < 14; i++)
        b.box(oak, x + side * 0.028, bottom + 0.02 + (i * 1.9) / 14, centre, 0.005, 0.009, 0.67);
    for (const y of [0.2, 0.97, 1.74])
        b.box(iron, x + side * 0.045, bottom + y, centre - 0.29, 0.02, 0.04, 0.22);
    b.box(iron, x + side * 0.063, bottom + 1, centre + 0.26, 0.075, 0.034, 0.14);
}

function gable(b, edge, peak, side, front, rear, cover, wood) {
    const { x, z } = b;
    const span = x + side,
        length = 2 * z + front + rear,
        rise = peak - edge;
    const pitch = Math.atan2(rise, span);
    const slope = Math.hypot(span, rise);
    const mid = (front - rear) / 2;
    for (const s of sides) {
        const angle = -s * pitch;
        b.box(cover, (s * span) / 2, (edge + peak) / 2 - 0.035, mid, slope, 0.065, length, angle);
        b.box(wood, s * (span - 0.028), edge - 0.08, mid, 0.055, 0.1, length - 0.015);
        for (const end of [z + front, -z - rear]) {
            b.box(wood, (s * span) / 2, (edge + peak) / 2 - 0.07, end, slope, 0.12, 0.05, angle);
        }
        for (const offset of [-0.65, 0, 0.65]) {
            b.box(
                cover,
                (s * span) / 2,
                (edge + peak) / 2,
                mid + offset,
                slope - 0.02,
                0.016,
                0.022,
                angle,
            );
        }
    }
    b.box(cover, 0, peak - 0.022, mid, 0.09, 0.044, length + 0.065);
    const high = peak - 0.053;
    for (const s of sides) {
        const wall = s * (z - 0.012);
        const h = high - (rise * x) / span;
        for (const plane of [wall, wall - s * 0.06]) {
            const a = plane === wall ? s * x : -s * x;
            b.face(
                wood,
                [-a, edge - 0.055, plane],
                [a, edge - 0.055, plane],
                [a, h, plane],
                [0, high, plane],
                [-a, h, plane],
            );
        }
        b.box(wood, 0, edge - 0.035, wall, 2 * x, 0.08, 0.145);
        for (let i = 1; i <= 4; i++) {
            const v = i * 0.1;
            b.box(
                oak,
                0,
                edge + v,
                wall + s * 0.002,
                (2 * (rise - v - 0.066) * span) / rise,
                0.009,
                0.006,
            );
        }
    }
    b.fascia(edge + 0.09, z + front + 0.032, span);
    b.anchors.lights = [
        [-span, edge - 0.08, z + front + 0.04],
        [0, peak - 0.08, z + front + 0.04],
        [span, edge - 0.08, z + front + 0.04],
    ];
}

function hut(b, type, variant, colours) {
    const { x, z } = b;
    const log = type === 'log',
        cake = type === 'cake';
    const wood = colours.wall ?? (log ? 0xcc995e : cake ? 0x76442f : 0xdbb27b);
    const roof =
        colours.roof ??
        (log ? (variant === 'grey' ? 0x979798 : 0xb54e70) : cake ? 0x52786b : 0xc0bebb);
    const [edge, peak, side, front, rear] = log
        ? [2.14, 2.79, 0.12, 0.48, 0.1]
        : cake
          ? [2.08, 2.68, 0.18, 0.16, 0.12]
          : [2.12, 2.7, 0.14, 0.3, 0.12];
    const opening = log ? 1.85 : cake ? 1.95 : 1.7;
    const sill = log ? 0.93 : cake ? 0.98 : 0.92;
    const porch = cake ? 1.05 : 0;
    const wall = z - porch;
    const trim = cake ? 0x532f24 : log ? 0xab753f : pine;
    gable(b, edge, peak, side, front, rear, roof, trim);
    b.box(oak, 0, 0.03, 0, 2 * x, 0.06, 2 * z);
    // A recessed liner closes the narrow joints between courses.
    const count = log ? 19 : 17;
    const step = (edge - 0.06) / count;
    function boards(cx, cz, w, d, low, high) {
        const across = w > d;
        const interlock = log && (!across || cx !== 0 || cz < 0);
        b.box(trim, cx, (high + low) / 2, cz, across ? w : 0.045, high - low, across ? 0.045 : d);
        for (let i = 0; i <= count; i++) {
            const start = 0.06 + (i - (log && !across ? 0.5 : 0)) * step;
            const bottom = Math.max(low, start),
                top = Math.min(high, start + step - 0.005);
            if (top <= bottom) continue;
            const stain = new Color(wood).multiplyScalar(0.89 + 0.032 * ((i * 5) % 7));
            const y = (top + bottom) / 2;
            const end = interlock ? (i % 2 ? 0.052 : 0.07) : 0;
            if (across) {
                const dir = Math.sign(cx);
                b.box(
                    stain,
                    cx + (dir * end) / 2,
                    y,
                    cz,
                    w + (dir ? 1 : 2) * end,
                    top - bottom,
                    0.068,
                );
                if (interlock)
                    for (const s of dir ? [dir] : sides) {
                        const u = s * (x + end + 0.003);
                        b.face(
                            oak,
                            [u, bottom, cz + s * 0.034],
                            [u, bottom, cz - s * 0.034],
                            [u, top, cz - s * 0.034],
                            [u, top, cz + s * 0.034],
                        );
                    }
            } else {
                b.box(stain, cx, y, cz, 0.068, top - bottom, d + 2 * end);
                if (interlock)
                    for (const s of sides) {
                        const v = s * (z + end + 0.003);
                        b.face(
                            oak,
                            [cx - s * 0.034, bottom, v],
                            [cx + s * 0.034, bottom, v],
                            [cx + s * 0.034, top, v],
                            [cx - s * 0.034, top, v],
                        );
                    }
            }
        }
    }
    boards(0, -z + 0.034, 2 * x, 0, 0.06, edge);
    for (const s of sides) {
        if (type === 'plank' && s === 1) {
            // Narrow second hatch between the door and the front post.
            const centre = z - 0.48;
            const left = centre - 0.36;
            boards(x - 0.034, (left - z) / 2, 0, z + left, 0.06, edge);
            boards(x - 0.034, centre, 0, 0.72, 0.06, sill);
            boards(x - 0.034, centre, 0, 0.72, 1.88, edge);
            boards(x - 0.034, z - 0.06, 0, 0.12, 0.06, edge);
            for (const t of sides) {
                b.box(trim, x - 0.03, 1.07, centre + t * 0.36, 0.091, 2.1, 0.064);
                b.rod(iron, [x, 1.57, centre + t * 0.336], [x + 0.37, 1.947, centre + t * 0.336]);
            }
            b.box(wood, x + 0.19, 1.93, centre, 0.44, 0.05, 0.8, 0.09);
            b.box(wood, x, 0.57, centre, 0.046, 0.68, 0.69);
            b.box(trim, x, 0.9, centre, 0.105, 0.04, 0.76);
        } else boards(s * (x - 0.034), -porch / 2, 0, 2 * z - porch, 0.06, edge);
        if (!log)
            for (const end of new Set([-z, wall, z])) {
                b.box(
                    trim,
                    s * (x - 0.038),
                    edge / 2,
                    end - Math.sign(end) * 0.038,
                    0.09,
                    edge,
                    0.09,
                );
            }
        boards((s * (x + opening / 2)) / 2, wall - 0.034, x - opening / 2, 0, 0.06, edge);
        b.box(trim, (s * opening) / 2, 1.43, wall, 0.073, 1.08, 0.115);
    }
    boards(0, wall - 0.035, opening, 0, 0.06, sill);
    boards(0, wall - 0.035, opening, 0, 1.9, edge);
    b.box(trim, 0, 1.91, wall, opening + 0.16, 0.095, 0.16);
    door(b, -z + (cake ? 0.61 : 0.88), wood);
    if (cake) return cakePorch(b, trim);
    const projection = log ? 0.52 : 0.38;
    const width = log ? 1.95 : 1.7;
    b.shelf(sill, z + projection / 2 - 0.05, width, projection + 0.1, wood);
    for (const s of sides) {
        const end = s * (width / 2 - 0.035);
        b.rod(
            iron,
            [end, log ? 1.68 : 0.56, z - 0.02],
            [end, sill - 0.025, z + projection - 0.03],
            0.012,
        );
    }
    if (!log) {
        b.box(trim, 0, (edge + peak) / 2 - 0.06, -z, 0.08, peak - edge - 0.025, 0.09);
        for (const s of sides) b.box(oak, s * (x - 0.22), 0.032, 0, 0.1, 0.064, 2 * z + 0.1);
    }
}

function tent(b, nativity, colours) {
    const { x, z } = b;
    const cloth = colours.roof ?? 0xede9da,
        wall = colours.wall ?? 0xa87e4e;
    b.box(nativity ? 0xbd9955 : oak, 0, 0.045, 0, 2 * x, 0.09, 2 * z);
    b.box(wall, 0, 1.08, -z + 0.05, 2 * x - 0.05, 2.04, 0.026);
    for (const s of sides) {
        b.box(wall, s * (x - 0.05), 1.08, 0, 0.026, 2.04, 2 * z - 0.05);
        for (const t of sides) {
            b.box(pine, s * (x - 0.038), 1.05, t * (z - 0.038), 0.075, 2.1, 0.075);
            b.box(
                pine,
                s * (x - 0.21),
                1.875,
                t * (z - 0.038),
                0.52,
                0.065,
                0.067,
                (s * Math.PI) / 4,
            );
        }
        b.box(pine, 0, 2.068, s * (z - 0.039), 2 * x - 0.13, 0.086, 0.071);
        b.box(pine, s * (x - 0.45), 1.06, -z + 0.025, 0.065, 2.08, 0.05);
        for (const y of [0.15, 0.95, 1.36, 2.04])
            b.box(pine, s * (x - 0.019), y, 0, 0.045, 0.063, 2 * z - 0.13);
        b.box(pine, 0, 2.088, s * z, 2 * x + 0.135, 0.022, 0.13);
        b.box(pine, s * x, 2.087, 0, 0.13, 0.022, 2 * z - 0.13);
        b.box(cloth, 0, 2.05, s * (z + 0.067), 2 * x + 0.16, 0.1, 0.026);
        b.box(cloth, s * (x + 0.067), 2.05, 0, 0.026, 0.1, 2 * z + 0.11);
    }
    for (const y of [0.15, 0.95, 1.36, 2.04])
        b.box(pine, 0, y, -z + 0.018, 2 * x - 0.14, 0.06, 0.042);
    const a = x + 0.08,
        d = z + 0.08;
    const corners = [
        [-a, 2.1, d],
        [a, 2.1, d],
        [a, 2.1, -d],
        [-a, 2.1, -d],
    ];
    for (const [i, start] of corners.entries()) {
        const end = corners[(i + 1) % 4],
            tip = [0, 2.8, 0];
        b.face(cloth, start, end, tip);
        b.face(cloth, tip, end, start);
        b.rod(cloth, start, tip, 0.009);
    }
    b.fascia(2.04, d + 0.01, a);
    if (!nativity) {
        b.box(0xeac653, 0, 0.46, z - 0.045, 2 * x - 0.15, 0.82, 0.055);
        b.shelf(0.9, z + 0.01, 2 * x - 0.16, 0.48, pine);
        return;
    }
    b.anchors.goods = [0, 0.09, 0];
    for (const s of sides) {
        b.box(pine, s * 0.795, 1.045, z - 0.045, 0.07, 2.09, 0.08);
        for (let i = 0; i < 3; i++)
            b.box(pine, s * (0.89 + i * 0.11), 0.5, z - 0.026, 0.078, 0.94, 0.05);
        for (const y of [0.18, 0.83]) b.box(0x346848, s * 0.73, y, z + 0.015, 0.18, 0.048, 0.025);
    }
    for (const y of [0.18, 0.83]) b.box(oak, 0, y, z - 0.075, 2 * x - 0.16, 0.07, 0.056);
    for (let i = -5; i <= 5; i++) {
        const u = i * 0.136;
        b.box(pine, u, 0.5, z - 0.025, 0.084, 0.94, 0.05);
        const left = [u - 0.042, 0.97, z],
            right = [u + 0.042, 0.97, z],
            tip = [u, 1.05, z];
        const back = (p) => [p[0], p[1], z - 0.05];
        b.face(pine, left, right, tip);
        b.face(pine, back(tip), back(right), back(left));
        b.face(pine, left, tip, back(tip), back(left));
        b.face(pine, tip, right, back(right), back(tip));
    }
}

function grill(b, colours) {
    const { x, z } = b;
    const red = colours.wall ?? 0xb02127,
        fold = 0x721d26;
    b.box(iron, 0, 0.03, 0, 2 * x, 0.06, 2 * z);
    b.box(fold, 0, 1.37, -z + 0.06, 2 * x - 0.12, 1.96, 0.03);
    b.box(red, 0, 1.27, -z + 0.025, 2 * x, 2.54, 0.05);
    b.box(fold, -x + 0.65, 1.27, -z, 0.045, 2.54, 0.022);
    b.box(red, 0, 0.48, z - 0.03, 2 * x, 0.96, 0.06);
    b.box(colours.roof ?? red, 0, 2.595, 0.035, 2 * x + 0.1, 0.11, 2 * z + 0.17);
    b.box(red, 0, 2.275, z + 0.085, 2 * x + 0.094, 0.56, 0.06);
    for (const s of sides) {
        b.box(red, s * (x - 0.029), 1.275, 0, 0.052, 2.55, 2 * z - 0.09);
        b.box(fold, s * (x - 0.07), 1.28, z - 0.075, 0.11, 2.56, 0.12);
        for (let i = 0; i < 4; i++) {
            b.box(
                i % 2 ? fold : red,
                s * (x - 0.15 - i * 0.044),
                1.47,
                z - 0.052 - 0.003 * i,
                0.057,
                1.1,
                0.071,
                -s * 0.14,
            );
        }
        b.box(0xf2c14f, 0, 2.275 + s * 0.23, z + 0.116, 2 * x - 0.05, 0.016, 0.01);
    }
    for (let i = -5; i <= 5; i++) {
        b.box(fold, i * 0.3, 0.47, z + 0.003, 0.014, 0.94, 0.012);
        b.box(fold, i * 0.3, 1.26, -z - 0.003, 0.018, 2.52, 0.01);
    }
    b.box(0x254581, -x + 0.165, 1.45, z - 0.013, 0.14, 1.15, 0.065, 0.14);
    b.box(0xf2c14f, -x + 0.165, 1.45, z - 0.013, 0.16, 0.055, 0.075);
    b.shelf(0.98, z + 0.02, 2.8, 0.46, iron);
    b.fascia(2.27, z + 0.13);
}

function wheel(b, x, y, z, r) {
    for (const [radius, depth, colour] of [
        [r, 0.16, 0x171619],
        [r * 0.61, 0.17, 0xb6b7ae],
        [r * 0.33, 0.18, iron],
        [r * 0.18, 0.19, 0xaea9a2],
    ]) {
        b.add(
            new CylinderGeometry(radius, radius, depth, 12).rotateX(Math.PI / 2).translate(x, y, z),
            colour,
        );
    }
}

function trailer(b, colours) {
    const { x, z } = b;
    const skin = colours.wall ?? 0x20222a,
        metal = 0xb6b7ae,
        cream = 0xf3e6cd;
    b.box(iron, 0, 0.51, 0, 2 * x - 0.14, 0.25, 2 * z - 0.32);
    b.box(cream, 0, 0.65, 0, 2 * x - 0.04, 0.05, 2 * z - 0.04);
    b.box(colours.roof ?? skin, 0, 2.79, 0, 2 * x + 0.06, 0.12, 2 * z + 0.06);
    b.box(skin, 0, 1.655, -z + 0.034, 2 * x, 2.17, 0.068);
    b.box(skin, 0, 0.84, z - 0.034, 2 * x, 0.54, 0.068);
    b.box(skin, 0, 2.49, z - 0.034, 2 * x, 0.5, 0.068);
    for (const s of sides) {
        b.box(skin, s * (x - 0.035), 1.53, 0, 0.07, 2.46, 2 * z - 0.09);
        b.box(skin, (s * (x + 1.325)) / 2, 1.675, z - 0.034, x - 1.325, 1.13, 0.068);
        b.box(metal, (s * x) / 2, 1.65, -z, 0.018, 2.16, 0.012);
        b.box(metal, 0, 2.74, s * z, 2 * x + 0.02, 0.035, 0.034);
        for (const t of sides) {
            const width = x - 0.76;
            b.box(skin, t * (x - width / 2), 0.435, s * (z - 0.036), width, 0.27, 0.072);
            b.box(metal, t * (x - width / 2), 0.31, s * z, width, 0.022, 0.02);
            b.box(0xff921e, t * (x - 0.46), 0.42, s * z, 0.115, 0.055, 0.025);
            b.box(metal, t * x, 1.53, s * z, 0.038, 2.46, 0.046);
            b.rod(
                metal,
                [t * (x - 0.29), 0.42, s * (z - 0.23)],
                [t * (x - 0.14), 0.021, s * (z - 0.23)],
                0.025,
            );
            b.box(iron, t * (x - 0.14), 0.018, s * (z - 0.23), 0.12, 0.036, 0.12);
            wheel(b, t * 0.33, 0.29, s * (z - 0.05), 0.29);
            b.box(metal, t * 0.69, 0.5, s * (z + 0.008), 0.03, 0.45, 0.032, -t * 0.4);
        }
        b.box(metal, 0, 0.705, s * (z + 0.008), 1.22, 0.03, 0.032);
        b.rod(metal, [x - 0.1, 0.39, s * 0.68], [x + 1.04, 0.37, 0], 0.055);
        b.rod(metal, [s * 1.29, 1.54, z], [s * 1.29, 2.27, z + 0.86], 0.019);
        for (let i = 0; i < 3; i++) {
            b.box(cream, s * (0.85 + i * 0.23), 1.68, z - 0.016, 0.027, 1.14, 0.04);
            b.box(cream, s * 1.083, 1.4 + i * 0.27, z - 0.016, 0.47, 0.024, 0.038);
        }
    }
    b.box(metal, x + 1.02, 0.38, 0, 0.26, 0.095, 0.12);
    b.box(metal, x + 0.93, 0.3, 0, 0.05, 0.4, 0.05);
    wheel(b, x + 0.93, 0.1, 0, 0.1);
    b.box(cream, 0, 1.68, -z + 0.078, 2 * x - 0.17, 2.03, 0.035);
    door(b, 0, skin, -1, 0.65);
    b.box(metal, 0, 2.28, z + 0.46, 2.76, 0.06, 0.98);
    b.shelf(1.12, z, 2.72, 0.42, metal);
    b.fascia(2.51, z + 0.01);
    b.anchors.lights = [
        [-1.38, 2.25, z + 0.96],
        [1.38, 2.25, z + 0.96],
    ];
}

/**
 * Ground-centred local metres, looking out toward +Z. Transform each batch
 * before merging by material. Anchors are local XYZ points, lights a path.
 * For the nativity the display point is on the floor inside the gate.
 * Pass all parts through detailGeometry once per stretch.
 * @param {({type: keyof typeof sizes, size?: {width:number,depth:number}} | {body: keyof typeof sizes,width:number,depth:number}) & {variant?: string, colours?: {wall?:number, roof?:number}}} entry
 */
export function buildFairBody(entry) {
    const { variant, colours = {} } = entry;
    const type = 'type' in entry ? entry.type : entry.body;
    const size = 'type' in entry ? entry.size : entry;
    const [width, depth] = sizes[type];
    const b = new Body(size?.width ?? width, size?.depth ?? depth);
    if (type === 'tent' || type === 'nativity') tent(b, type === 'nativity', colours);
    else if (type === 'trailer') trailer(b, colours);
    else if (type === 'grill') grill(b, colours);
    else hut(b, type, variant, colours);
    return { material: detailMaterial, parts: b.parts, anchors: b.anchors };
}
