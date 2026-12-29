import {
    BoxGeometry,
    ExtrudeGeometry,
    IcosahedronGeometry,
    LatheGeometry,
    OctahedronGeometry,
    Shape,
    Vector2,
} from 'three';
import { taperedRod } from '../kit/detail-mesh.js';

/** @import { DetailPart } from '../kit/detail-mesh.js' */

// Work in metres, facing local +Z. Bake each pose into the garden's existing batch.
export function sculpture() {
    /** @type {DetailPart[]} */
    const parts = [];
    function box(x, y, z, w, h, d, color, roll = 0) {
        parts.push([new BoxGeometry(w, h, d).rotateZ(roll).translate(x, y, z), color]);
    }
    function oval(x, y, z, w, h, d, color, roll = 0) {
        const shape =
            Math.max(w, h, d) < 0.08 ? new OctahedronGeometry() : new IcosahedronGeometry();
        shape.scale(w, h, d);
        parts.push([shape.rotateZ(roll).translate(x, y, z), color]);
    }
    function rod(from, to, bottom, top, color, sides = 5) {
        parts.push([taperedRod(from, to, bottom, top, sides), color]);
    }
    // Each child is placed once. Its primitives become part of the parent.
    function place(child, x, y, z, yaw = 0, scale = 1) {
        for (const [shape, color] of child.parts) {
            shape.scale(scale, scale, scale).rotateY(yaw).translate(x, y, z);
            parts.push([shape, color]);
        }
    }
    return { parts, box, oval, rod, place };
}

// Each pair is a radius and its height, from the foot to the rim.
export function turned(profile, sides = 10) {
    return new LatheGeometry(
        profile.map(([r, y]) => new Vector2(r, y)),
        sides,
    );
}

const bronze = '#415650';
const patina = '#58736a';
const dark = '#293b39';

function portrait(receding = false) {
    const head = sculpture();
    const { parts, oval, rod } = head;
    // Chin, jaw, cheekbones and forehead.
    parts.push([
        turned([
            [0, 0],
            [0.084, 0.024],
            [0.136, 0.12],
            [0.145, 0.22],
            [0.125, 0.31],
            [0, 0.36],
        ])
            .scale(1, 1, 1.14)
            .translate(0, 0, 0.04),
        bronze,
    ]);
    oval(0, 0.154, 0.202, 0.031, 0.055, 0.043, patina);
    oval(0, 0.072, 0.174, 0.041, 0.008, 0.014, dark);
    for (const s of [-1, 1]) {
        oval(s * 0.139, 0.15, 0.026, 0.029, 0.052, 0.033, bronze);
        oval(s * 0.061, 0.193, 0.182, 0.037, 0.008, 0.011, dark, s * 0.09);
        oval(s * 0.061, 0.214, 0.18, 0.054, 0.015, 0.016, patina, s * 0.13);
        oval(s * 0.118, 0.266, -0.01, 0.046, 0.102, 0.121, dark, s * 0.1);
        if (receding) oval(s * 0.042, 0.102, 0.185, 0.055, 0.021, 0.023, dark, -s * 0.32);
    }
    oval(0, 0.257, -0.042, 0.171, 0.143, 0.163, dark);
    oval(-0.01, 0.323, receding ? -0.009 : 0.052, 0.164, 0.093, 0.151, patina, -0.18);
    if (!receding) rod([-0.116, 0.274, 0.127], [0.077, 0.347, 0.11], 0.042, 0.056, bronze);
    return head;
}

export function bronzeBust(receding = false) {
    const bust = sculpture();
    const { parts, rod, oval, place } = bust;
    parts.push([
        turned(
            [
                [0.222, 0],
                [0.222, 0.048],
                [0.16, 0.075],
                [0.16, 0.13],
            ],
            8,
        ),
        dark,
    ]);
    parts.push([
        turned([
            [0.18, 0.065],
            [0.31, 0.16],
            [0.325, 0.218],
            [0.235, 0.3],
            [0.108, 0.355],
        ]).scale(1, 1, 0.63),
        bronze,
    ]);
    rod([0, 0.235, 0], [0, 0.45, 0.012], 0.142, 0.098, bronze, 8);
    for (const s of [-1, 1]) {
        oval(0.12 * s, 0.231, 0.131, 0.05, 0.136, 0.041, patina, -s * 0.42);
        rod([0.12 * s, 0.326, 0.083], [0.029 * s, 0.165, 0.185], 0.028, 0.014, dark);
    }
    place(portrait(receding), 0, 0.375, 0.038, receding ? -0.16 : 0.16);
    return bust;
}

