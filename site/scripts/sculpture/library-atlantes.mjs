import { Euler, Matrix4, Vector3 } from 'three';
import { createClay } from './clay.mjs';

/** @import { Carving } from './clay.mjs' */

// The two atlantes under the library balcony, after field photo
// 20261219_134204. Coordinates are metres: across from the axis of the
// figure, up from the pavement and out from the wall. Both are carved with
// the outer arm on the left, and the bake mirrors the right one. They share
// the build of the body; pose, hair, cloth and hide differ.

const marble = '#efece4';
const boulder = '#7d8271';

/** @typedef {ReturnType<typeof createClay>} Clay */
/** @typedef {{ carving: Carving, shade: string, triangles: number }} Sculpted */
/** @typedef {{ across: number, mirrored?: boolean, parts: Sculpted[] }} Figure */

const mix = (a, b, t) => a + (b - a) * t;

// Repeatable scatter: the same curls on every visit.
function scatter(seed) {
    return () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 2 ** 32 - 0.5;
    };
}

/**
 * A lock wound into a curl.
 * @param {Clay} clay
 * @param {readonly number[]} place
 * @param {readonly number[]} facing Direction the open side looks.
 * @param {number} radius
 * @param {number} turn Where the lock starts, in radians. A negative one winds left.
 */
function curl(clay, place, facing, radius, turn) {
    const pose = new Matrix4()
        .lookAt(new Vector3().fromArray(facing), new Vector3(), new Vector3(0, 1, 0.01))
        .setPosition(new Vector3().fromArray(place));
    const wind = turn < 0 ? -1 : 1;
    const lock = [];
    for (let step = 0; step <= 7; step++) {
        const angle = turn + wind * step * 0.95;
        const r = radius * (1 - step * 0.09);
        lock.push([
            r * Math.cos(angle),
            r * Math.sin(angle),
            radius * (0.13 * step - 0.5),
            radius * (0.5 - step * 0.025),
        ]);
    }
    clay.within(pose, () => clay.limb(lock, 0.004));
}

