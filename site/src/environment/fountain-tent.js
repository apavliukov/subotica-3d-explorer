// The white tent that covers the Blue Fountain in winter. Its size is fitted to
// field frames 086 and 087; frames D04 and 142 show the second side vault.
// The model is a closed shell with nothing inside.
import { BufferGeometry, Color, Float32BufferAttribute, Mesh } from 'three';
import { detailMaterial } from '../kit/detail-mesh.js';
import { hitsRectangle } from './collision.js';

/** @typedef {[across: number, height: number]} ProfilePoint */
/** @typedef {[along: number, height: number, across: number]} LocalPoint */

const HALF_LENGTH = 15.2;
/**
 * One side of the arch from the ground to the ridge: an almost upright wall,
 * then the flat facets between the purlins.
 * @type {ProfilePoint[]}
 */
const ARCH = [
    [4.05, 0],
    [3.93, 1.32],
    [3.5, 2],
    [2.65, 2.62],
    [1.5, 3.02],
    [0, 3.2],
];
// The low vaults over the two side pools, one on each long side.
const VAULT_END = 7.05;
/** @type {ProfilePoint[]} */
const VAULT = [
    [2.9, 0],
    [2.84, 0.92],
    [2.2, 1.26],
    [1.15, 1.48],
    [0, 1.55],
];
// The tent is laced together from two halves here.
const JOINT = -3.5;
const BAYS = [5, 8];
const SAG = 0.035;

const canvas = '#dfe1e2';
const hem = '#ccd0d4';
const seam = '#a9b0b8';
const frame = '#4d5054';

/** @param {ProfilePoint[]} side */
const wholeArch = (side) => [
    ...side.map(([across, y]) => /** @type {ProfilePoint} */ ([-across, y])),
    ...side.slice(0, -1).reverse(),
];

/** Moves an arch outwards by `distance`, its feet staying on the ground. */
function swell(arch, distance) {
    const ridge = Math.max(...arch.map(([, y]) => y));
    const foot = arch.at(-1)[0];
    return arch.map(([across, y]) => [
        across * (1 + distance / foot),
        y * (1 + (distance / ridge) * (y / ridge)),
    ]);
}

/**
 * @param {number} x Centre of the tent.
 * @param {number} z
 * @param {number} angle Direction of its long axis, from east towards south.
 */
