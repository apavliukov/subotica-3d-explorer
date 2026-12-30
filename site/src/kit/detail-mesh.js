import {
    Color,
    CylinderGeometry,
    Float32BufferAttribute,
    MeshLambertMaterial,
    Quaternion,
    Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** @import { BufferGeometry, ColorRepresentation } from 'three' */

export const detailMaterial = new MeshLambertMaterial({ vertexColors: true });
// People, animals and what they carry move about, so no snow settles on them.
export const livingMaterial = new MeshLambertMaterial({ vertexColors: true });
livingMaterial.userData.snowless = true;

/** @typedef {[BufferGeometry, ColorRepresentation]} DetailPart A primitive and its colour. */

/**
 * Merges primitives into one geometry, each painted one vertex colour.
 * @param {readonly (readonly [BufferGeometry, ColorRepresentation])[]} parts
 */
export function detailGeometry(parts) {
    const geometries = parts.map(([primitive, shade]) => {
        const geometry = primitive.index ? primitive.toNonIndexed() : primitive;
        geometry.deleteAttribute('uv');
        const count = geometry.getAttribute('position').count;
        const colors = new Float32Array(count * 3);
        const color = new Color(shade);
        for (let i = 0; i < count; i++) color.toArray(colors, i * 3);
        geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
        return geometry;
    });
    return mergeGeometries(geometries);
}

/**
 * @param {readonly number[]} from Base point [x, y, z].
 * @param {readonly number[]} to Tip point [x, y, z].
 * @param {number} bottomRadius
 * @param {number} topRadius
 */
export function taperedRod(from, to, bottomRadius, topRadius, sides = 6) {
    const start = new Vector3().fromArray(from);
    const axis = new Vector3().fromArray(to).sub(start);
    const length = axis.length();
    const rod = new CylinderGeometry(topRadius, bottomRadius, length, sides);
    rod.translate(0, length / 2, 0);
    const rotation = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), axis.normalize());
    rod.applyQuaternion(rotation);
    return rod.translate(start.x, start.y, start.z);
}