function head(clay, { center, size, yaw, pitch, roll, tip, seed }) {
    const random = scatter(seed);
    const pose = new Matrix4()
        .makeRotationFromEuler(new Euler(pitch, yaw, roll, 'YXZ'))
        .scale(new Vector3(size, size, size))
        .setPosition(new Vector3().fromArray(center));
    clay.within(pose, () => {
        clay.ball([0, 0.04, -0.03], [0.18, 0.25, 0.21]);
        clay.ball([0, -0.1, 0.05], [0.14, 0.14, 0.13]);
        for (const side of [-1, 1]) {
            // The brow is one ridge with the forehead, drawn up at the nose.
            clay.limb(
                [
                    [side * 0.03, 0.088, 0.172, 0.027],
                    [side * 0.085, 0.08, 0.162, 0.028],
                    [side * 0.145, 0.03, 0.115, 0.022],
                ],
                0.04,
            );
            clay.ball([side * 0.1, -0.07, 0.12], [0.055, 0.04, 0.05], 0.05);
            // Narrow eyes lie deep under it between heavy lids.
            clay.ball([side * 0.076, 0.014, 0.2], [0.058, 0.032, 0.056], 0.022, true);
            clay.ball([side * 0.074, 0.006, 0.12], [0.044, 0.028, 0.034], 0.003);
            clay.darken([side * 0.07, 0.007, 0.154], 0.0085);
            for (const [lid, thick] of [
                [0.025, 0.0095],
                [-0.014, 0.0075],
            ]) {
                const arc = [];
                for (let step = 0; step <= 4; step++) {
                    const t = step / 2 - 1;
                    arc.push([
                        side * (0.076 + 0.046 * t),
                        0.004 - 0.006 * t + (lid - 0.004) * (1 - t * t),
                        0.153 - 0.012 * t - 0.012 * t * t,
                        thick * (1 - 0.3 * t * t),
                    ]);
                }
                clay.limb(arc, 0.004);
            }
            clay.refine([side * 0.074, 0.006, 0.15], 0.056);
            clay.ball([side * 0.036, -0.06, 0.226], [0.026, 0.023, 0.03], 0.01);
        }
        clay.limb(
            [
                [0, 0.075, 0.172, 0.027],
                [0, 0.0, 0.215, 0.027],
                [0, -0.055, 0.262, 0.036],
            ],
            0.012,
        );
        clay.limb(
            [
                [-0.07, 0.15, 0.2, 0.008],
                [0.07, 0.15, 0.2, 0.008],
            ],
            0.012,
            true,
        );

        // Large loose curls stand off the forehead and hang over the ears.
        for (const [row, count, spread, wide, radius] of [
            [0.215, 6, 1.2, 0.215, 0.066],
            [0.3, 5, 1.3, 0.17, 0.078],
            [0.1, 2, 1.25, 0.215, 0.064],
            [0.0, 2, 1.4, 0.215, 0.06],
            [-0.09, 2, 1.35, 0.2, 0.054],
        ]) {
            for (let i = 0; i < count; i++) {
                const angle = mix(-spread, spread, i / (count - 1)) + 0.16 * random();
                const out = wide + 0.035 * random();
                const [x, y, z] = [
                    out * Math.sin(angle),
                    row + 0.05 * random(),
                    out * Math.cos(angle) - 0.02,
                ];
                curl(
                    clay,
                    [x, y, z],
                    [x, y - 0.12, z + 0.05],
                    radius * (1 + 0.5 * random()),
                    12 * random(),
                );
            }
        }
        for (const side of [-1, 1]) {
            curl(clay, [side * 0.21, 0.2, -0.09], [side, 0.4, 0.2], 0.085, 12 * random());
            curl(clay, [side * 0.22, 0.05, -0.09], [side, 0, 0.3], 0.08, 12 * random());
            curl(clay, [side * 0.1, 0.36, -0.04], [side * 0.3, 1, 0.5], 0.09, 12 * random());
        }
        // Moustache over an open mouth.
        clay.ball([0, -0.155, 0.2], [0.055, 0.03, 0.055], 0.012, true);
        clay.darken([0, -0.152, 0.17], 0.035);
        for (const side of [-1, 1]) {
            clay.limb(
                [
                    [side * 0.014, -0.1, 0.23, 0.028],
                    [side * 0.065, -0.105, 0.232, 0.038],
                    [side * 0.12, -0.15, 0.195, 0.034],
                    [side * 0.15, -0.205, 0.17, 0.024],
                ],
                0.008,
            );
        }
    });
    // A full beard: a core from the jaw to one long point, wrapped in locks.
    const root = new Vector3();
    root.set(0, -0.2, 0.12).applyMatrix4(pose);
    clay.limb(
        [
            [root.x, root.y, root.z, 0.15],
            [
                mix(root.x, tip[0], 0.5),
                mix(root.y, tip[1], 0.5),
                mix(root.z, tip[2], 0.5) - 0.01,
                0.085,
            ],
            [tip[0], tip[1] + 0.08, tip[2] - 0.02, 0.03],
        ],
        0.004,
    );
    const locks = 11;
    for (let lock = 0; lock < locks; lock++) {
        const across = mix(-1, 1, lock / (locks - 1));
        root.set(
            across * 0.19,
            -0.13 - 0.05 * (1 - across * across),
            0.2 - 0.12 * across * across,
        ).applyMatrix4(pose);
        const length = 1 - 0.45 * across * across + 0.14 * random();
        const phase = 6 * random();
        const lift = lock % 2 ? 0.05 : 0.01;
        const strand = [];
        for (let step = 0; step <= 8; step++) {
            const t = step / 8;
            const swing = phase + t * 9;
            strand.push([
                mix(root.x, tip[0] + across * 0.16, t * length) +
                    0.045 * Math.sin(swing) * Math.min(1, 3 * t),
                mix(root.y, tip[1], t * length),
                mix(root.z, tip[2], t * length) +
                    lift +
                    0.075 * Math.sin(Math.PI * t) +
                    0.03 * Math.cos(swing),
                mix(0.055, 0.024, t),
            ]);
        }
        clay.limb(strand, 0.003);
    }
    for (const [across, down, radius] of [
        [-0.8, 0.12, 0.075],
        [0.85, 0.1, 0.08],
        [0.0, 0.22, 0.065],
        [-0.55, 0.36, 0.075],
        [0.6, 0.34, 0.08],
        [0.1, 0.52, 0.07],
        [-0.4, 0.62, 0.06],
        [0.4, 0.68, 0.06],
        [0.0, 0.85, 0.055],
    ]) {
        root.set(across * 0.19, -0.16, 0.22 - 0.1 * across * across).applyMatrix4(pose);
        curl(
            clay,
            [
                mix(root.x, tip[0] + across * 0.14, down),
                mix(root.y, tip[1], down),
                mix(root.z, tip[2], down) + 0.11,
            ],
            [across * 0.8, 0, 1],
            radius * size * 0.8,
            12 * random(),
        );
    }
}

