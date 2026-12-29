import { complexion, hairColour, outerwear } from './npc-colours.js';
import { BoxGeometry, CapsuleGeometry, CylinderGeometry, SphereGeometry } from 'three';
import { detailGeometry, taperedRod } from '../kit/detail-mesh.js';

/** @import { BufferGeometry } from 'three' */
/** @import { DetailPart } from '../kit/detail-mesh.js' */

// Invented furnishings and workers: no photo shows the inside of the kiosks.
// Local +Z points at the serving hatch and Y is the height above the paving.
const steel = '#cfd3d2';
const darkSteel = '#6f7674';
const board = '#d8ab72';
const flour = '#fbf6ea';
const crust = '#d8913c';
const TABLE = 1;

/** @returns {{ box: Function, ball: Function, tin: Function, parts: DetailPart[] }} */
function kit() {
    /** @type {DetailPart[]} */
    const parts = [];
    return {
        parts,
        box: (w, h, d, x, y, z, color) =>
            parts.push([new BoxGeometry(w, h, d).translate(x, y, z), color]),
        ball: (rx, ry, rz, x, y, z, color) =>
            parts.push([new SphereGeometry(1, 12, 8).scale(rx, ry, rz).translate(x, y, z), color]),
        tin: (r, h, x, y, z, color) =>
            parts.push([new CylinderGeometry(r, r, h, 14).translate(x, y, z), color]),
    };
}

// A worktable behind the hatch and two shelves on the rear wall.
function furnish({ box }) {
    box(1.2, 0.05, 0.6, 0, TABLE - 0.025, 0.93, board);
    for (const x of [-0.58, 0.58]) box(0.06, 0.87, 0.4, x, 0.53, 0.88, darkSteel);
    for (const y of [1.32, 1.68]) box(0.98, 0.03, 0.24, 0, y, -1.09, board);
}

/** @returns {DetailPart[]} */
export function langosInterior() {
    const { box, ball, tin, parts } = kit();
    furnish({ box });
    // A fryer with two pieces of dough in the oil, left of the cook.
    box(0.44, 0.2, 0.38, -0.42, TABLE + 0.1, 0.86, steel);
    box(0.38, 0.012, 0.32, -0.42, TABLE + 0.2, 0.86, '#d89a2c');
    for (const x of [-0.51, -0.33]) ball(0.085, 0.022, 0.1, x, TABLE + 0.213, 0.86, '#f0c069');
    // The langos being topped, then bowls of sour cream and cheese.
    tin(0.17, 0.012, 0.08, TABLE + 0.006, 0.9, '#f2ede0');
    ball(0.15, 0.028, 0.14, 0.08, TABLE + 0.022, 0.9, crust);
    ball(0.105, 0.018, 0.1, 0.08, TABLE + 0.042, 0.9, flour);
    for (let i = 0; i < 12; i++) {
        const r = 0.085 * Math.sqrt((i + 0.5) / 12);
        parts.push([
            new BoxGeometry(0.045, 0.008, 0.009)
                .rotateY(i * 1.7)
                .translate(
                    0.08 + r * Math.cos(i * 2.4),
                    TABLE + 0.062,
                    0.9 + r * Math.sin(i * 2.4),
                ),
            '#f2b91f',
        ]);
    }
    for (const [x, z, color] of [
        [0.4, 0.8, flour],
        [0.5, 0.99, '#f2c230'],
    ]) {
        tin(0.085, 0.09, x, TABLE + 0.045, z, steel);
        ball(0.076, 0.045, 0.076, x, TABLE + 0.09, z, color);
    }
    for (const x of [-0.36, -0.12, 0.12, 0.36]) {
        tin(0.075, 0.16, x, 1.415, -1.08, x < 0 ? '#c8553d' : '#e2d6b8');
        ball(0.1, 0.055, 0.09, x, 1.74, -1.08, '#f3dfb4');
    }
    return parts;
}

