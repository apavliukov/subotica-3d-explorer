// The atlantes and the eagle over the library door. render/lazy-models.js
// imports this module after the start, because its data is large.
import { BufferAttribute, BufferGeometry, Color, Mesh, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { applyFinishes, facadeMaterial } from '../kit/materials.js';
import { entranceFront } from './library.js';
import { sculptures, step } from './library-sculptures.data.js';

/**
 * @template {Int16Array | Int8Array | Uint8Array | Uint16Array} T
 * @param {string} base64
 * @param {{ new (buffer: ArrayBuffer): T }} Type
 */
function unpack(base64, Type) {
    const text = atob(base64);
    const bytes = new Uint8Array(text.length);
    for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
    return new Type(bytes.buffer);
}

const linear = Float32Array.from(
    { length: 256 },
    (_, i) => new Color().setRGB(i / 255, 0, 0, SRGBColorSpace).r,
);

/**
 * One figure on the frontage from `start` to `end`.
 * @param {(typeof sculptures)[number]} figure
 * @param {readonly number[]} start
 * @param {readonly number[]} end
 */
function figureGeometry(figure, [x, z], [ex, ez]) {
    const length = Math.hypot(ex - x, ez - z);
    const dx = (ex - x) / length;
    const dz = (ez - z) / length;
    const across = length / 2 + figure.across;
    const points = unpack(figure.positions, Int16Array);
    const directions = unpack(figure.normals, Int8Array);
    const shades = unpack(figure.colors, Uint8Array);
    const positions = new Float32Array(points.length);
    const normals = new Float32Array(points.length);
    const colors = new Float32Array(points.length);
    for (let i = 0; i < points.length; i += 3) {
        const u = across + points[i] * step;
        const out = points[i + 2] * step;
        positions[i] = x + dx * u - dz * out;
        positions[i + 1] = points[i + 1] * step;
        positions[i + 2] = z + dz * u + dx * out;
        const [nu, ny, nout] = [directions[i], directions[i + 1], directions[i + 2]];
        const scale = 1 / Math.sqrt(nu * nu + ny * ny + nout * nout);
        normals[i] = (dx * nu - dz * nout) * scale;
        normals[i + 1] = ny * scale;
        normals[i + 2] = (dz * nu + dx * nout) * scale;
        for (let axis = 0; axis < 3; axis++) colors[i + axis] = linear[shades[i + axis]];
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new BufferAttribute(normals, 3));
    geometry.setAttribute('color', new BufferAttribute(colors, 3));
    geometry.setIndex(new BufferAttribute(unpack(figure.indices, Uint16Array), 1));
    return applyFinishes(geometry);
}

/**
 * The carved figures as one mesh, so they share a draw call. Each is built in
 * a task of its own, which lets a frame through in between.
 * @param {readonly (readonly number[])[]} [front] The two ends of the frontage.
 */
export async function createLibrarySculptures([start, end] = entranceFront) {
    const figures = [];
    for (const figure of sculptures) {
        await new Promise((resolve) => setTimeout(resolve));
        figures.push(figureGeometry(figure, start, end));
    }
    await new Promise((resolve) => setTimeout(resolve));
    const geometry = mergeGeometries(figures);
    // evening-lights.js gives this to the facades at the start. Without it the
    // shader reads full floodlight.
    const dark = new Uint8Array(geometry.getAttribute('position').count * 4);
    geometry.setAttribute('nightLight', new BufferAttribute(dark, 4, true));
    return new Mesh(geometry, facadeMaterial);
}