// Frame 20261220_133129. The right hand holds the short lateral grip.
export function reaper() {
    const figure = sculpture();
    const { parts, rod, oval, box } = figure;
    const linen = '#ede9d9',
        fold = '#cecbb9';
    for (const s of [-1, 1]) {
        oval(0.23 * s, 0.06, 0.083, 0.118, 0.079, 0.186, fold);
        rod([0.206 * s, 0.07, 0], [0.129 * s, 0.91, 0], 0.177, 0.139, linen, 9);
        rod([0.264 * s, 0.079, 0.142], [0.16 * s, 0.88, 0.112], 0.032, 0.019, fold);
        rod([0.129 * s, 0.075, 0.146], [0.097 * s, 0.88, 0.107], 0.028, 0.017, fold);
    }
    parts.push([
        turned(
            [
                [0.293, 0.85],
                [0.236, 1.12],
                [0.263, 1.45],
                [0.15, 1.54],
            ],
            10,
        ).scale(1, 1, 0.73),
        linen,
    ]);
    // Open waistcoat, shirt collar and a slight forward stoop.
    for (const s of [-1, 1]) {
        oval(s * 0.152, 1.254, 0.121, 0.127, 0.327, 0.099, bronze, -s * 0.14);
        box(s * 0.11, 1.435, 0.19, 0.053, 0.139, 0.032, linen, -s * 0.43);
    }
    oval(0, 1.28, -0.117, 0.295, 0.32, 0.107, bronze);
    rod([0, 1.44, 0.04], [0, 1.604, 0.115], 0.104, 0.079, bronze);
    const head = portrait(true);
    head.parts.push(
        [
            turned(
                [
                    [0, 0.266],
                    [0.287, 0.266],
                    [0.277, 0.29],
                    [0.153, 0.299],
                    [0.123, 0.41],
                    [0, 0.423],
                ],
                14,
            ),
            patina,
        ],
        [
            turned(
                [
                    [0.157, 0.296],
                    [0.147, 0.335],
                ],
                14,
            ),
            dark,
        ],
    );
    for (const [shape, color] of head.parts) {
        parts.push([
            shape.scale(0.72, 0.72, 0.72).rotateX(0.33).rotateZ(-0.1).translate(0, 1.476, 0.154),
            color,
        ]);
    }
    const grip = [-0.44, 0.86, 0.339],
        end = [0.39, 1.276, 0.34];
    function sleeve(side, elbow, hand) {
        const shoulder = [side * 0.22, 1.396, 0.027];
        oval(...shoulder, 0.113, 0.117, 0.122, linen);
        rod(shoulder, elbow, 0.112, 0.084, linen, 7);
        oval(...elbow, 0.093, 0.094, 0.095, linen);
        const cuff = hand.map((v, i) => v + (elbow[i] - v) * 0.19);
        rod(elbow, cuff, 0.093, 0.069, linen, 7);
        rod(cuff, hand, 0.061, 0.044, fold);
        oval(...hand, 0.071, 0.083, 0.076, bronze);
    }
    sleeve(-1, [-0.35, 1.14, 0.13], grip);
    sleeve(1, [0.405, 1.164, 0.103], end);
    rod([-0.956, 0.112, 0.34], end, 0.019, 0.024, bronze, 7);
    rod([-0.264, 0.71, 0.34], grip, 0.018, 0.025, dark);
    // The blade curves out towards the viewer, just clear of the turf.
    const blade = new Shape();
    blade.moveTo(-0.978, -0.302);
    blade.quadraticCurveTo(-1.03, -0.904, -0.27, -1.067);
    blade.quadraticCurveTo(-0.865, -0.81, -0.868, -0.35);
    blade.closePath();
    const steel = new ExtrudeGeometry(blade, {
        depth: 0.023,
        bevelEnabled: false,
        curveSegments: 6,
    });
    parts.push([
        steel
            .rotateX(-Math.PI / 2)
            .rotateX(0.063)
            .translate(0, 0.102, 0),
        '#b1b8ae',
    ]);
    return figure;
}
