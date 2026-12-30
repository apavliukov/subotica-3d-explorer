// What stands at the New Fountain in winter: a fountain of metal frames strung
// with diodes on the dry pad, and three tinsel swans on a frame between the
// benches. Shapes, sizes and places are fitted to field frames D48-D51 and can
// be off by about 10%. No frame shows them lit, so the glow is a guess.
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Matrix4, Mesh, Vector3 } from 'three';
import { taperedRod } from '../kit/detail-mesh.js';
import { diodeGeometry, glowGeometry, glowMaterial, wireGeometry } from '../kit/glow.js';
import { hitsRectangle } from './collision.js';

/** @import { Glow, GlowPart, Point } from '../kit/glow.js' */
/** @typedef {[number, number]} Flat */

const metal = '#82888d';
const clearWire = '#a3a8a6';
const clearDiode = '#f1eedd';
/** @type {Glow} */
const warmWhite = [2, 1.75, 1.3];
/** @type {Glow} */
const blue = [0.25, 0.5, 2];
/** A wire between bright diodes catches some of their light. */
const dimmed = (/** @type {Glow} */ [r, g, b], level) =>
    /** @type {Glow} */ ([r * level, g * level, b * level]);

// The wire fountain has three jets of each kind, 120 degrees apart. A jet is a
// pair of nested parabolas in one upright plane, with strings between them.
const CENTER = { x: 96.1, z: -9.64 };
const THIRD = (2 * Math.PI) / 3;
const radians = (degrees) => (degrees * Math.PI) / 180;
/**
 * `apex` is the distance of the tops from the axis. The feet stand `out` beyond it
 * and `back` towards the axis.
 * @typedef {{ turn: number, apex: number, outer: { height: number, out: number, back: number },
 *   inner: { height: number, out: number, back: number }, braces: number[] }} Jet
 */
/** @type {Jet[]} */
const JETS = [
    {
        turn: radians(35),
        apex: 0.31,
        outer: { height: 4.65, out: 0.37, back: 0.27 },
        inner: { height: 4.05, out: 0.15, back: 0.11 },
        braces: [0.25, 0.55, 0.8],
    },
    {
        turn: radians(110),
        apex: 0.63,
        outer: { height: 3.45, out: 0.68, back: 0.56 },
        inner: { height: 2.8, out: 0.31, back: 0.25 },
        braces: [0.4, 0.72],
    },
    {
        turn: radians(67),
        apex: 0.95,
        outer: { height: 2.29, out: 1.87, back: 0.82 },
        inner: { height: 1.72, out: 0.89, back: 0.6 },
        braces: [0, 0.55, 0.8],
    },
];
const ROW = 0.105;

/** @param {GlowPart[]} parts */
function addWireFountain(parts) {
    /** @type {Point[][]} */
    const frames = [];
    /** @type {Point[][]} */
    const braces = [];
    /** @type {Point[][]} */
    const strings = [];
    for (const jet of JETS) {
        for (let i = 0; i < 3; i++) {
            const turn = jet.turn + i * THIRD;
            const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
            /** @type {(r: number, y: number) => Point} */
            const place = (r, y) => [CENTER.x + r * cos, y, CENTER.z + r * sin];
            // `q` runs from the foot by the axis, -1, over the apex to the outer foot, 1.
            const on = ({ height, out, back }, q) =>
                place(jet.apex + q * (q < 0 ? back : out), 0.03 + height * (1 - q * q));
            for (const arch of [jet.outer, jet.inner])
                frames.push(Array.from({ length: 19 }, (_, j) => on(arch, j / 9 - 1)));
            const tie = (q) => [on(jet.outer, q), on(jet.inner, q)];
            frames.push(tie(-1), tie(1));
            for (const q of jet.braces) braces.push(...(q ? [tie(q), tie(-q)] : [tie(q)]));
            for (const way of [-1, 1]) {
                const half = way < 0 ? jet.outer.back : jet.outer.out;
                for (let q = 0.04; q < 0.99;) {
                    const from = on(jet.outer, way * q);
                    const to = on(jet.inner, way * q);
                    // A string sags between its two ties.
                    const sag = 0.12 * Math.hypot(from[0] - to[0], from[2] - to[2]);
                    const middle = /** @type {Point} */ (
                        from.map((value, k) => (value + to[k]) / 2 - (k === 1 ? sag : 0))
                    );
                    strings.push([from, middle, to]);
                    q += ROW / Math.hypot(half, 2 * q * jet.outer.height);
                }
            }
        }
    }
    // Rings tie the tall jets together.
    for (const [height, radius] of [
        [3.45, 0.13],
        [2.3, 0.2],
        [0.05, 0.2],
    ]) {
        braces.push(
            Array.from({ length: 10 }, (_, i) => {
                const turn = (i * 2 * Math.PI) / 9;
                return [
                    CENTER.x + radius * Math.cos(turn),
                    height,
                    CENTER.z + radius * Math.sin(turn),
                ];
            }),
        );
    }
    parts.push(
        [wireGeometry(frames, 0.021), metal],
        [wireGeometry(braces, 0.014), metal],
        [wireGeometry(strings, 0.004), clearWire, dimmed(warmWhite, 0.12)],
        [diodeGeometry(strings, { spacing: 0.11, radius: 0.011 }), clearDiode, warmWhite],
    );
}

