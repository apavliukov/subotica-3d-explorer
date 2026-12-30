// Decorations with their own electric light: strings of diodes on a metal
// frame. Each part names its colour by day and, if it shines, its glow after
// sunset. evening-lights.js switches the glow with the other lights of the
// square. No Three.js light is involved, and all decorations share one material.
import { BufferAttribute, BufferGeometry, MeshLambertMaterial, Vector3 } from 'three';
import { detailGeometry } from './detail-mesh.js';

/** @import { ColorRepresentation } from 'three' */
/** @typedef {[red: number, green: number, blue: number]} Glow Linear light, up to `GLOW_RANGE`. */
/** @typedef {[BufferGeometry, ColorRepresentation, Glow?]} GlowPart */
/** @typedef {[number, number, number]} Point */

/** Levels above one share the byte range of the `nightLight` attribute. */
export const GLOW_RANGE = 2;

/** @type {Glow} */
export const warmWhite = [2, 1.75, 1.3];
/** @type {Glow} */
export const coolWhite = [1.6, 1.85, 2];
/** A wire between bright diodes catches some of their light. */
export const dimmed = (/** @type {Glow} */ [r, g, b], level) =>
    /** @type {Glow} */ ([r * level, g * level, b * level]);

// Snow does not settle on thin wire.
export const glowMaterial = new MeshLambertMaterial({ vertexColors: true });
glowMaterial.userData.snowless = true;

/**
 * Merges parts into one geometry for `glowMaterial`.
 * @param {readonly GlowPart[]} parts
 */
export function glowGeometry(parts) {
    const counts = parts.map(([part]) => part.index?.count ?? part.getAttribute('position').count);
    const geometry = detailGeometry(parts.map(([part, shade]) => [part, shade]));
    const light = new Uint8Array(4 * geometry.getAttribute('position').count);
    let at = 0;
    for (const [i, [, , glow]] of parts.entries()) {
        const end = at + 4 * counts[i];
        if (glow) {
            const bytes = glow.map((level) => Math.round((255 * level) / GLOW_RANGE));
            for (let j = at; j < end; j += 4) light.set(bytes, j);
        }
        at = end;
    }
    geometry.setAttribute('nightLight', new BufferAttribute(light, 4, true));
    return geometry;
}

/** @param {number[]} positions Triangles with their front faces outwards. */
function faceted(positions) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
    geometry.computeVertexNormals();
    return geometry;
}

const SIDES = 3;
const [axis, side, other, corner] = Array.from({ length: 4 }, () => new Vector3());

/**
 * Corners of a triangular ring around `center`, square to `axis`.
 * @param {Vector3} center
 * @param {number} radius
 * @returns {Point[]}
 */
function ring(center, radius) {
    side.set(Math.abs(axis.y) > 0.9 ? 1 : 0, Math.abs(axis.y) > 0.9 ? 0 : 1, 0)
        .cross(axis)
        .normalize();
    other.crossVectors(axis, side);
    return Array.from({ length: SIDES }, (_, i) => {
        const turn = (i * 2 * Math.PI) / SIDES;
        corner
            .copy(center)
            .addScaledVector(side, radius * Math.cos(turn))
            .addScaledVector(other, radius * Math.sin(turn));
        return corner.toArray();
    });
}

/**
 * Thin round wires or rods along paths.
 * @param {readonly (readonly Point[])[]} paths
 * @param {number} radius
 */
export function wireGeometry(paths, radius) {
    /** @type {number[]} */
    const positions = [];
    const [from, to] = [new Vector3(), new Vector3()];
    for (const path of paths) {
        for (let i = 1; i < path.length; i++) {
            from.fromArray(path[i - 1]);
            to.fromArray(path[i]);
            axis.subVectors(to, from).normalize();
            const [a, b] = [ring(from, radius), ring(to, radius)];
            for (let j = 0; j < SIDES; j++) {
                const k = (j + 1) % SIDES;
                positions.push(...a[j], ...a[k], ...b[k], ...a[j], ...b[k], ...b[j]);
            }
        }
    }
    return faceted(positions);
}

/**
 * Small diodes strung along paths. Each points its own way.
 * @param {readonly (readonly Point[])[]} paths
 * @param {{ spacing: number, radius: number }} size In metres.
 */
export function diodeGeometry(paths, { spacing, radius }) {
    /** @type {number[]} */
    const positions = [];
    const [from, along, center, tip] = Array.from({ length: 4 }, () => new Vector3());
    let count = 0;
    for (const path of paths) {
        // Half a step from the frame, so neighbouring diodes keep one distance.
        let next = spacing / 2;
        for (let i = 1; i < path.length; i++) {
            from.fromArray(path[i - 1]);
            along.fromArray(path[i]).sub(from);
            const length = along.length();
            along.divideScalar(length);
            for (; next < length; next += spacing) {
                const turn = count++ * 2.4;
                axis.set(Math.cos(turn), 0.9 * Math.sin(turn * 1.7), Math.sin(turn)).normalize();
                center.copy(from).addScaledVector(along, next);
                const middle = ring(center, radius);
                const [start, end] = [-2, 2].map((reach) =>
                    tip
                        .copy(center)
                        .addScaledVector(axis, reach * radius)
                        .toArray(),
                );
                for (let j = 0; j < SIDES; j++) {
                    const k = (j + 1) % SIDES;
                    positions.push(...middle[j], ...middle[k], ...end);
                    positions.push(...middle[k], ...middle[j], ...start);
                }
            }
            next -= length;
        }
    }
    return faceted(positions);
}
