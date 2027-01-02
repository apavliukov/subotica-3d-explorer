import { InstancedMesh, Matrix4, Mesh, Vector3 } from 'three';
import { diodeGeometry, dimmed, glowGeometry, glowMaterial, wireGeometry } from '../kit/glow.js';
import { promenadePoint } from './promenade.js';
import section from './promenade.json' with { type: 'json' };
import { bareBranch } from './street-furniture.js';

/** @import { Scene } from 'three' */
/** @import { Glow, GlowPart, Point } from '../kit/glow.js' */
/** @import { Stall } from './winter-fair-layout.js' */
/** @import { Anchors } from './winter-fair.js' */

/** @type {Glow} */
const warm = [2, 1.45, 0.72];

// The part of the `lights` path that is strung, and the front post wrapped down
// to the counter. N14 shows one dense post among dark fronts. 13 and 14 stay dark.
/** @type {Record<number, { run?: [number, number], post?: number }>} */
const fronts = {
    1: { run: [0, 1] },
    9: { run: [0, 2] },
    16: { run: [0, 1] },
    20: { run: [0, 2], post: -1 },
    22: { post: -1 },
    23: { run: [0, 1] },
    25: { run: [1, 2], post: 1 },
    29: { run: [0, 1] },
};

const house = section.houseTrees,
    lawn = section.width - section.treesFromRail;
/**
 * Trees by x station and row, height of the ties, loops, and whether stars hang
 * at the joins. N14 shows three loops, N12 paired stars. Which trees, and every
 * link along a row, is a guess. Low lawn crowns between -36 and -20 carry none.
 * @typedef {[x: number, row: number]} Place
 * @type {[from: Place, to: Place, height: number, loops: number, stars?: boolean][]}
 */
export const spans = [
    [[-52, lawn], [-46.5, house], 5.5, 3],
    [[-44, lawn], [-39.6, house], 6.4, 3, true],
    [[-12, lawn], [-10.5, house], 5.3, 3],
    [[-4, lawn], [-4, house], 5.3, 3, true],
    [[-52, lawn], [-44, lawn], 5.9, 2],
    [[-34, house], [-28.5, house], 5.8, 2],
    [[-23, house], [-17, house], 5.8, 2],
    [[-4, house], [1, house], 5.8, 2],
];

/** @param {Scene} scene */
function promenadeTrees(scene) {
    /** @type {Matrix4[]} */
    const poses = [];
    scene.traverse((mesh) => {
        if (!(mesh instanceof InstancedMesh) || mesh.name !== 'Square trees') return;
        for (let i = 0; i < mesh.count; i++) {
            const pose = new Matrix4();
            mesh.getMatrixAt(i, pose);
            poses.push(pose);
        }
    });
    return ([x, row]) => {
        const [px, pz] = promenadePoint(x, row);
        return poses.find(({ elements: e }) => Math.hypot(e[12] - px, e[14] - pz) < 0.1);
    };
}

/** The joint of a branch that reaches towards the other tree near the wanted height. */
function tie(pose, towards, height) {
    const other = new Vector3().setFromMatrixPosition(towards);
    let best = new Vector3(),
        least = Infinity;
    for (let i = 0; i < 7; i++) {
        const { fork, twig } = bareBranch(i);
        for (const joint of [fork, twig]) {
            const at = new Vector3().fromArray(joint).applyMatrix4(pose);
            const cost = 1.5 * Math.abs(at.y - height) + Math.hypot(at.x - other.x, at.z - other.z);
            if (cost < least) [best, least] = [at, cost];
        }
    }
    return best;
}

/** Loops between two points, tied up every `1 / loops` of the way. */
function swag(from, to, loops, dip, steps) {
    return Array.from({ length: loops * steps + 1 }, (_, i) => {
        const t = (i % steps) / steps;
        const at = new Vector3().lerpVectors(from, to, i / (loops * steps));
        at.y -= 4 * dip * t * (1 - t) * (0.88 + 0.12 * Math.cos(5 * Math.floor(i / steps)));
        return at.toArray();
    });
}

/** Lit stretches of a swag with dark gaps of uneven length between them. */
function clusters(path, seed) {
    const lit = [];
    for (let i = 0, n = seed; i < path.length - 1; n++) {
        const end = Math.min(path.length - 1, i + 2 + ((n * 7) % 4));
        lit.push(path.slice(i, end + 1));
        i = end + (n % 3 ? 1 : 0);
    }
    return lit;
}