// The frame of the swans climbs out of the dry granite recess and runs down to
// the paving towards the pad. `u` runs that way from its upright posts, `v`
// across it.
const FRAME = { x: 98.27, z: -23.46, turn: radians(82), width: 2.27, back: 0.72, length: 2.46 };
const [ALONG_X, ALONG_Z] = [Math.cos(FRAME.turn), Math.sin(FRAME.turn)];
/** @type {(u: number, y: number, v: number) => Point} */
const onFrame = (u, y, v) => [
    FRAME.x + u * ALONG_X - v * ALONG_Z,
    y,
    FRAME.z + u * ALONG_Z + v * ALONG_X,
];
/** @type {Flat[]} The bent ribs, seen from the side. */
const RIB = [
    [-0.72, 0.4],
    [-0.65, 0.78],
    [-0.45, 1.12],
    [-0.1, 1.32],
    [0.4, 1.34],
    [0.8, 1.2],
    [1.15, 0.86],
    [1.55, 0.46],
    [2, 0.17],
    [2.46, 0.04],
];
const RIBS = 24;

/** @param {GlowPart[]} parts */
function addSwanFrame(parts) {
    const half = FRAME.width / 2;
    /** @type {Point[][]} */
    const rods = [];
    /** @type {Point[][]} */
    const ribs = [];
    for (let i = 0; i <= RIBS; i++) {
        const v = -half + (i * FRAME.width) / RIBS;
        ribs.push(RIB.map(([u, y]) => onFrame(u, y, v)));
    }
    for (const v of [-half, 0, half]) {
        rods.push(
            [onFrame(0, 0.02, v), onFrame(0, 1.3, v), onFrame(FRAME.length, 0.03, v)],
            [onFrame(1, 0.02, v), onFrame(1, 0.8, v)],
            [onFrame(0, 0.02, v), onFrame(FRAME.length, 0.02, v)],
            [onFrame(-FRAME.back, 0.4, v), onFrame(0, 0.4, v)],
        );
    }
    for (const [u, y] of [
        [-FRAME.back, 0.4],
        [0, 1.3],
        [1, 0.8],
        [0, 0.02],
        [FRAME.length, 0.03],
    ])
        rods.push([onFrame(u, y, -half), onFrame(u, y, half)]);
    parts.push(
        [wireGeometry(rods, 0.021), metal],
        [wireGeometry(ribs, 0.008), '#34363b', dimmed(blue, 0.1)],
        [diodeGeometry(ribs, { spacing: 0.13, radius: 0.013 }), '#5a63a0', blue],
    );
}

/**
 * One swan faces +u. A body and a neck are rings along a line, and tufts of
 * tinsel stand out from them.
 * @typedef {[u: number, y: number, wide: number, high: number]} Station
 * @type {Station[]}
 */
