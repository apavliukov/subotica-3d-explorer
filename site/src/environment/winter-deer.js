// Deer of gold rods, wire mesh and strings of diodes on the north lawn. Shapes,
// sizes and places are fitted to field frames D03 and D05 and can be off by
// about 10%. No frame shows them lit. The owner approved the glow on 30 December 2026.
import {
    BufferAttribute,
    BufferGeometry,
    CatmullRomCurve3,
    CylinderGeometry,
    IcosahedronGeometry,
    Vector3,
} from 'three';
import { taperedRod } from '../kit/detail-mesh.js';
import { diodeGeometry, dimmed, warmWhite, wireGeometry } from '../kit/glow.js';

/** @import { DetailPart } from '../kit/detail-mesh.js' */
/** @import { GlowPart, Point } from '../kit/glow.js' */

const gold = '#8f7746';
const mesh = '#b3a888';
const leaf = '#85693a';
const clearDiode = '#f3eedb';
const plywood = '#c9c1ad';
const brass = '#b08a3c';
const yarn = '#a3182a';

/**
 * A tube of mesh along a line in the upright plane of the deer. `u` runs towards
 * the nose, `v` sideways. `high` is measured in the plane, `wide` across it.
 * @typedef {[u: number, y: number, high: number, wide: number, v?: number]} Station
 * @typedef {{ stations: Station[], rings: number, lines: number }} Limb
 */
/**
 * @typedef {{
 *   limbs: Limb[], legs: Limb[], ears: Point[][], antlers: Point[][],
 *   hooves: [Point, Point][], leaves: number,
 *   place: { x: number, z: number, turn: number }, bases: [u: number, v: number, long: number, wide: number][],
 *   nose?: { at: Point, radius: number }, stand?: { at: Point, side: number },
 * }} Deer
 */

/** @type {(x: number, z: number, turn: number) => (point: readonly number[]) => Point} */
const placing = (x, z, turn) => {
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    return ([u, y, v = 0]) => [x + u * cos - v * sin, y, z + u * sin + v * cos];
};

/**
 * Rings across a limb and lines along it.
 * @param {Limb} limb
 */
function weave({ stations, rings, lines }) {
    const line = new CatmullRomCurve3(stations.map(([u, y, , , v = 0]) => new Vector3(u, y, v)));
    const size = new CatmullRomCurve3(
        stations.map(([, , high, wide]) => new Vector3(high, wide, 0)),
    );
    /** @type {Point[][]} */
    const around = Array.from({ length: rings + 1 }, (_, i) => {
        const at = line.getPoint(i / rings);
        const { x, y } = line
            .getTangent(i / rings)
            .setZ(0)
            .normalize();
        const { x: high, y: wide } = size.getPoint(i / rings);
        return Array.from({ length: lines }, (_, j) => {
            const turn = (j * 2 * Math.PI) / lines;
            const lift = high * Math.cos(turn);
            return [at.x - y * lift, at.y + x * lift, at.z + wide * Math.sin(turn)];
        });
    });
    return {
        rings: around.map((ring) => [...ring, ring[0]]),
        lines: Array.from({ length: lines }, (_, j) => around.map((ring) => ring[j])),
    };
}

/**
 * Leaf-shaped plates of sheet metal along the lines of a body, seen from both sides.
 * @param {Point[][]} lines
 * @param {number} count
 */