/** @param {Scene} scene */
export function fairGarlands(scene) {
    /** @type {Point[][]} */
    const cords = [],
        fine = [],
        dense = [],
        wires = [],
        bulbs = [],
        stars = [];
    /** @type {Mesh | undefined} */
    let mesh;

    function hangOverhead() {
        const find = promenadeTrees(scene);
        for (const [n, [a, b, height, loops, starry]] of spans.entries()) {
            const near = find(a),
                far = find(b);
            if (!near || !far) continue;
            const from = tie(near, far, height),
                to = tie(far, near, height);
            const path = swag(from, to, loops, loops === 3 ? 0.5 : 0.42, 8);
            wires.push(path, [from.toArray(), to.toArray()]);
            bulbs.push(...clusters(path, n));
            // A second strand crosses the first, so the points do not form a rule.
            if (loops === 3)
                bulbs.push(
                    ...clusters(
                        path.map(([x, y, z], i) => [x, y + 0.06 * Math.sin(i * 2.1 + n), z]),
                        n + 2,
                    ),
                );
            if (!starry) continue;
            const across = to.clone().sub(from).setY(0).normalize();
            for (const join of [1, 2]) {
                const middle = new Vector3().lerpVectors(from, to, join / 3);
                middle.y -= 0.3;
                // Five points at the first join, eight sharper ones at the second.
                const points = join === 1 ? 5 : 8;
                stars.push(
                    Array.from({ length: 2 * points + 1 }, (_, i) => {
                        const r = i % 2 ? 0.11 : 0.27;
                        const turn = (i * Math.PI) / points;
                        const at = middle.clone().addScaledVector(across, r * Math.sin(turn));
                        at.y += r * Math.cos(turn);
                        return at.toArray();
                    }),
                );
            }
        }
    }

    return {
        /** @param {Stall} stall @param {Anchors} anchors */
        dress({ number, width, depth, x, z, turn }, { lights }) {
            const { run, post } = fronts[number] ?? {};
            const place = (/** @type {number[][]} */ path) =>
                path.map(([a, y, b]) => {
                    const at = new Vector3(a, y, b).applyAxisAngle(new Vector3(0, 1, 0), turn);
                    return /** @type {Point} */ ([at.x + x, y, at.z + z]);
                });
            if (run) {
                for (let i = run[0]; i < run[1]; i++) {
                    const [from, to] = [lights[i], lights[i + 1]].map((p) =>
                        new Vector3().fromArray(p),
                    );
                    const loops = Math.round(from.distanceTo(to) / (number === 23 ? 0.85 : 0.5));
                    const path = place(swag(from, to, loops, number === 23 ? 0.13 : 0.05, 4));
                    cords.push(path);
                    fine.push(path);
                }
            }
            if (post) {
                const top = lights[post < 0 ? 0 : lights.length - 1];
                const side = post * (width / 2 - 0.03);
                const wrap = Array.from({ length: 15 }, (_, i) => [
                    side + 0.07 * (i % 2 ? 1 : -1),
                    top[1] - 0.12 - i * 0.075,
                    depth / 2 + 0.1,
                ]);
                const path = place(wrap);
                cords.push(place([top, wrap[0]]), path);
                dense.push(path);
            }
        },
        hang() {
            hangOverhead();
            /** @type {GlowPart[]} */
            const parts = [
                [wireGeometry(cords, 0.005), '#3b4038', dimmed(warm, 0.05)],
                [diodeGeometry(fine, { spacing: 0.12, radius: 0.016 }), '#f6ecd2', warm],
                [diodeGeometry(dense, { spacing: 0.085, radius: 0.016 }), '#f6ecd2', warm],
                [wireGeometry(wires, 0.008), '#2d302c', dimmed(warm, 0.03)],
                [diodeGeometry(bulbs, { spacing: 0.16, radius: 0.023 }), '#f6ecd2', warm],
                [wireGeometry(stars, 0.014), '#d8cfb4', warm],
            ];
            const filled = parts.filter(([part]) => part.getAttribute('position').count);
            mesh = new Mesh(glowGeometry(filled), glowMaterial);
            mesh.name = 'Winter fair garlands';
            mesh.receiveShadow = true;
            scene.add(mesh);
        },
        remove() {
            mesh?.removeFromParent();
            mesh?.geometry.dispose();
        },
    };
}