// Matted tufts that run down the hide, with ragged tips.
function fleece(x, y, z, phase = 0) {
    const flow = x + 0.05 * Math.sin(5 * y + 3 * x + phase);
    const tuft = Math.sin(19 * y + 11 * x + phase + 3 * Math.sin(25 * flow));
    const lock = Math.sin(37 * y - 17 * x + 2.5 * Math.sin(47 * flow + phase));
    return (
        0.016 * Math.sin(21 * flow + 2.4 * Math.sin(7 * y + phase)) * Math.sin(12 * y + 9 * x) +
        0.03 * (Math.abs(tuft) - 0.6) +
        0.016 * (Math.abs(lock) - 0.6) * Math.sin(9 * x + 5 * y + 4 * z + phase)
    );
}

/** The trunk and both arms, bent under the slab with the shoulders drawn up. */
function carveBody({ ball, limb, refine }, { belly, innerArm, outerArm }) {
    limb(
        [
            [0.1, 4.02, 0.22, 0.29],
            [0.08, 3.72, 0.22, 0.29],
            [0.0, 3.38, 0.22, 0.28],
            [0.0, 3.12, 0.22, 0.28],
        ],
        0.05,
    );
    ball([0.11, 3.86, 0.25], [0.46, 0.36, 0.24], 0.05);
    ball([0.02, 3.17, 0.27], [0.38, 0.2, 0.25], 0.05);
    ball([belly, 3.28, 0.36], [0.28, 0.21, 0.26], 0.02);
    // Chest with a furrow down the middle and under each side.
    ball([0.28, 3.93, 0.41], [0.26, 0.19, 0.14], 0.02);
    ball([-0.18, 3.85, 0.41], [0.22, 0.18, 0.14], 0.02);
    limb(
        [
            [0.05, 4.05, 0.57, 0.012],
            [0.02, 3.72, 0.57, 0.018],
        ],
        0.03,
        true,
    );
    limb(
        [
            [0.08, 3.72, 0.55, 0.014],
            [0.3, 3.71, 0.54, 0.018],
            [0.5, 3.82, 0.46, 0.014],
        ],
        0.025,
        true,
    );
    // Three rows of abdomen press together above the belly.
    for (const [x, y, wide] of [
        [0.13, 3.68, 0.105],
        [-0.1, 3.65, 0.105],
        [0.1, 3.565, 0.11],
        [-0.13, 3.535, 0.11],
        [0.13, 3.46, 0.1],
    ]) {
        ball([x, y, 0.48], [wide, 0.058, 0.09], 0.006);
    }
    for (const side of [-1, 1]) {
        for (let rib = 0; rib < 4; rib++) {
            const x = 0.05 + side * (0.335 - rib * 0.02);
            const y = 3.77 - rib * 0.09 + side * 0.02;
            limb(
                [
                    [x + side * 0.09, y + 0.06, 0.24, 0.045],
                    [x - side * 0.055, y - 0.03, 0.42, 0.036],
                ],
                0.01,
            );
        }
    }
    ball([belly - 0.01, 3.31, 0.63], [0.034, 0.042, 0.07], 0.012, true);
    refine([belly - 0.01, 3.31, 0.6], 0.09);
    // The neck sinks between raised shoulders.
    limb(
        [
            [0.1, 4.16, 0.28, 0.21],
            [-0.14, 4.2, 0.44, 0.18],
        ],
        0.05,
    );
    limb(
        [
            [-0.02, 4.42, 0.26, 0.17],
            [0.3, 4.4, 0.28, 0.17],
        ],
        0.05,
    );
    limb(
        [
            [-0.02, 4.4, 0.24, 0.15],
            [-0.4, 4.18, 0.28, 0.14],
        ],
        0.05,
    );
    limb(
        [
            [0.04, 4.1, 0.5, 0.03],
            [0.34, 4.24, 0.52, 0.035],
        ],
        0.03,
    );

    // Inner arm: raised shoulder, bent elbow, forearm back to the hip.
    const [elbow, wrist] = innerArm;
    const upper = (t, side = 0) => [
        mix(0.4, elbow[0], t) + side,
        mix(4.26, elbow[1], t) + side,
        mix(0.42, elbow[2], t),
    ];
    ball([0.36, 4.29, 0.4], [0.22, 0.21, 0.21], 0.02);
    ball([0.47, 4.18, 0.45], [0.17, 0.2, 0.17], 0.02);
    limb(
        [
            [...upper(0), 0.165],
            [...upper(0.5), 0.14],
            [...upper(1), 0.11],
        ],
        0.02,
    );
    limb(
        [
            [...upper(0.3, -0.05), 0.09],
            [...upper(0.55, -0.055), 0.115],
            [...upper(0.85, -0.03), 0.07],
        ],
        0.012,
    );
    limb(
        [
            [...upper(0.25, 0.05), 0.1],
            [...upper(0.55, 0.055), 0.105],
            [...upper(0.95, 0.01), 0.085],
        ],
        0.012,
    );
    const fore = (t, y = 0) => [
        mix(elbow[0], wrist[0], t),
        mix(elbow[1], wrist[1], t) + y,
        mix(elbow[2], wrist[2], t) + 0.03 * Math.sin(Math.PI * t),
    ];
    limb(
        [
            [...fore(0), 0.112],
            [...fore(0.3), 0.12],
            [...fore(0.75), 0.088],
            [...fore(1), 0.08],
        ],
        0.015,
    );
    limb(
        [
            [...fore(0.02, 0.06), 0.06],
            [...fore(0.32, 0.055), 0.075],
            [...fore(0.8, 0.03), 0.045],
        ],
        0.01,
    );

    // Outer arm: a straight prop on the boulder.
    const [prop, fist] = outerArm;
    ball([-0.45, 4.13, 0.36], [0.2, 0.21, 0.19], 0.02);
    const down = (t, x = 0) => [
        mix(-0.49, prop[0], t) + x,
        mix(4.07, prop[1], t),
        mix(0.38, prop[2], t),
    ];
    limb(
        [
            [...down(0), 0.155],
            [...down(0.5), 0.135],
            [...down(1), 0.115],
        ],
        0.02,
    );
    ball([mix(-0.49, prop[0], 0.45), 3.84, 0.52], [0.105, 0.17, 0.09], 0.01);
    limb(
        [
            [...down(0.2, -0.07), 0.09],
            [...down(0.6, -0.05), 0.1],
            [...down(1, -0.01), 0.09],
        ],
        0.012,
    );
    const low = (t, x = 0) => [
        mix(prop[0], fist[0], t) + x,
        mix(prop[1], fist[1] + 0.07, t),
        mix(prop[2], fist[2] - 0.03, t),
    ];
    limb(
        [
            [...low(0), 0.112],
            [...low(0.3), 0.13],
            [...low(0.8), 0.09],
            [...low(1), 0.085],
        ],
        0.015,
    );
    limb(
        [
            [...low(0.02, -0.05), 0.065],
            [...low(0.35, -0.06), 0.075],
            [...low(0.85, -0.02), 0.05],
        ],
        0.01,
    );
}