function leaves(lines, count) {
    /** @type {number[]} */
    const positions = [];
    const [from, to, along, across, out] = Array.from({ length: 5 }, () => new Vector3());
    for (let i = 0; i < count; i++) {
        // Steps without a common factor with the number of lines or rings, so that no leaf repeats.
        const line = lines[(i * 5) % lines.length];
        const at = 2 + ((i * 11) % (line.length - 5));
        from.fromArray(line[at]);
        to.fromArray(line[at + 2]);
        along.subVectors(to, from);
        // Two neighbouring lines give the direction along the surface.
        out.fromArray(lines[(i * 5 + 1) % lines.length][at + 1])
            .sub(from)
            .cross(along)
            .normalize();
        across.crossVectors(along, out).setLength(0.1 * along.length());
        const middle = from.clone().lerp(to, 0.5);
        const [left, right] = [middle.clone().add(across), middle.clone().sub(across)];
        for (const [a, b, c] of [
            [from, left, to],
            [from, to, right],
        ])
            for (const p of [a, b, c, a, c, b]) positions.push(p.x, p.y, p.z);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
    geometry.computeVertexNormals();
    return geometry;
}

/** @param {readonly (readonly Point[])[]} paths @param {number} segments */
const smooth = (paths, segments) =>
    paths.map((path) =>
        new CatmullRomCurve3(path.map((p) => new Vector3(...p)))
            .getPoints(segments)
            .map((p) => /** @type {Point} */ (p.toArray())),
    );

/** @type {(v: number, stations: Station[]) => Station[]} */
const beside = (v, stations) => stations.map(([u, y, high, wide]) => [u, y, high, wide, v]);
/** @type {(points: Point[]) => Point[][]} The same shape on both sides. */
const pair = (points) => [points, points.map(([u, y, v]) => [u, y, -v])];

/** @type {Deer} The stag, 5.8 m tall with its antlers. */
const STAG = {
    limbs: [
        {
            // From the tail along the back and up the neck.
            rings: 46,
            lines: 22,
            stations: [
                [-1.8, 2.62, 0.05, 0.05],
                [-1.68, 2.55, 0.33, 0.3],
                [-1.35, 2.5, 0.55, 0.47],
                [-0.7, 2.5, 0.64, 0.5],
                [0.1, 2.48, 0.68, 0.5],
                [0.8, 2.49, 0.71, 0.53],
                [1.3, 2.62, 0.72, 0.5],
                [1.6, 2.98, 0.58, 0.42],
                [1.69, 3.38, 0.4, 0.33],
                [1.7, 3.7, 0.3, 0.27],
                [1.72, 3.98, 0.24, 0.22],
            ],
        },
        {
            rings: 11,
            lines: 12,
            stations: [
                [1.43, 4.13, 0.04, 0.04],
                [1.52, 4.13, 0.2, 0.17],
                [1.75, 4.13, 0.27, 0.22],
                [2, 4.12, 0.2, 0.17],
                [2.22, 4.13, 0.13, 0.12],
                [2.39, 4.15, 0.1, 0.1],
                [2.44, 4.15, 0.03, 0.03],
            ],
        },
    ],
    // The near front leg reaches forward, the near hind leg back.
    legs: [
        beside(-0.3, [
            [1.95, 0.16, 0.06, 0.06],
            [1.67, 0.8, 0.09, 0.08],
            [1.42, 1.35, 0.13, 0.11],
            [1.2, 1.95, 0.26, 0.17],
        ]),
        beside(0.3, [
            [0.43, 0.16, 0.06, 0.06],
            [0.27, 0.52, 0.08, 0.07],
            [0.45, 1.05, 0.1, 0.09],
            [0.85, 1.95, 0.25, 0.17],
        ]),
        beside(0.3, [
            [-0.5, 0.14, 0.06, 0.06],
            [-0.9, 0.8, 0.09, 0.08],
            [-1.24, 1.32, 0.12, 0.1],
            [-0.95, 1.98, 0.3, 0.18],
        ]),
        beside(-0.3, [
            [-2.04, 0.16, 0.06, 0.06],
            [-2.08, 0.62, 0.08, 0.08],
            [-1.84, 1.55, 0.13, 0.11],
            [-1.3, 2.1, 0.34, 0.19],
        ]),
    ].map((stations) => ({ stations, rings: 13, lines: 8 })),
    ears: [
        ...pair([
            [1.56, 4.12, 0.18],
            [1.36, 4.3, 0.36],
            [1.02, 4.2, 0.62],
        ]),
        ...pair([
            [1.56, 4.12, 0.18],
            [1.34, 4.18, 0.4],
            [1.02, 4.2, 0.62],
        ]),
        ...pair([
            [1.56, 4.12, 0.18],
            [1.3, 4.05, 0.36],
            [1.02, 4.2, 0.62],
        ]),
    ],
    antlers: [
        [
            [1.62, 4.36, 0.1],
            [1.35, 4.5, 0.45],
            [0.85, 4.6, 1],
            [0.5, 4.95, 1.28],
            [0.48, 5.4, 1.3],
            [0.7, 5.82, 1.05],
        ],
        [
            [1.55, 4.42, 0.2],
            [1.85, 4.62, 0.3],
            [2.05, 4.98, 0.32],
        ],
        [
            [1.2, 4.52, 0.62],
            [1.24, 4.72, 0.66],
            [1.36, 4.86, 0.66],
        ],
        [
            [0.85, 4.6, 1],
            [0.92, 4.8, 1.02],
            [1.04, 4.96, 0.98],
        ],
        [
            [0.5, 4.95, 1.28],
            [0.66, 5.1, 1.24],
            [0.86, 5.18, 1.12],
        ],
        [
            [0.48, 5.4, 1.3],
            [0.64, 5.5, 1.22],
            [0.84, 5.5, 1.08],
        ],
    ].flatMap((tine) => pair(/** @type {Point[]} */ (tine))),
    hooves: [
        [
            [2.06, 0.02, -0.3],
            [1.95, 0.18, -0.3],
        ],
        [
            [0.52, 0.02, 0.3],
            [0.43, 0.18, 0.3],
        ],
        [
            [-0.4, 0.02, 0.3],
            [-0.5, 0.16, 0.3],
        ],
        [
            [-1.98, 0.02, -0.3],
            [-2.04, 0.18, -0.3],
        ],
    ],
    leaves: 46,
    // Its nose points along the main front, away from the square.
    place: { x: 0, z: 0, turn: 0 },
    bases: [
        [1.25, 0, 2, 1],
        [-1.2, 0, 2, 1],
    ],
};

/** @type {Deer} The fawn, 2.2 m tall, with a front hoof on a stand and a ball for a nose. */
const FAWN = {
    limbs: [
        {
            rings: 24,
            lines: 14,
            stations: [
                [-0.7, 1.08, 0.03, 0.03],
                [-0.64, 1.04, 0.16, 0.14],
                [-0.42, 1.03, 0.22, 0.2],
                [0, 1.02, 0.22, 0.2],
                [0.3, 1.08, 0.27, 0.22],
                [0.45, 1.28, 0.24, 0.19],
                [0.45, 1.52, 0.17, 0.15],
                [0.42, 1.74, 0.13, 0.12],
            ],
        },
        {
            rings: 8,
            lines: 9,
            stations: [
                [0.24, 1.88, 0.02, 0.02],
                [0.3, 1.88, 0.12, 0.11],
                [0.45, 1.88, 0.14, 0.13],
                [0.6, 1.89, 0.1, 0.09],
                [0.7, 1.91, 0.06, 0.06],
            ],
        },
    ],
    legs: [
        ...[-0.13, 0.13].map((v) =>
            beside(v, [
                [-0.4, 0.1, 0.05, 0.05],
                [-0.52, 0.42, 0.055, 0.05],
                [-0.6, 0.66, 0.07, 0.06],
                [-0.5, 0.95, 0.16, 0.1],
            ]),
        ),
        beside(0.13, [
            [0.56, 0.1, 0.045, 0.045],
            [0.5, 0.45, 0.05, 0.05],
            [0.4, 0.9, 0.12, 0.09],
        ]),
        beside(-0.13, [
            [0.68, 0.8, 0.045, 0.045],
            [0.46, 0.86, 0.06, 0.055],
            [0.24, 1.02, 0.12, 0.09],
        ]),
    ].map((stations) => ({ stations, rings: 9, lines: 7 })),
    ears: pair([
        [0.32, 1.95, 0.08],
        [0.2, 2, 0.24],
        [0.06, 1.96, 0.34],
        [0.18, 1.92, 0.22],
        [0.32, 1.93, 0.08],
    ]),
    antlers: [
        [
            [0.38, 2, 0.05],
            [0.28, 2.08, 0.15],
            [0.22, 2.2, 0.24],
        ],
        [
            [0.28, 2.08, 0.15],
            [0.38, 2.14, 0.2],
            [0.42, 2.22, 0.2],
        ],
    ].flatMap((tine) => pair(/** @type {Point[]} */ (tine))),
    hooves: [
        ...[-0.13, 0.13].map(
            (v) =>
                /** @type {[Point, Point]} */ ([
                    [-0.36, 0.04, v],
                    [-0.4, 0.12, v],
                ]),
        ),
        [
            [0.6, 0.04, 0.13],
            [0.56, 0.12, 0.13],
        ],
        [
            [0.76, 0.74, -0.13],
            [0.68, 0.8, -0.13],
        ],
    ],
    leaves: 16,
    // It faces the stag, half towards the rail.
    place: { x: 0, z: 0, turn: 0 },
    bases: [
        [-0.42, 0, 0.75, 0.75],
        [0.68, 0, 0.75, 0.75],
    ],
    nose: { at: [0.8, 1.96, 0], radius: 0.095 },
    stand: { at: [0.75, 0.72, -0.13], side: 0.3 },
};

/** The south edge of the lawn: its corner by the path, then the way along the rail. */
const EDGE = { x: -29, z: -32, turn: Math.atan2(26, -37) };
/** @param {number} along @param {number} inside Metres from the corner and from the rail. */
const onLawn = (along, inside) => {
    const [x, , z] = placing(EDGE.x, EDGE.z, EDGE.turn)([along, 0, inside]);
    return { x, z, turn: EDGE.turn };
};
STAG.place = onLawn(15.4, 2.1);
FAWN.place = { ...onLawn(19.3, 2.2), turn: EDGE.turn + Math.PI + 0.7 };

/** A stool of rods with a round brass top. @param {Deer} deer @returns {GlowPart[]} */
function standParts({ stand, place }) {
    if (!stand) return [];
    const put = placing(place.x, place.z, place.turn);
    const { at, side } = stand;
    const [u, top, v] = at;
    const half = side / 2;
    /** @type {(y: number) => Point[]} */
    const square = (y) =>
        [-1, 1, 1, -1, -1].map((a, i) =>
            put([u + a * half, y, v + (i > 1 && i < 4 ? half : -half)]),
        );
    const [low, high] = [square(0.05), square(top - 0.06)];
    const [x, y, z] = put([u, top - 0.03, v]);
    return [
        [wireGeometry([low, high, ...low.slice(1).map((p, i) => [p, high[i + 1]])], 0.014), gold],
        [new CylinderGeometry(0.13, 0.13, 0.06, 14).translate(x, y, z), brass],
    ];
}

/** @param {Deer} deer @returns {{ glow: GlowPart[], bases: DetailPart[] }} */
function deerParts(deer) {
    const { limbs, legs, ears, antlers, hooves, leaves: count, place, bases, nose } = deer;
    const put = placing(place.x, place.z, place.turn);
    /** @type {(paths: readonly (readonly Point[])[]) => Point[][]} */
    const putAll = (paths) => paths.map((path) => path.map(put));
    const [body, ...rest] = limbs.map(weave);
    const legWeaves = legs.map(weave);
    const net = [body, ...rest, ...legWeaves];
    const horns = smooth(antlers, 10);
    // A hoof is a little wider than the leg it ends.
    const girth = 1.17 * legs[0].stations[0][2];
    // Four rods carry each leg, and every eighth ring of the body is one.
    const rods = [
        ...legWeaves.flatMap(({ lines }) => lines.filter((_, i) => i % 2 === 0)),
        ...body.rings.filter((_, i) => i % 9 === 5),
        ...smooth(ears, 6),
    ];
    const strings = putAll([...net.flatMap(({ lines }) => lines), ...horns]);
    const hoops = putAll(net.flatMap(({ rings }) => rings));
    return {
        glow: [
            [wireGeometry(putAll(rods), 0.014), gold],
            [wireGeometry(putAll(horns), 0.026), gold, dimmed(warmWhite, 0.06)],
            [wireGeometry(hoops, 0.0055), mesh, dimmed(warmWhite, 0.07)],
            [wireGeometry(strings, 0.0055), mesh, dimmed(warmWhite, 0.12)],
            [diodeGeometry(strings, { spacing: 0.13, radius: 0.012 }), clearDiode, warmWhite],
            [leaves(putAll(body.lines), count), leaf],
            ...standParts(deer),
            ...(nose
                ? [
                      /** @type {GlowPart} */ ([
                          new IcosahedronGeometry(nose.radius, 2).translate(...put(nose.at)),
                          yarn,
                      ]),
                  ]
                : []),
            ...hooves.map(
                ([toe, ankle]) =>
                    /** @type {GlowPart} */ ([
                        taperedRod(put(toe), put(ankle), 1.57 * girth, girth, 7),
                        leaf,
                    ]),
            ),
        ],
        bases: bases.map(([u, v, long, wide]) => {
            const [x, , z] = put([u, 0, v]);
            const plate = new CylinderGeometry(0.5, 0.5, 0.03, 20).scale(long, 1, wide);
            return [plate.rotateY(-place.turn).translate(x, 0.035, z), plywood];
        }),
    };
}

export function lawnDeer() {
    const herd = [STAG, FAWN].map(deerParts);
    return {
        glow: herd.flatMap(({ glow }) => glow),
        bases: herd.flatMap(({ bases }) => bases),
    };
}
