// The sleigh and Santa stand behind the north rail, estimated from D02–D04.
// Local X follows the rail towards the deer, positive Z points into the lawn.
import { ExtrudeGeometry, IcosahedronGeometry, Shape, Vector2 } from 'three';
import { diodeGeometry, wireGeometry } from '../kit/glow.js';
import { sculpture } from './garden-sculpture.js';

/** @import { GlowPart, Point } from '../kit/glow.js' */
const red = '#ae1530',
    white = '#f1eddd',
    gold = '#d3ac63',
    black = '#251e28';

/** @param {GlowPart[]} lights @param {Point[][]} paths */
function bulbs(lights, paths) {
    lights.push([diodeGeometry(paths, { spacing: 0.085, radius: 0.016 }), white, [2, 1.58, 0.91]]);
}

function sleigh() {
    const { parts, box, rod } = sculpture();
    /** @type {GlowPart[]} */
    const lights = [];
    // Two high ends and a low step into the seat.
    const rim = new Shape();
    rim.moveTo(-1.46, 1.58);
    rim.bezierCurveTo(-0.65, 1.34, -0.54, 1.75, 0.05, 1.22);
    rim.bezierCurveTo(0.6, 0.84, 0.7, 1.75, 1.42, 1.49);
    const edge = rim.getPoints(12);
    // Ends inside the thicker rim: level tops would flicker as the camera turns.
    const panel = new Shape(edge.map(({ x, y }) => new Vector2(x, y - 0.1)));
    panel.bezierCurveTo(1.34, 0.23, -1.03, 0.05, -1.46, 1.48);
    for (const { x, y } of edge.slice().reverse()) rim.lineTo(x, y - 0.21);
    for (const side of [-1, 1]) {
        const z = side * 0.61;
        const plate = (shape, depth) =>
            new ExtrudeGeometry(shape, { depth, bevelEnabled: false }).translate(
                0,
                0,
                z - depth / 2,
            );
        lights.push(
            [plate(panel, 0.085), '#85132a', [0.28, 0.006, 0.014]],
            [plate(rim, 0.116), white, [0.54, 0.47, 0.4]],
        );
        /** @type {Point[][]} */
        const runner = [
            [
                [-1.68, 0.06, z],
                [-1.38, 0.035, z],
                [1.25, 0.035, z],
            ],
        ];
        for (let i = 1; i <= 26; i++) {
            const a = i * 0.19,
                r = 0.24 - i * 0.006;
            runner[0].push([1.25 + r * Math.sin(a), 0.275 - r * Math.cos(a), z]);
        }
        for (const x of [-0.85, 0.85]) {
            rod([x, 0.04, z], [x, 0.87, z], 0.025, 0.025, gold);
            runner.push(
                Array.from({ length: 13 }, (_, i) => [
                    x + 0.44 * Math.cos((i * Math.PI) / 12),
                    0.04 + 0.25 * Math.sin((i * Math.PI) / 12),
                    z,
                ]),
            );
        }
        lights.push([wireGeometry(runner, 0.023), gold, [0.45, 0.28, 0.09]]);
        bulbs(lights, [...runner, edge.map(({ x, y }) => [x, y - 0.1, z + side * 0.065])]);
    }
    box(0, 0.64, 0, 1.85, 0.14, 1.22, red);
    box(-1.06, 1.04, 0, 0.13, 1.02, 1.18, red, 0.59);
    box(1.1, 1.02, 0, 0.14, 0.87, 1.18, red, -0.54);
    box(0.68, 0.89, 0, 0.64, 0.18, 1.16, red);
    for (const i of [1, 2]) {
        box(0.46, 0.24 * i, -1.28 + 0.27 * i, 0.66, 0.055, 0.27, gold);
        for (const x of [0.2, 0.72])
            rod([x, 0, -1.28 + 0.27 * i], [x, 0.24 * i, -1.28 + 0.27 * i], 0.024, 0.024, gold);
    }
    for (const [x, z, h] of [
        [-0.87, -0.24, 1.14],
        [-0.83, 0.29, 1.01],
        [-0.29, 0.15, 0.97],
    ]) {
        const ribbon = x === -0.29 ? red : gold;
        box(x, 0.71 + h / 2, z, 0.46, h, 0.46, ribbon === red ? gold : red);
        box(x, 0.71 + h / 2, z, 0.09, h + 0.01, 0.47, ribbon);
        box(x, 0.71 + h / 2, z, 0.47, h + 0.014, 0.09, ribbon);
        for (const s of [-1, 1]) box(x + s * 0.08, h + 0.76, z, 0.18, 0.06, 0.09, s * 0.46);
    }
    return { parts, lights };
}

