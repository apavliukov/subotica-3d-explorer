// Shapes bent from tubes of diodes: a snowflake under a lamp, stars around a
// lantern and the year on a net between two trees. Shapes and sizes are fitted to
// field frames D06, D19, D55, D72 and D73 and can be off by about 10%. No frame shows them lit.
// The owner approved the glow on 30 December 2026.
import { CatmullRomCurve3, Vector3 } from 'three';
import { coolWhite, wireGeometry } from '../kit/glow.js';

/** @import { GlowPart, Point } from '../kit/glow.js' */
/** @typedef {[across: number, up: number]} Flat */

const tube = '#8b959b';
const iron = '#353935';
const cord = '#77715f';

/** @type {(paths: readonly (readonly Flat[])[], put: (point: Flat) => Point) => Point[][]} */
const lay = (paths, put) => paths.map((path) => path.map((point) => put(point)));

/** @param {readonly Flat[]} points @param {number} segments @returns {Flat[]} */
const bend = (points, segments) =>
    new CatmullRomCurve3(points.map(([a, b]) => new Vector3(a, b, 0)))
        .getPoints(segments)
        .map(({ x, y }) => [x, y]);

const FLAKE = 0.92;
/** Paths of a snowflake with eight arms, one metre in radius. */
function snowflake() {
    /** @type {Flat[][]} */
    const paths = [];
    /** @type {Flat[]} */
    const flower = [];
    /** @type {Flat[]} */
    const frame = [];
    for (let i = 0; i < 8; i++) {
        const turn = (i * Math.PI) / 4;
        /** @type {(r: number, side: number) => Flat} */
        const at = (r, side) => [
            r * Math.sin(turn) + side * Math.cos(turn),
            r * Math.cos(turn) - side * Math.sin(turn),
        ];
        paths.push([at(0.07, 0), at(1, 0)]);
        for (const [root, tip] of [
            [0.8, 0.97],
            [0.55, 0.74],
        ])
            paths.push([at(tip, -0.18), at(root, 0), at(tip, 0.18)]);
        const half = turn + Math.PI / 8;
        flower.push(at(0.28, 0), [0.5 * Math.sin(half), 0.5 * Math.cos(half)]);
        frame.push(at(0.7, 0));
    }
    return { tubes: [...paths, [...flower, flower[0]]], frame: [...frame, frame[0]] };
}

/**
 * A snowflake on a bracket below the shade of a one-arm lamp. It hangs on the
 * side of the arm, local -X.
 * @param {readonly [x: number, z: number, angle: number]} lamp
 * @returns {GlowPart[]}
 */
export function lampSnowflake([x, z, angle]) {
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const [middle, height, bracket] = [-1.02, 3.69, 4.93];
    /** @type {(point: Flat) => Point} */
    const put = ([a, y]) => [x + a * cos, y, z - a * sin];
    /** @type {(point: Flat) => Point} */
    const onFlake = ([a, b]) => put([middle + FLAKE * a, height + FLAKE * b]);
    const { tubes, frame } = snowflake();
    const [top, near, far] = [bracket - 0.26, -0.13, middle - 0.18];
    return [
        [wireGeometry(lay(tubes, onFlake), 0.02), tube, coolWhite],
        [
            wireGeometry(
                [
                    ...lay([frame], onFlake),
                    ...lay(
                        [
                            [
                                [far, height + 0.62 * FLAKE],
                                [far, top],
                                [near, top],
                                [near, height - 0.35],
                            ],
                            [
                                [middle + 0.18, top],
                                [middle + 0.18, height + 0.62 * FLAKE],
                            ],
                            ...[0.2, -0.2].map(
                                (up) =>
                                    /** @type {Flat[]} */ ([
                                        [middle + 0.67 * FLAKE, height + up],
                                        [near, height + up],
                                    ]),
                            ),
                            [
                                [far, bracket],
                                [far, top],
                            ],
                            [
                                [near, bracket],
                                [near, top],
                            ],
                        ],
                        put,
                    ),
                ],
                0.009,
            ),
            iron,
        ],
        [
            wireGeometry(
                lay(
                    [
                        [
                            [0, bracket],
                            [-1.28, bracket],
                        ],
                    ],
                    put,
                ),
                0.02,
            ),
            iron,
        ],
    ];
}

/** Stars around a lantern, from the finial down: middle, radius and turn. */
/** @type {[across: number, up: number, radius: number, turn: number][]} */
const STARS = [
    [0.28, 1.17, 0.36, 0.3],
    [0.73, 0.74, 0.34, 0.5],
    [0.84, 0.13, 0.3, 0.25],
    [0.46, -0.28, 0.24, -0.15],
];

/** @type {(star: typeof STARS[number], size: number) => Flat[]} */
const starOutline = ([a, b, radius, turn], size) =>
    Array.from({ length: 11 }, (_, i) => {
        const r = size * radius * (i % 2 ? 0.45 : 1);
        const at = turn + (i * Math.PI) / 5;
        return [a + r * Math.sin(at), b + r * Math.cos(at)];
    });