/** Cloth from the slab over the inner shoulder into a wide pocket below the elbow. */
function carveCloak({ ball, limb }, reach) {
    ball([0.28, 4.62, 0.1], [0.46, 0.26, 0.17], 0.03);
    ball([0.5, 4.36, 0.08], [0.22, 0.4, 0.14], 0.05);
    for (const joints of [
        [
            [0.0, 4.6, 0.3, 0.06],
            [0.3, 4.55, 0.32, 0.05],
            [0.54, 4.48, 0.25, 0.05],
            [0.78, 4.02, 0.2, 0.05],
        ],
        [
            [0.1, 4.68, 0.28, 0.05],
            [0.4, 4.65, 0.29, 0.045],
            [0.56, 4.64, 0.2, 0.05],
            [0.7, 4.28, 0.18, 0.05],
        ],
        [
            [0.44, 4.56, 0.27, 0.04],
            [0.64, 4.26, 0.22, 0.045],
            [0.86, 3.86, 0.18, 0.05],
        ],
    ]) {
        limb(joints, 0.008);
    }
    ball([0.72 + reach / 2, 3.44, 0.07], [0.36 + reach / 2, 0.48, 0.1], 0.03);
    for (const [x, y, z, r] of [
        [1.13 + reach, 3.56, 0.15, 0.055],
        [1.12 + reach, 3.34, 0.17, 0.055],
        [1.02 + reach, 3.16, 0.2, 0.06],
        [0.86, 3.04, 0.23, 0.06],
        [0.68, 2.98, 0.26, 0.055],
    ]) {
        limb(
            [
                [0.68, 4.0, 0.14, 0.05],
                [mix(0.66, x, 0.72), mix(4, y, 0.5), 0.18, 0.05],
                [x, y, z, r],
            ],
            0.008,
        );
    }
    limb(
        [
            [1.16 + reach, 3.5, 0.18, 0.04],
            [1.16 + reach, 3.28, 0.24, 0.05],
            [1.02 + reach, 3.09, 0.29, 0.055],
            [0.8, 2.97, 0.32, 0.055],
            [0.62, 2.95, 0.36, 0.055],
        ],
        0.05,
    );
    // Behind the outer arm.
    limb(
        [
            [-0.5, 4.24, 0.14, 0.08],
            [-0.76, 3.94, 0.2, 0.065],
            [-0.9, 3.62, 0.24, 0.055],
        ],
        0.02,
    );
    limb(
        [
            [-0.6, 4.2, 0.2, 0.05],
            [-0.86, 3.84, 0.26, 0.05],
        ],
        0.01,
    );
}

