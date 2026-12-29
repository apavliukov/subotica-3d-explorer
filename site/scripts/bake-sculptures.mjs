// Carves the sculptures and writes them as compact meshes for the client.
// Run after a change in scripts/sculpture/ and commit the result:
//
//   pnpm bake-sculptures
//
// Carving takes seconds and simplifying needs WebAssembly, so the walk loads
// the finished meshes instead.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Color } from 'three';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { atlantes } from './sculpture/library-atlantes.mjs';
import { eagle } from './sculpture/library-eagle.mjs';

export const SCULPTURES = new URL('../src/buildings/library-sculptures.data.js', import.meta.url);
// Positions are stored in steps of 0.2 mm.
const STEP = 0.0002;
// Dust in the folds of the white stone.
const DUST = new Color('#5d5344');

/** Joins the simplified carvings of one figure into one mesh with a colour per vertex. */
function join(parts) {
    const positions = [],
        normals = [],
        colors = [],
        indices = [];
    for (const { carving, shade, triangles } of parts) {
        const first = positions.length / 3;
        const stone = new Color(shade);
        const dusty = new Color(shade).multiply(DUST);
        const color = new Color();
        for (const value of carving.positions) positions.push(value);
        for (const value of carving.normals) normals.push(value);
        for (const light of carving.shades) {
            colors.push(...color.lerpColors(dusty, stone, light).toArray());
        }
        for (const index of simplify(carving, triangles)) indices.push(first + index);
    }
    return { positions, normals, colors, indices };
}

/** Keeps about `triangles` of them, where the form and the shading bend. */
function simplify({ positions, normals, shades, fine, indices }, triangles) {
    const attributes = new Float32Array(shades.length * 4);
    shades.forEach((light, i) => {
        attributes.set(normals.slice(3 * i, 3 * i + 3), 4 * i);
        attributes[4 * i + 3] = light;
    });
    const [kept] = MeshoptSimplifier.simplifyWithAttributes(
        new Uint32Array(indices),
        new Float32Array(positions),
        3,
        attributes,
        4,
        [0.25, 0.25, 0.25, 0.5],
        Uint8Array.from(fine),
        3 * triangles,
        1,
        ['Prune'],
    );
    return kept;
}

/** Swaps left and right and keeps the faces outward. */
function mirror({ positions, normals, colors, indices }) {
    const swap = (values) => values.map((value, i) => (i % 3 ? value : -value));
    const turned = indices.map((_, i) => indices[i % 3 ? i + (i % 3 === 1 ? 1 : -1) : i]);
    return { positions: swap(positions), normals: swap(normals), colors, indices: turned };
}

/** Packs used vertices: int16 positions, int8 normals, uint8 sRGB colours, uint16 indices. */
function pack(mesh) {
    const order = new Map();
    const list = Uint16Array.from(mesh.indices, (old) => {
        if (!order.has(old)) order.set(old, order.size);
        return /** @type {number} */ (order.get(old));
    });
    if (order.size > 65535) throw new Error('Too many vertices for 16-bit indices');
    const positions = new Int16Array(3 * order.size);
    const normals = new Int8Array(3 * order.size);
    const colors = new Uint8Array(3 * order.size);
    const color = new Color();
    for (const [old, index] of order) {
        color.fromArray(mesh.colors, 3 * old).convertLinearToSRGB();
        const shade = color.toArray();
        for (let axis = 0; axis < 3; axis++) {
            positions[3 * index + axis] = Math.round(mesh.positions[3 * old + axis] / STEP);
            normals[3 * index + axis] = Math.round(mesh.normals[3 * old + axis] * 127);
            colors[3 * index + axis] = Math.round(shade[axis] * 255);
        }
    }
    const base64 = (array) =>
        Buffer.from(array.buffer, array.byteOffset, array.byteLength).toString('base64');
    return {
        positions: base64(positions),
        normals: base64(normals),
        colors: base64(colors),
        indices: base64(list),
    };
}

/** The hash of the strokes and of this script, which the client module records. */
export function strokesFingerprint() {
    const strokes = new URL('./sculpture/', import.meta.url);
    const files = readdirSync(strokes)
        .sort()
        .map((name) => new URL(name, strokes));
    const hash = createHash('sha256');
    for (const file of [new URL(import.meta.url), ...files]) hash.update(readFileSync(file));
    return hash.digest('hex');
}

/** The text of the client module with every sculpture. */
async function bakeSculptures() {
    await MeshoptSimplifier.ready;
    const figures = [...atlantes(), eagle()].map(({ across, mirrored, parts }) => {
        const mesh = join(parts);
        return { across, ...pack(mirrored ? mirror(mesh) : mesh) };
    });
    // JSON keeps each packed array on one line.
    return `// Written by scripts/bake-sculptures.mjs from scripts/sculpture/. Do not edit.
// Strokes: ${strokesFingerprint()}
export const step = ${STEP};
export const sculptures = ${JSON.stringify(figures, null, 4)};
`;
}

if (import.meta.main) {
    writeFileSync(SCULPTURES, await bakeSculptures());
}