/**
 * Four stars on a wire frame, held by a bracket on the post below the lantern.
 * They stand to the side of local +X.
 * @param {readonly [x: number, z: number, angle: number, foot: number]} lamp
 *   `foot` is the height at which the lantern begins.
 * @returns {GlowPart[]}
 */
export function lampStars([x, z, angle, foot]) {
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    /** @type {(point: Flat) => Point} */
    const put = ([a, b]) => [x + a * cos, foot + b, z - a * sin];
    const outlines = STARS.flatMap((star) => [starOutline(star, 1), starOutline(star, 0.84)]);
    return [
        [wireGeometry(lay(outlines, put), 0.015), tube, coolWhite],
        [
            wireGeometry(
                lay(
                    [
                        // The bracket.
                        [
                            [0, -0.22],
                            [0.17, -0.22],
                            [0.17, -0.52],
                            [0, -0.52],
                        ],
                        // The straight stay and the arc behind the stars.
                        [
                            [0.17, -0.52],
                            [0.73, 0.74],
                        ],
                        bend(
                            [
                                [0.17, -0.22],
                                [0.46, -0.28],
                                [0.84, 0.13],
                                [0.73, 0.74],
                                [0.28, 1.17],
                            ],
                            20,
                        ),
                    ],
                    put,
                ),
                0.008,
            ),
            iron,
        ],
    ];
}

// The digits as D73 shows them, in metres from the middle of the lower bar.
/** @type {Flat[]} */
const TWO = [
    [-2.36, 2.05],
    [-2.31, 2.52],
    [-2.12, 2.82],
    [-1.8, 2.97],
    [-1.48, 2.86],
    [-1.25, 2.54],
    [-1.2, 2.16],
    [-1.4, 1.7],
    [-1.84, 1.1],
    [-2.33, 0.42],
    [-2.35, 0.17],
    [-2.17, 0.02],
];
/** @type {Flat[]} */
const ZERO = Array.from({ length: 33 }, (_, i) => {
    const turn = (i * Math.PI) / 16;
    const up = Math.sin(turn);
    return [
        -0.55 + 0.57 * Math.cos(turn),
        1.48 + 0.57 * up + 0.91 * Math.sign(Math.round(1e6 * up)),
    ];
});
const NEXT = 2.44;
/** @type {Flat[][]} */
const YEAR = [
    [...bend(TWO, 40), [-1.14, 0.02]],
    ZERO,
    [...bend(TWO, 40).map(([a, b]) => /** @type {Flat} */ ([a + NEXT, b])), [NEXT - 1.14, 0.02]],
    [
        [1.38, 2.9],
        [2.3, 2.92],
        [2.42, 2.87],
        [2.45, 2.75],
        [1.41, 0.02],
    ],
    [
        [1.6, 1.48],
        [2.22, 1.48],
    ],
];

/** Points on the two trunks, west and east, that the ropes reach. */
const [WEST, EAST] = [new Vector3(46.21, 4.45, -90.3), new Vector3(62.09, 4.45, -94.04)];
const YEAR_FOOT = 4.35;

/** "2027" between the trees behind the kiosks, facing the yellow circle. @returns {GlowPart[]} */
export function hangingYear() {
    const middle = WEST.clone().lerp(EAST, 0.5);
    const along = EAST.clone().sub(WEST).setY(0).normalize();
    /** @type {(point: Flat, lift?: number) => Point} */
    const put = ([a, b], lift = 0) => [
        middle.x + a * along.x - lift * along.z,
        YEAR_FOOT + b,
        middle.z + a * along.z + lift * along.x,
    ];
    /** @type {Flat[][]} */
    const net = [];
    for (let a = -2.6; a < 2.61; a += 0.26)
        net.push([
            [a, 0],
            [a, 3],
        ]);
    for (let b = 0.5; b < 3.01; b += 0.5)
        net.push([
            [-2.6, b],
            [2.6, b],
        ]);
    const reach = EAST.distanceTo(WEST) / 2;
    return [
        // The tubes hang just in front of the net.
        [
            wireGeometry(
                YEAR.map((path) => path.map((p) => put(p, 0.03))),
                0.034,
            ),
            tube,
            coolWhite,
        ],
        [wireGeometry(lay(net, put), 0.004), cord],
        [
            wireGeometry(
                lay(
                    [
                        [
                            [-reach, 0.1],
                            [-2.7, 0],
                        ],
                        [
                            [2.7, 0],
                            [reach, 0.1],
                        ],
                        [
                            [-reach + 0.35, 2.4],
                            [-2.6, 3],
                            [2.6, 3],
                            [reach - 0.4, 2.7],
                        ],
                    ],
                    put,
                ),
                0.007,
            ),
            cord,
        ],
        [
            wireGeometry(
                lay(
                    [
                        [
                            [-2.7, 0],
                            [2.7, 0],
                        ],
                    ],
                    put,
                ),
                0.016,
            ),
            '#a4502f',
        ],
    ];
}