/** The lion skin below the hips: one matted mass that narrows downwards. */
function carveHide({ limb, roughen }, phase, ridges) {
    for (const joints of [
        [
            [-0.34, 2.95, 0.2, 0.21],
            [-0.36, 2.4, 0.13, 0.19],
            [-0.32, 1.98, 0.08, 0.14],
        ],
        [
            [0.08, 2.95, 0.22, 0.24],
            [0.06, 2.4, 0.18, 0.22],
            [0.04, 1.96, 0.12, 0.16],
        ],
        [
            [0.52, 2.95, 0.18, 0.24],
            [0.5, 2.4, 0.13, 0.21],
            [0.36, 1.98, 0.08, 0.14],
        ],
    ]) {
        limb(joints, 0.16);
    }
    for (const joints of ridges) limb(joints, 0.05);
    roughen((x, y, z) => fleece(x, y, z, phase));
}

/** The mask on the belt under a row of mane tufts. */
function carveMask({ ball, limb, within, darken }, { x, y, size, yaw, roll }) {
    const arc = (at) => 0.5 * (at - 0.03) ** 2;
    for (let tuft = 0; tuft < 9; tuft++) {
        const at = -0.46 + tuft * 0.115;
        const lift = 0.025 * Math.sin(tuft * 2.3 + 9 * x);
        limb(
            [
                [at, 3.11 + lift, 0.5 - arc(at), 0.05],
                [at + 0.05, 3.04, 0.55 - arc(at), 0.05],
                [at + 0.03, 2.95, 0.5 - arc(at), 0.036],
            ],
            0.006,
        );
    }
    const pose = new Matrix4()
        .makeRotationFromEuler(new Euler(0.15, yaw, roll, 'YXZ'))
        .scale(new Vector3(size, size, size))
        .setPosition(x, y, 0.48);
    within(pose, () => {
        ball([0, 0, 0], [0.25, 0.18, 0.12], 0.03);
        for (const side of [-1, 1]) {
            limb(
                [
                    [side * 0.045, 0.045, 0.15, 0.038],
                    [side * 0.17, 0.1, 0.1, 0.045],
                ],
                0.008,
            );
            ball([side * 0.11, 0.005, 0.14], [0.064, 0.042, 0.08], 0.008, true);
            darken([side * 0.11, 0.005, 0.08], 0.05);
            ball([side * 0.062, -0.09, 0.15], [0.082, 0.055, 0.075], 0.008);
            darken([side * 0.026, -0.062, 0.222], 0.013);
            ball([side * 0.24, 0.12, 0.02], [0.055, 0.06, 0.05], 0.008);
            ball([side * 0.24, 0.12, 0.07], [0.028, 0.032, 0.03], 0.008, true);
            limb(
                [
                    [side * 0.25, 0.04, -0.01, 0.045],
                    [side * 0.25, -0.1, 0.01, 0.045],
                    [side * 0.17, -0.2, 0.02, 0.04],
                ],
                0.006,
            );
        }
        limb(
            [
                [0, 0.08, 0.13, 0.045],
                [0, -0.045, 0.19, 0.045],
            ],
            0.01,
        );
        ball([0, -0.17, 0.13], [0.1, 0.036, 0.08], 0.01, true);
        darken([0, -0.165, 0.08], 0.06);
    });
}