const BODY = [
    [-0.8, 0.62, 0.02, 0.02],
    [-0.68, 0.54, 0.13, 0.1],
    [-0.48, 0.44, 0.25, 0.21],
    [-0.2, 0.36, 0.35, 0.31],
    [0.12, 0.34, 0.38, 0.34],
    [0.4, 0.37, 0.34, 0.34],
    [0.6, 0.42, 0.24, 0.26],
    [0.71, 0.47, 0.1, 0.12],
    [0.73, 0.48, 0.01, 0.01],
];
const NECK = [
    [0.5, 0.55, 0.15],
    [0.54, 0.75, 0.1],
    [0.45, 0.95, 0.078],
    [0.38, 1.12, 0.074],
    [0.39, 1.26, 0.075],
    [0.48, 1.35, 0.085],
    [0.6, 1.34, 0.095],
    [0.7, 1.27, 0.07],
    [0.74, 1.24, 0.045],
];
const AROUND = 12;
const tinsel = ['#e4e9ee', '#f4f7f9', '#cfd8e2'];
/** @type {Glow} */
const paleGlow = [0.2, 0.25, 0.32];

/** @type {(value: number) => number} A steady pseudo-random number below one. */
const noise = (value) => {
    const x = Math.sin(value * 12.9898) * 43758.5453;
    return x - Math.floor(x);
};

/** @returns {{ rings: Vector3[][], centers: Vector3[] }[]} */
function swanLimbs() {
    const body = BODY.map(([u, y, wide, high]) => ({
        center: new Vector3(u, y, 0),
        ring: Array.from({ length: AROUND }, (_, i) => {
            const turn = (i * 2 * Math.PI) / AROUND;
            return new Vector3(u, y + high * Math.cos(turn), wide * Math.sin(turn));
        }),
    }));
    const curve = new CatmullRomCurve3(NECK.map(([u, y]) => new Vector3(u, y, 0)));
    const steps = 18;
    const neck = Array.from({ length: steps + 1 }, (_, i) => {
        const t = i / steps;
        const at = t * (NECK.length - 1);
        const low = Math.min(Math.floor(at), NECK.length - 2);
        const radius = NECK[low][2] + (at - low) * (NECK[low + 1][2] - NECK[low][2]);
        const center = curve.getPoint(t);
        const { x, y } = curve.getTangent(t);
        return {
            center,
            ring: Array.from({ length: AROUND }, (_, j) => {
                const turn = (j * 2 * Math.PI) / AROUND;
                const lift = radius * Math.cos(turn);
                // Square to the neck, turning the same way as the body.
                return new Vector3(
                    center.x - y * lift,
                    center.y + x * lift,
                    radius * Math.sin(turn),
                );
            }),
        };
    });
    // Two raised wing tips above the tail.
    const wings = [-1, 1].map((way) =>
        [
            [-0.25, 0.6, 0.16],
            [-0.5, 0.66, 0.11],
            [-0.68, 0.78, 0.05],
            [-0.72, 0.82, 0.008],
        ]
            .reverse()
            .map(([u, y, radius]) => {
                const center = new Vector3(u, y, way * 0.16);
                return {
                    center,
                    ring: Array.from({ length: AROUND }, (_, j) => {
                        const turn = (j * 2 * Math.PI) / AROUND;
                        return new Vector3(
                            u,
                            y + radius * Math.cos(turn),
                            center.z + radius * Math.sin(turn),
                        );
                    }),
                };
            }),
    );
    return [body, neck, ...wings].map((limb) => ({
        rings: limb.map(({ ring }) => ring),
        centers: limb.map(({ center }) => center),
    }));
}