export function createFountainTent(x, z, angle) {
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    /** @type {number[]} */
    const positions = [];
    /** @type {number[]} */
    const colors = [];
    const color = new Color();

    /** @param {LocalPoint[]} corners @param {string} shade */
    function triangle(corners, shade) {
        color.set(shade);
        for (const [along, y, across] of corners) {
            positions.push(x + along * cos - across * sin, y, z + along * sin + across * cos);
            colors.push(color.r, color.g, color.b);
        }
    }
    /** @type {(a: LocalPoint, b: LocalPoint, c: LocalPoint, d: LocalPoint, shade: string) => void} */
    function quad(a, b, c, d, shade) {
        triangle([a, b, c], shade);
        triangle([a, c, d], shade);
    }
    // A sheet stretched between two arches. `turned` lays it across the tent.
    function sheet(from, to, start, end, shade, turned = 0) {
        /** @type {(at: number, point: ProfilePoint) => LocalPoint} */
        const put = (at, [across, y]) =>
            turned ? [-turned * across, y, turned * at] : [at, y, across];
        for (let i = 1; i < from.length; i++) {
            quad(
                put(start, from[i - 1]),
                put(start, from[i]),
                put(end, to[i]),
                put(end, to[i - 1]),
                shade,
            );
        }
    }
    // A flat end wall. `facing` is the side it looks to.
    function wall(arch, at, facing, shade, turned = 0) {
        for (let i = 1; i < arch.length - 1; i++) {
            const corners = [arch[0], arch[i], arch[i + 1]].map(
                ([across, y]) =>
                    /** @type {LocalPoint} */ (
                        turned ? [-turned * across, y, turned * at] : [at, y, across]
                    ),
            );
            triangle(facing > 0 ? corners : corners.reverse(), shade);
        }
    }
    // The gathered edge around an end wall.
    function border(arch, at, facing, turned = 0) {
        const inner = swell(arch, -0.17);
        const [from, to] = facing > 0 ? [arch, inner] : [inner, arch];
        sheet(from, to, at, at, hem, turned);
    }
    // A raised strip around the arch with a visible thickness on both edges.
    function strip(arch, at, width, height, shade, turned = 0) {
        const raised = swell(arch, height);
        const [start, end] = [at - width / 2, at + width / 2];
        sheet(arch, raised, start, start, shade, turned);
        sheet(raised, raised, start, end, shade, turned);
        sheet(raised, arch, end, end, shade, turned);
    }

    const arch = wholeArch(ARCH);
    const slack = swell(arch, -SAG);
    const ribs = [-HALF_LENGTH];
    for (const [half, end] of [JOINT, HALF_LENGTH].entries()) {
        const start = ribs[ribs.length - 1];
        for (let i = 1; i <= BAYS[half]; i++) ribs.push(start + ((end - start) * i) / BAYS[half]);
    }
    for (let i = 1; i < ribs.length; i++) {
        const middle = (ribs[i - 1] + ribs[i]) / 2;
        sheet(arch, slack, ribs[i - 1], middle, canvas);
        sheet(slack, arch, middle, ribs[i], canvas);
        if (i === ribs.length - 1) continue;
        if (ribs[i] === JOINT) {
            strip(arch, JOINT, 0.42, 0.045, hem);
            strip(arch, JOINT + 0.24, 0.06, 0.02, seam);
        } else strip(arch, ribs[i], 0.07, 0.012, seam);
    }
    for (const side of [-1, 1]) {
        wall(arch, side * HALF_LENGTH, side, canvas);
        border(arch, side * (HALF_LENGTH + 0.01), side);
        // The gathered edge of the roof laps over the end wall.
        strip(arch, side * (HALF_LENGTH - 0.09), 0.3, 0.03, hem);
        // The loose skirt along the foot of the long walls.
        const [foot, fold] = ARCH;
        const lean = (foot[0] - fold[0]) / fold[1];
        const skirt = [
            [foot[0] + 0.05, 0],
            [foot[0] - 0.24 * lean + 0.02, 0.24],
        ].map(([across, y]) => /** @type {ProfilePoint} */ ([side * across, y]));
        // Outlines run from the left foot over the ridge to the right one.
        if (side > 0) skirt.reverse();
        sheet(skirt, skirt, -HALF_LENGTH, HALF_LENGTH, hem);
    }
    const vault = wholeArch(VAULT);
    for (const side of [-1, 1]) {
        // It starts inside the tent, behind the slope of the main wall.
        sheet(vault, vault, 3.4, VAULT_END, canvas, side);
        wall(vault, VAULT_END, 1, canvas, side);
        border(vault, VAULT_END + 0.01, 1, side);
        strip(vault, VAULT_END - 0.08, 0.24, 0.025, hem, side);
        const base = [
            [-VAULT[0][0], 0],
            [-VAULT[0][0], 0.07],
            [VAULT[0][0], 0.07],
            [VAULT[0][0], 0],
        ];
        wall(base, VAULT_END + 0.02, 1, frame, side);
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    // The shared material already carries the snow, the lamps and the sky shading.
    const mesh = new Mesh(geometry, detailMaterial);
    mesh.name = 'Blue Fountain winter tent';
    return {
        mesh,
        /** @type {import('./seasonal-obstacles.js').Obstacle} */
        hits(east, south, clearance) {
            const [dx, dz] = [east - x, south - z];
            return (
                hitsRectangle(dx, dz, cos, -sin, 2 * HALF_LENGTH, 2 * ARCH[0][0], clearance) ||
                hitsRectangle(dx, dz, cos, -sin, 2 * VAULT[0][0], 2 * VAULT_END, clearance)
            );
        },
    };
}