function carvePaw({ ball, limb }, joints) {
    limb(joints, 0.03);
    const [x, y, z] = joints[joints.length - 1];
    for (let toe = -1; toe <= 1; toe++) {
        ball([x + toe * 0.06, y - 0.05, z + 0.04], [0.04, 0.058, 0.052], 0.004);
        ball([x + toe * 0.062, y - 0.1, z + 0.05], [0.018, 0.035, 0.022], 0.004);
    }
}

/** A fist closed over the edge of the boulder. */
function carveFist({ ball, limb }, [x, y, z]) {
    limb(
        [
            [x + 0.01, y + 0.15, z - 0.03, 0.088],
            [x, y + 0.04, z, 0.09],
        ],
        0.02,
    );
    ball([x, y, z], [0.17, 0.085, 0.11], 0.02);
    for (let finger = 0; finger < 4; finger++) {
        const at = x - 0.16 + finger * 0.086;
        const drop = finger === 1 || finger === 2 ? 0.015 : 0;
        limb(
            [
                [at, y + 0.01, z + 0.04, 0.046],
                [at, y - 0.03, z + 0.125, 0.047],
                [at + 0.004, y - 0.125 - drop, z + 0.12, 0.039],
            ],
            0.003,
        );
    }
    limb(
        [
            [x + 0.11, y + 0.02, z + 0.02, 0.05],
            [x + 0.19, y - 0.04, z + 0.09, 0.048],
            [x + 0.19, y - 0.12, z + 0.1, 0.039],
        ],
        0.004,
    );
}

function carveBoulder({ ball, limb, roughen }, [x, y, z], phase) {
    ball([x, y - 0.29, z - 0.12], [0.2, 0.2, 0.32], 0.02);
    limb(
        [
            [x + 0.06, y - 0.4, 0.1, 0.15],
            [x - 0.05, y - 0.24, z, 0.12],
        ],
        0.02,
    );
    roughen((px, py, pz) => {
        const ledge = Math.abs(Math.sin(15 * py + 8 * px - 5 * pz + phase)) - 0.5;
        const chip = Math.abs(Math.sin(21 * px - 12 * py + 17 * pz + phase)) - 0.5;
        return 0.06 * ledge + 0.06 * chip;
    });
}

