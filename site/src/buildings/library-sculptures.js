import { BufferAttribute, Color, SRGBColorSpace } from 'three';
import { sculptures, step } from './library-sculptures.data.js';

/** @import { BufferGeometry } from 'three' */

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

/**
 * Stands the carved figures on the frontage from `start` to `end` and joins
 * them to its geometry, so they share its draw call.
 * @param {BufferGeometry} geometry
 * @param {readonly number[]} start
 * @param {readonly number[]} end
 */
export function addSculptures(geometry, [x, z], [ex, ez]) {
    const length = Math.hypot(ex - x, ez - z);
    const dx = (ex - x) / length;
    const dz = (ez - z) / length;
    const figures = sculptures.map((figure) => ({
        across: length / 2 + figure.across,
        points: unpack(figure.positions, Int16Array),
        directions: unpack(figure.normals, Int8Array),
        shades: unpack(figure.colors, Uint8Array),
        faces: unpack(figure.indices, Uint16Array),
    }));
    const facade = geometry.getAttribute('position').array.length;
    const size = figures.reduce((sum, { points }) => sum + points.length, facade);
    const [positions, normals, colors] = ['position', 'normal', 'color'].map((name) => {
        const joined = new Float32Array(size);
        joined.set(geometry.getAttribute(name).array);
        geometry.setAttribute(name, new BufferAttribute(joined, 3));
        return joined;
    });
    const indices = Array.from({ length: facade / 3 }, (_, i) => i);
    const linear = Float32Array.from(
        { length: 256 },
        (_, i) => new Color().setRGB(i / 255, 0, 0, SRGBColorSpace).r,
    );
    let at = facade;
    for (const { across, points, directions, shades, faces } of figures) {
        const first = at / 3;
        for (const index of faces) indices.push(first + index);
        for (let i = 0; i < points.length; i += 3, at += 3) {
            const u = across + points[i] * step;
            const out = points[i + 2] * step;
            positions[at] = x + dx * u - dz * out;
            positions[at + 1] = points[i + 1] * step;
            positions[at + 2] = z + dz * u + dx * out;
            const [nu, ny, nout] = [directions[i], directions[i + 1], directions[i + 2]];
            const scale = 1 / Math.sqrt(nu * nu + ny * ny + nout * nout);
            normals[at] = (dx * nu - dz * nout) * scale;
            normals[at + 1] = ny * scale;
            normals[at + 2] = (dz * nu + dx * nout) * scale;
            for (let axis = 0; axis < 3; axis++) colors[at + axis] = linear[shades[i + axis]];
        }
    }
    geometry.setIndex(indices);
}
