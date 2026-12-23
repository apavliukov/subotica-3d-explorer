import { BufferAttribute, BufferGeometry } from 'three';

/**
 * Splits a non-indexed geometry into square ground cells, so the camera can
 * skip the cells out of view and draw the rest from near to far. Each triangle
 * goes whole to the cell of its centre and keeps its order within that cell.
 * @param {BufferGeometry} geometry
 * @param {number} size Cell side in metres.
 * @returns {BufferGeometry[]}
 */
export function splitIntoCells(geometry, size) {
    const position = geometry.getAttribute('position');
    /** @type {Map<string, number[]>} */
    const cells = new Map();
    for (let vertex = 0; vertex < position.count; vertex += 3) {
        let x = 0;
        let z = 0;
        for (let corner = vertex; corner < vertex + 3; corner++) {
            x += position.getX(corner) / 3;
            z += position.getZ(corner) / 3;
        }
        const key = `${Math.floor(x / size)},${Math.floor(z / size)}`;
        const triangles = cells.get(key);
        if (triangles) triangles.push(vertex);
        else cells.set(key, [vertex]);
    }
    return [...cells.values()].map((triangles) => {
        const cell = new BufferGeometry();
        for (const [name, { array, itemSize }] of Object.entries(geometry.attributes)) {
            const values = new Float32Array(triangles.length * 3 * itemSize);
            triangles.forEach((vertex, i) => {
                const start = vertex * itemSize;
                values.set(array.slice(start, start + 3 * itemSize), i * 3 * itemSize);
            });
            cell.setAttribute(name, new BufferAttribute(values, itemSize));
        }
        return cell;
    });
}