/** The left figure: a grip on the hip and one paw across the middle. */
const left = {
    belly: -0.07,
    innerArm: [
        [0.94, 3.64, 0.44],
        [0.42, 3.34, 0.66],
    ],
    outerArm: [
        [-0.7, 3.55, 0.48],
        [-0.71, 3.02, 0.55],
    ],
    cloak: 0,
    phase: 0,
    boulder: 0,
    ridges: [
        [
            [-0.48, 2.7, 0.24, 0.08],
            [-0.46, 2.3, 0.2, 0.07],
            [-0.38, 1.92, 0.14, 0.05],
        ],
        [
            [-0.14, 2.62, 0.4, 0.07],
            [-0.2, 2.25, 0.34, 0.08],
            [-0.16, 1.94, 0.26, 0.06],
        ],
        [
            [0.38, 2.75, 0.4, 0.08],
            [0.32, 2.35, 0.35, 0.08],
            [0.14, 1.96, 0.26, 0.06],
        ],
        [
            [0.68, 2.75, 0.22, 0.08],
            [0.64, 2.35, 0.2, 0.07],
            [0.44, 1.92, 0.16, 0.06],
        ],
    ],
    mask: { x: -0.03, y: 2.84, size: 1.08, yaw: -0.12, roll: 0.05 },
    paws: [
        [
            [-0.4, 3.0, 0.32, 0.1],
            [-0.52, 2.8, 0.36, 0.08],
            [-0.52, 2.58, 0.38, 0.06],
        ],
        [
            [0.52, 2.76, 0.32, 0.12],
            [0.3, 2.46, 0.43, 0.088],
            [0.06, 2.31, 0.45, 0.06],
        ],
    ],
    head: {
        center: [-0.26, 4.17, 0.6],
        size: 1.36,
        yaw: -0.36,
        pitch: 0.48,
        roll: 0.04,
        tip: [-0.08, 3.5, 0.62],
        seed: 7,
    },
    cloth({ ball, limb }) {
        ball([0.5, 3.14, 0.36], [0.27, 0.2, 0.17], 0.04);
        for (const joints of [
            [
                [0.2, 3.56, 0.46, 0.04],
                [0.13, 3.36, 0.56, 0.05],
                [0.16, 3.12, 0.55, 0.05],
            ],
            [
                [0.76, 3.34, 0.36, 0.055],
                [0.48, 3.22, 0.54, 0.06],
                [0.2, 3.2, 0.57, 0.05],
            ],
            [
                [0.78, 3.22, 0.32, 0.055],
                [0.48, 3.1, 0.52, 0.06],
                [0.2, 3.1, 0.56, 0.05],
            ],
            [
                [0.76, 3.1, 0.3, 0.055],
                [0.48, 2.98, 0.48, 0.06],
                [0.24, 3.0, 0.52, 0.045],
            ],
            [
                [0.36, 3.04, 0.52, 0.055],
                [0.4, 2.9, 0.5, 0.06],
                [0.38, 2.74, 0.44, 0.045],
            ],
        ]) {
            limb(joints, 0.008);
        }
        ball([-0.48, 3.2, 0.14], [0.17, 0.3, 0.12], 0.03);
        limb(
            [
                [-0.4, 3.44, 0.18, 0.04],
                [-0.44, 3.22, 0.26, 0.05],
                [-0.42, 2.98, 0.3, 0.05],
            ],
            0.012,
        );
        limb(
            [
                [-0.66, 3.54, 0.36, 0.05],
                [-0.58, 3.28, 0.28, 0.055],
                [-0.5, 2.98, 0.3, 0.05],
            ],
            0.012,
        );
    },
    hand({ ball, limb }) {
        ball([0.31, 3.3, 0.66], [0.12, 0.09, 0.075], 0.02);
        limb(
            [
                [0.44, 3.35, 0.65, 0.08],
                [0.34, 3.31, 0.66, 0.08],
            ],
            0.02,
        );
        for (let finger = 0; finger < 4; finger++) {
            const y = 3.37 - finger * 0.052;
            const x = 0.014 * finger;
            limb(
                [
                    [0.25, y, 0.69, 0.036],
                    [0.14 + x, y - 0.03, 0.67, 0.034],
                    [0.09 + x, y - 0.08, 0.61, 0.03],
                ],
                0.003,
            );
        }
    },
};

/**
 * The right figure, mirrored: more upright, the hand sunk in a round knot of
 * cloth, a swag to the outer arm and a smaller, turned mask.
 */