/** @returns {DetailPart[]} */
export function pastryInterior() {
    const { box, ball, tin, parts } = kit();
    furnish({ box });
    // The oven stands on the right wall, with a lit window and a tray of buns.
    box(0.42, 1.5, 0.62, 0.92, 0.85, -0.12, darkSteel);
    box(0.02, 0.36, 0.48, 0.705, 1.38, -0.12, '#ffb347');
    box(0.024, 0.025, 0.5, 0.7, 1.35, -0.12, darkSteel);
    for (const z of [-0.26, -0.12, 0.02]) ball(0.012, 0.045, 0.06, 0.695, 1.4, z, '#9a5418');
    box(0.03, 0.03, 0.5, 0.68, 1.12, -0.12, steel);
    // Dough under the rolling pin, with finished pastry on both sides.
    box(0.62, 0.006, 0.4, 0, TABLE + 0.003, 0.88, flour);
    ball(0.21, 0.028, 0.15, 0, TABLE + 0.012, 0.88, '#f1d9a6');
    for (const x of [-0.53, -0.4])
        for (const z of [0.76, 0.89, 1.02]) ball(0.058, 0.045, 0.058, x, TABLE + 0.035, z, crust);
    tin(0.12, 0.02, 0.47, TABLE + 0.01, 0.9, steel);
    for (const [x, z] of [
        [0.43, 0.86],
        [0.52, 0.88],
        [0.47, 0.96],
    ])
        ball(0.055, 0.04, 0.045, x, TABLE + 0.05, z, '#c47a2d');
    for (const y of [1.335, 1.695])
        for (const x of [-0.38, -0.19, 0, 0.19, 0.38])
            ball(0.082, 0.062, 0.085, x, y + 0.055, -1.07, x % 0.38 ? '#c9812f' : crust);
    return parts;
}

export function gyrosInterior() {
    const { box, tin, parts } = kit();
    furnish({ box });
    // Vertical spit, glowing back plate and drip tray beside the hatch.
    box(0.34, 0.68, 0.05, -0.43, 1.34, 0.66, darkSteel);
    box(0.28, 0.56, 0.02, -0.43, 1.34, 0.69, '#ed7233');
    tin(0.16, 0.03, -0.43, 1.015, 0.87, steel);
    tin(0.014, 0.7, -0.43, 1.36, 0.87, steel);
    for (let i = 0; i < 9; i++)
        tin(0.074 + i * 0.008, 0.055, -0.43, 1.11 + i * 0.054, 0.87, i % 2 ? '#99441e' : '#c46a32');
    tin(0.16, 0.014, 0.06, 1.007, 0.88, '#f1cb88');
    for (const [i, color] of ['#65952f', '#c53221', '#93451f'].entries()) {
        box(0.17, 0.07, 0.13, 0.44, 1.035, 0.75 + i * 0.15, steel);
        box(0.15, 0.02, 0.11, 0.44, 1.07, 0.75 + i * 0.15, color);
        box(0.14, 0.014, 0.04, 0.06, 1.023, 0.84 + i * 0.044, color);
    }
    return parts;
}

export function pizzaInterior() {
    const { box, ball, tin, parts } = kit();
    furnish({ box });
    box(0.42, 1.5, 0.62, 0.92, 0.85, -0.12, darkSteel);
    box(0.02, 0.24, 0.48, 0.705, 1.38, -0.12, '#ff9a34');
    ball(0.21, 0.028, 0.21, 0, TABLE + 0.012, 0.88, '#f1d9a6');
    for (const x of [-0.42, 0.42]) {
        tin(0.17, 0.022, x, 1.011, 0.93, crust);
        tin(0.15, 0.01, x, 1.027, 0.93, '#c63020');
        tin(0.14, 0.01, x, 1.037, 0.93, '#ffcc57');
        for (let i = 0; i < 6; i++)
            tin(
                0.027,
                0.009,
                x + 0.09 * Math.cos((i * Math.PI) / 3),
                1.046,
                0.93 + 0.09 * Math.sin((i * Math.PI) / 3),
                '#ae3022',
            );
    }
    return parts;
}

/**
 * A person at the table, from the shoes up. Arms belong to `workerArms` when
 * they move on their own.
 * @param {{ skin: number, hair: number, shirt: number, scarf?: string }} look
 */
