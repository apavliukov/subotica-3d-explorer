// @ts-nocheck: not yet typed; see docs/ARCHITECTURE.md#types
import {
    Color,
    CylinderGeometry,
    Float32BufferAttribute,
    MeshLambertMaterial,
    Quaternion,
    Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const detailMaterial = new MeshLambertMaterial({ vertexColors: true });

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

export function taperedRod(from, to, bottomRadius, topRadius, sides = 6) {
    const start = new Vector3(...from);
    const axis = new Vector3(...to).sub(start);
    const length = axis.length();
    const rod = new CylinderGeometry(topRadius, bottomRadius, length, sides);
    rod.translate(0, length / 2, 0);
    const rotation = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), axis.normalize());
    rod.applyQuaternion(rotation);
    return rod.translate(...from);
}