const right = {
    belly: 0.0,
    innerArm: [
        [0.93, 3.6, 0.46],
        [0.42, 3.22, 0.66],
    ],
    outerArm: [
        [-0.77, 3.56, 0.47],
        [-0.8, 3.04, 0.54],
    ],
    cloak: 0.03,
    phase: 2.1,
    boulder: 1.7,
    ridges: [
        [
            [-0.52, 2.75, 0.24, 0.09],
            [-0.46, 2.4, 0.22, 0.07],
            [-0.36, 1.94, 0.14, 0.05],
        ],
        [
            [-0.26, 2.7, 0.36, 0.08],
            [-0.16, 2.35, 0.36, 0.07],
            [-0.2, 1.94, 0.24, 0.07],
        ],
        [
            [0.2, 2.65, 0.4, 0.09],
            [0.08, 2.3, 0.36, 0.08],
            [0.1, 1.94, 0.26, 0.06],
        ],
        [
            [0.52, 2.62, 0.36, 0.1],
            [0.42, 2.25, 0.32, 0.09],
            [0.34, 1.94, 0.2, 0.07],
        ],
        [
            [0.7, 2.8, 0.2, 0.07],
            [0.66, 2.4, 0.2, 0.06],
            [0.5, 1.96, 0.14, 0.05],
        ],
    ],
    mask: { x: 0.0, y: 2.82, size: 0.94, yaw: -0.4, roll: 0.22 },
    paws: [
        [
            [-0.3, 3.02, 0.36, 0.12],
            [-0.46, 2.86, 0.38, 0.1],
            [-0.55, 2.7, 0.38, 0.075],
        ],
    ],
    head: {
        center: [-0.27, 4.17, 0.6],
        size: 1.36,
        yaw: -0.14,
        pitch: 0.5,
        roll: 0.22,
        tip: [-0.03, 3.5, 0.62],
        seed: 23,
    },
    cloth({ ball, limb }) {
        // The knot around the hand.
        ball([0.46, 3.06, 0.42], [0.3, 0.27, 0.24], 0.04);
        for (let fold = 0; fold < 5; fold++) {
            const r = 0.13 + fold * 0.045;
            const ring = [];
            for (let step = 0; step <= 6; step++) {
                const angle = 2.5 + fold * 0.12 + step * 0.5;
                const x = 0.42 + r * Math.cos(angle) * 1.1;
                const y = 3.12 + r * Math.sin(angle);
                const bulge = 1 - ((x - 0.46) / 0.3) ** 2 - ((y - 3.06) / 0.27) ** 2;
                ring.push([x, y, 0.45 + 0.24 * Math.sqrt(Math.max(0, bulge)), 0.042]);
            }
            limb(ring, 0.006);
        }
        limb(
            [
                [0.24, 3.52, 0.44, 0.04],
                [0.2, 3.28, 0.56, 0.05],
                [0.24, 3.0, 0.54, 0.05],
                [0.36, 2.82, 0.48, 0.05],
            ],
            0.012,
        );
        // The swag from the hip to the propped arm.
        for (let fold = 0; fold < 4; fold++) {
            const drop = fold * 0.08;
            const out = fold % 2 ? 0.05 : 0;
            limb(
                [
                    [-0.28, 3.38 - drop * 0.8, 0.3 + out, 0.036],
                    [-0.44, 3.2 - drop, 0.24 + out, 0.042],
                    [-0.62, 3.24 - drop, 0.25 + out, 0.042],
                    [-0.75, 3.48 - drop * 0.4, 0.3 + out, 0.036],
                ],
                0.008,
            );
        }
    },
    hand({ ball, limb }) {
        ball([0.33, 3.17, 0.68], [0.12, 0.085, 0.07], 0.02);
        limb(
            [
                [0.44, 3.23, 0.66, 0.08],
                [0.34, 3.18, 0.68, 0.075],
            ],
            0.02,
        );
        for (let finger = 0; finger < 3; finger++) {
            const y = 3.24 - finger * 0.055;
            limb(
                [
                    [0.27, y, 0.71, 0.036],
                    [0.18, y - 0.035, 0.7, 0.034],
                    [0.15, y - 0.1, 0.63, 0.03],
                ],
                0.003,
            );
        }
    },
};

/** @returns {Sculpted[]} */
function carveAtlas(pose) {
    const body = createClay([-1.16, 2.62, 0], [1.34, 4.74, 0.9], 0.03);
    carveBody(body, pose);
    carveCloak(body, pose.cloak);
    pose.cloth(body);

    const hide = createClay([-0.84, 1.74, 0], [0.98, 3.2, 0.76], 0.026);
    carveHide(hide, pose.phase, pose.ridges);

    // Finer cells for the parts that carry small forms.
    const relief = createClay([-0.76, 2.1, 0.22], [0.7, 3.48, 0.88], 0.02);
    carveMask(relief, pose.mask);
    for (const paw of pose.paws) carvePaw(relief, paw);
    relief.roughen((x, y, z) => 0.3 * fleece(x, y, z, pose.phase));
    pose.hand(relief);

    const [x, y, z] = pose.outerArm[1];
    const fist = createClay([x - 0.28, y - 0.24, z - 0.18], [x + 0.32, y + 0.2, z + 0.24], 0.02);
    carveFist(fist, [x, y, z]);
    const stone = createClay([x - 0.34, y - 0.68, 0], [x + 0.36, y + 0.02, z + 0.36], 0.03);
    carveBoulder(stone, [x, y, z], pose.boulder);

    const skull = createClay([-0.96, 3.3, 0.14], [0.44, 4.74, 1.2], 0.0115);
    head(skull, pose.head);

    /** @type {[Clay, number][]} The face and the locks take the most triangles. */
    const shares = [
        [body, 3700],
        [hide, 2700],
        [relief, 2000],
        [fist, 400],
        [skull, 5600],
        [stone, 400],
    ];
    return shares.map(([clay, triangles]) => ({
        carving: clay.carve({
            wall: 0.06,
            top: 4.695,
            around: [
                (_x, _y, depth) => depth - 0.05,
                ...shares.filter(([other]) => other !== clay).map(([other]) => other.sample),
            ],
        }),
        shade: clay === stone ? boulder : marble,
        triangles,
    }));
}

/** @returns {Figure[]} */
export function atlantes() {
    return [
        { across: -1.41, parts: carveAtlas(left) },
        { across: 1.41, mirrored: true, parts: carveAtlas(right) },
    ];
}
