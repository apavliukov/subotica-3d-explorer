import { createClay } from './clay.mjs';

/** @import { Figure } from './library-atlantes.mjs' */

// The gilded eagle between the atlantes, after field photo 20261219_134204:
// wings spread under the slab, the head in profile and the claws over the
// edge of the bracket that library-ornament.js draws. Metres across from the door axis, up, and out.

const gilding = '#c08f35';

const mix = (a, b, t) => a + (b - a) * t;

// Overlapping scales on the breast and shaggy thighs.
function plumage(x, y, z) {
    const row = 34 * y + 3 * Math.sin(5 * x);
    const scales =
        Math.abs(Math.sin(row)) *
        Math.abs(Math.sin(28 * x + 9 * z + 1.6 * Math.floor(row / Math.PI)));
    return 0.026 * (scales - 0.35);
}

function carveWing({ limb, ball }, side) {
    ball([side * 0.36, 4.35, 0.2], [0.14, 0.085, 0.11], 0.02);
    // The leading edge rises to the tip under the slab.
    limb(
        [
            [side * 0.16, 4.28, 0.2, 0.08],
            [side * 0.38, 4.36, 0.17, 0.07],
            [side * 0.64, 4.4, 0.13, 0.05],
            [side * 0.9, 4.6, 0.1, 0.03],
        ],
        0.02,
    );
    // Long flight feathers fan out from it, with two rows of coverts above.
    for (let feather = 0; feather < 12; feather++) {
        const t = feather / 11;
        const root = [mix(0.2, 0.84, t), mix(4.24, 4.5, t * t)];
        const tip = [mix(0.21, 0.92, t ** 0.8), mix(3.9, 4.42, t ** 1.7)];
        const lift = feather % 2 ? 0.018 : 0;
        limb(
            [
                [side * root[0], root[1], 0.11 + lift, 0.036],
                [side * mix(root[0], tip[0], 0.6), mix(root[1], tip[1], 0.6), 0.12 + lift, 0.048],
                [side * tip[0], tip[1], 0.1 + lift, 0.042],
            ],
            0.004,
        );
    }
    for (let row = 0; row < 2; row++) {
        for (let covert = 0; covert < 7; covert++) {
            const t = (covert + 0.5 * row) / 7;
            const x = mix(0.2, 0.74, t);
            const y = mix(4.18, 4.42, t * t) - row * 0.09;
            limb(
                [
                    [side * x, y + 0.04, 0.17 - row * 0.02, 0.04],
                    [side * (x + 0.02), y - 0.05, 0.18 - row * 0.02, 0.034],
                ],
                0.004,
            );
        }
    }
}

/** @returns {Figure} */
export function eagle() {
    const wings = createClay([-1.0, 3.76, 0], [1.0, 4.72, 0.42], 0.022);
    for (const side of [-1, 1]) carveWing(wings, side);

    const body = createClay([-0.36, 3.48, 0], [0.36, 4.72, 0.72], 0.018);
    const { ball, limb } = body;
    limb(
        [
            [0, 3.95, 0.26, 0.17],
            [0, 4.16, 0.28, 0.185],
            [0, 4.36, 0.29, 0.13],
            [0.005, 4.5, 0.31, 0.1],
        ],
        0.05,
    );
    for (const side of [-1, 1]) {
        limb(
            [
                [side * 0.1, 3.95, 0.32, 0.12],
                [side * 0.125, 3.82, 0.35, 0.115],
                [side * 0.11, 3.71, 0.37, 0.065],
            ],
            0.02,
        );
    }
    body.roughen(plumage);
    ball([0.02, 4.57, 0.33], [0.095, 0.08, 0.085], 0.02);
    limb(
        [
            [-0.06, 4.63, 0.33, 0.04],
            [0.07, 4.62, 0.38, 0.032],
        ],
        0.012,
    );
    // A hooked beak, open, turned to the right as seen from the square.
    limb(
        [
            [0.08, 4.575, 0.36, 0.045],
            [0.145, 4.565, 0.39, 0.034],
            [0.172, 4.525, 0.4, 0.016],
        ],
        0.01,
    );
    limb(
        [
            [0.07, 4.525, 0.36, 0.032],
            [0.14, 4.505, 0.385, 0.016],
        ],
        0.008,
    );
    body.darken([0.055, 4.595, 0.41], 0.02);
    for (const side of [-1, 1]) {
        limb(
            [
                [side * 0.11, 3.72, 0.37, 0.045],
                [side * 0.12, 3.64, 0.38, 0.036],
            ],
            0.01,
        );
        for (let claw = -1; claw <= 1; claw++) {
            const x = side * 0.125 + claw * 0.062;
            limb(
                [
                    [side * 0.12, 3.645, 0.39, 0.034],
                    [x, 3.635, 0.47, 0.032],
                    [x, 3.565, 0.5, 0.022],
                ],
                0.006,
            );
        }
    }

    return {
        across: 0,
        parts: [
            { clay: body, shade: gilding, triangles: 2400 },
            { clay: wings, shade: gilding, triangles: 2200 },
        ].map(({ clay, shade, triangles }, _, all) => ({
            carving: clay.carve({
                wall: 0.06,
                top: 4.695,
                around: [
                    (_x, _y, depth) => depth - 0.05,
                    ...all.filter((other) => other.clay !== clay).map((other) => other.clay.sample),
                ],
            }),
            shade,
            triangles,
        })),
    };
}