/** One swan at the origin. @returns {GlowPart[]} */
function swanParts() {
    /** @type {GlowPart[]} */
    const parts = [];
    /** @type {number[][]} */
    const shades = tinsel.map(() => []);
    let seed = 1;
    const triangle = (a, b, c, shade) => {
        for (const { x, y, z } of [a, b, c]) shades[shade].push(x, y, z);
    };
    const outward = new Vector3();
    const [root, tip, spread] = [new Vector3(), new Vector3(), new Vector3()];
    for (const { rings, centers } of swanLimbs()) {
        for (let i = 1; i < rings.length; i++) {
            for (let j = 0; j < AROUND; j++) {
                const k = (j + 1) % AROUND;
                const [a, b, c, d] = [rings[i - 1][j], rings[i - 1][k], rings[i][k], rings[i][j]];
                triangle(a, c, b, 0);
                triangle(a, d, c, 0);
                const area = a.distanceTo(b) * a.distanceTo(d);
                for (let n = Math.ceil(area * 230); n > 0; n--) {
                    const [s, t] = [noise(seed + 0.3), noise(seed + 0.6)];
                    root.copy(a).lerp(b, s).lerp(tip.copy(d).lerp(c, s), t);
                    outward.copy(centers[i - 1]).lerp(centers[i], t);
                    outward.subVectors(root, outward).normalize();
                    spread
                        .set(noise(seed) - 0.5, noise(seed + 0.1) - 0.5, noise(seed + 0.2) - 0.5)
                        .cross(outward)
                        .setLength(0.017);
                    tip.copy(root)
                        .addScaledVector(outward, 0.035 + 0.025 * s)
                        .addScaledVector(spread, 2 * (t - 0.5));
                    const [left, right] = [root.clone().add(spread), root.clone().sub(spread)];
                    const shade = seed++ % tinsel.length;
                    triangle(left, right, tip, shade);
                    triangle(right, left, tip, shade);
                }
            }
        }
    }
    for (const [i, positions] of shades.entries()) {
        const geometry = new BufferGeometry();
        geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
        geometry.computeVertexNormals();
        parts.push([geometry, tinsel[i], dimmed(paleGlow, 0.6 + 0.5 * i)]);
    }
    const at = (u, y, v = 0) => [u, y, v];
    // The black mask runs from the eyes to the gold beak.
    parts.push(
        [taperedRod(at(0.68, 1.29), at(0.79, 1.21), 0.075, 0.05, 7), '#17181a'],
        [taperedRod(at(0.78, 1.22), at(0.88, 1.12), 0.052, 0.022, 7), '#a8853f'],
    );
    for (const way of [-1, 1])
        parts.push([
            taperedRod(at(0.63, 1.375, way * 0.05), at(0.71, 1.33, way * 0.085), 0.03, 0.02, 5),
            '#17181a',
        ]);
    return parts;
}

/** @param {GlowPart[]} parts */
function addSwans(parts) {
    const swan = swanParts();
    for (const [u, y, v, tilt] of [
        [0, 1.33, 0, 0],
        [1.92, 0.3, -0.56, 11],
        [1.84, 0.33, 0.56, 11],
    ]) {
        const place = new Matrix4()
            .makeRotationZ(-radians(tilt))
            .premultiply(new Matrix4().makeRotationY(-FRAME.turn))
            .setPosition(...onFrame(u, y, v));
        for (const [part, shade, glow] of swan)
            parts.push([part.clone().applyMatrix4(place), shade, glow]);
    }
}

/** @param {string} name @param {GlowPart[]} parts */
function glowing(name, parts) {
    const mesh = new Mesh(glowGeometry(parts), glowMaterial);
    mesh.name = name;
    return mesh;
}

export function createWinterNewFountain() {
    /** @type {GlowPart[]} */
    const fountain = [];
    addWireFountain(fountain);
    /** @type {GlowPart[]} */
    const swans = [];
    addSwanFrame(swans);
    addSwans(swans);
    // The lower swans lean out over the front edge of the frame.
    const [back, front] = [-FRAME.back, FRAME.length + 0.25];
    const [middleX, , middleZ] = onFrame((back + front) / 2, 0, 0);
    return {
        meshes: [
            glowing('New Fountain light frames', fountain),
            glowing('New Fountain swans', swans),
        ],
        /**
         * Only the swans: nobody walks on the pad in any season.
         * @type {import('./seasonal-obstacles.js').Obstacle}
         */
        hits: (x, z, clearance) =>
            hitsRectangle(
                x - middleX,
                z - middleZ,
                ALONG_X,
                -ALONG_Z,
                front - back,
                FRAME.width,
                clearance,
            ),
    };
}