function person({ skin, hair, shirt, scarf }) {
    const { box, ball, tin, parts } = kit();
    const z = 0.36;
    for (const x of [-0.1, 0.1]) box(0.14, 0.78, 0.17, x, 0.49, z, '#3a4150');
    parts.push([
        new CapsuleGeometry(0.19, 0.34, 4, 12).scale(1.1, 1, 0.72).translate(0, 1.16, z),
        shirt,
    ]);
    box(0.33, 0.62, 0.03, 0, 1.03, z + 0.135, flour);
    for (const x of [-0.11, 0.11]) box(0.035, 0.22, 0.02, x, 1.38, z + 0.125, flour);
    tin(0.055, 0.1, 0, 1.46, z, skin);
    ball(0.105, 0.13, 0.11, 0, 1.59, z, skin);
    ball(0.018, 0.022, 0.022, 0, 1.58, z + 0.11, skin);
    for (const x of [-0.04, 0.04]) ball(0.012, 0.014, 0.008, x, 1.615, z + 0.1, '#2b2523');
    if (scarf) {
        ball(0.118, 0.115, 0.122, 0, 1.645, z - 0.018, scarf);
        ball(0.06, 0.05, 0.05, 0, 1.57, z - 0.13, scarf);
        box(0.055, 0.012, 0.01, 0, 1.532, z + 0.1, '#a5463f');
    } else {
        ball(0.111, 0.1, 0.108, 0, 1.63, z - 0.022, hair);
        for (const x of [-0.028, 0.028]) ball(0.034, 0.013, 0.014, x, 1.55, z + 0.105, hair);
        tin(0.112, 0.1, 0, 1.73, z, flour);
        ball(0.145, 0.08, 0.145, 0, 1.81, z, flour);
    }
    return parts;
}

/**
 * @param {number} side
 * @param {readonly number[]} hand
 * @returns {DetailPart[]}
 */
function arm(side, hand, shirt, skin) {
    const shoulder = [side * 0.21, 1.37, 0.36];
    const elbow = [side * 0.29, 1.14, 0.47];
    return [
        [new SphereGeometry(0.07, 10, 7).translate(shoulder[0], shoulder[1], shoulder[2]), shirt],
        [taperedRod(shoulder, elbow, 0.062, 0.052, 8), shirt],
        [new SphereGeometry(0.052, 8, 6).translate(elbow[0], elbow[1], elbow[2]), shirt],
        [taperedRod(elbow, hand, 0.045, 0.034, 8), skin],
        [new SphereGeometry(0.043, 8, 6).translate(hand[0], hand[1], hand[2]), skin],
    ];
}

/**
 * What a worker moves: a mesh turning about a sideways axis at `pivot`.
 * @typedef {{
 *     still: DetailPart[],
 *     moving: BufferGeometry,
 *     pivot: [y: number, z: number],
 *     turn: (seconds: number) => number,
 * }} Worker
 */

/** @returns {Worker} */
export function langosCook() {
    const [shirt, skin] = [outerwear(0x4f7d8c), complexion(0xd9a07a)];
    /** @type {[number, number]} */
    const pivot = [1.37, 0.36];
    const hand = [0.1, 1.2, 0.8];
    /** @type {DetailPart[]} */
    const moving = arm(1, hand, shirt, skin);
    for (const [x, y, z] of [
        [-0.02, -0.05, 0.01],
        [0.02, -0.075, 0.03],
        [0, -0.1, -0.01],
    ])
        moving.push([
            new BoxGeometry(0.035, 0.008, 0.008).translate(hand[0] + x, hand[1] + y, hand[2] + z),
            '#f2c230',
        ]);
    return {
        still: [
            ...person({ skin, hair: 0, shirt, scarf: '#c8483a' }),
            ...arm(-1, [-0.12, 1.06, 0.8], shirt, skin),
        ],
        moving: detailGeometry(moving).translate(0, -pivot[0], -pivot[1]),
        pivot,
        // Two quick shakes of grated cheese, then a pause.
        turn: (t) => 0.13 * Math.sin(t * 9) * Math.max(0, Math.sin(t * 1.1)),
    };
}

/** @returns {Worker} */
export function pastryBaker() {
    const [shirt, skin] = [outerwear(0xf0ece2), complexion(0xd49a76)];
    /** @type {[number, number]} */
    const pivot = [0.88, 0.36];
    /** @type {DetailPart[]} */
    const moving = [
        ...person({ skin, hair: hairColour(0x4a3427), shirt }),
        ...arm(-1, [-0.2, 1.09, 0.82], shirt, skin),
        ...arm(1, [0.2, 1.09, 0.82], shirt, skin),
        [
            new CylinderGeometry(0.036, 0.036, 0.3, 12)
                .rotateZ(Math.PI / 2)
                .translate(0, 1.085, 0.83),
            '#b87b45',
        ],
    ];
    return {
        still: [],
        moving: detailGeometry(moving).translate(0, -pivot[0], -pivot[1]),
        pivot,
        // Leaning into the rolling pin.
        turn: (t) => 0.035 + 0.045 * Math.sin(t * 2.6),
    };
}