function santa() {
    const { parts, box } = sculpture();
    box(0, 0.035, 0, 1.14, 0.07, 0.91, '#bdb5a5');
    /** @type {GlowPart[]} */
    const lights = [];
    const ball = (x, y, z, w, h, d, color, roll = 0) => {
        const shape = new IcosahedronGeometry(1, 1).scale(w, h, d).rotateZ(roll).translate(x, y, z);
        lights.push([
            shape,
            color,
            color === red ? [0.6, 0.012, 0.026] : color === white ? [0.71, 0.64, 0.5] : undefined,
        ]);
    };
    const skin = '#e1a478';
    for (const s of [-1, 1]) {
        ball(s * 0.19, 0.23, -0.07, 0.16, 0.17, 0.26, black);
        ball(s * 0.19, 0.51, 0, 0.16, 0.29, 0.16, red);
    }
    ball(-0.35, 1.55, 0.26, 0.44, 0.54, 0.39, gold, -0.45);
    ball(0, 1.11, 0, 0.51, 0.69, 0.41, red);
    ball(0, 0.99, 0, 0.535, 0.125, 0.433, black);
    box(0, 0.99, -0.437, 0.19, 0.14, 0.04, gold);
    ball(0, 1.82, 0, 0.34, 0.36, 0.32, skin);
    ball(0, 1.55, -0.24, 0.33, 0.34, 0.21, white);
    for (const s of [-1, 1]) {
        ball(s * 0.115, 1.88, -0.305, 0.029, 0.037, 0.024, black);
        ball(s * 0.105, 1.74, -0.37, 0.14, 0.066, 0.069, white, -s * 0.32);
        ball(s * 0.27, 1.72, -0.13, 0.095, 0.19, 0.15, white);
        ball(s * 0.41, 1.41, 0, 0.15, 0.31, 0.17, red, s === 1 ? 0.76 : -0.45);
    }
    ball(0, 1.81, -0.37, 0.075, 0.063, 0.074, skin);
    ball(0.61, 1.67, -0.09, 0.135, 0.31, 0.14, red, -0.22);
    ball(0.67, 1.9, -0.13, 0.15, 0.09, 0.15, white);
    ball(0.69, 2.04, -0.14, 0.12, 0.15, 0.108, red);
    ball(-0.46, 1.34, -0.21, 0.153, 0.14, 0.24, red);
    ball(-0.39, 1.39, -0.35, 0.14, 0.14, 0.09, white);
    ball(-0.32, 1.43, -0.42, 0.12, 0.13, 0.11, red);
    ball(0, 2.12, 0, 0.32, 0.29, 0.32, red);
    ball(-0.24, 2.25, 0, 0.31, 0.14, 0.16, red, 0.38);
    ball(-0.47, 2.11, 0, 0.115, 0.115, 0.115, white);
    for (const [y, w, d] of [
        [2, 0.36, 0.35],
        [0.68, 0.46, 0.36],
    ]) {
        ball(0, y, 0, w, 0.09, d, white);
        bulbs(lights, [
            Array.from({ length: 33 }, (_, i) => [
                w * Math.cos((i * Math.PI) / 16),
                y,
                d * Math.sin((i * Math.PI) / 16),
            ]),
        ]);
    }
    return { parts, lights };
}

export function lawnDecorations() {
    const angle = Math.atan2(26, -37);
    return [sleigh(), santa()].map(({ parts, lights }, i) => {
        const along = i ? 10 : 3.8,
            inside = i ? 1.45 : 1.78;
        return {
            parts,
            lights,
            angle,
            x: -29 + along * Math.cos(angle) - inside * Math.sin(angle),
            z: -32 + along * Math.sin(angle) + inside * Math.cos(angle),
        };
    });
}
