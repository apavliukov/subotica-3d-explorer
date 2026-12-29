import { Matrix4, Vector3 } from 'three';

// Carved stone from soft volumes. Each stroke adds or cuts a rounded shape in
// a distance field, and the field becomes one smooth indexed mesh. Only
// scripts/bake-sculptures.mjs runs this; the walk loads the finished mesh.

/** @typedef {[x: number, y: number, z: number]} Point */
/** @typedef {[x: number, y: number, z: number, radius: number]} Joint */

/**
 * @typedef {object} Carving
 * @property {number[]} positions
 * @property {number[]} normals
 * @property {number[]} shades Light left in the folds, 1 on open surfaces.
 * @property {number[]} indices
 * @property {number[]} fine 1 where the simplifier must keep every vertex.
 */

const scratch = new Vector3();

/**
 * @param {Point} min
 * @param {Point} max
 * @param {number} cell Size of a facet in metres.
 */
export function createClay(min, max, cell) {
    const [nx, ny, nz] = min.map((low, i) => Math.ceil((max[i] - low) / cell) + 1);
    // Distances matter only near the surface, and folds darken within reach.
    const reach = 0.13;
    /** @type {number[][]} */
    const shadows = [];
    /** @type {number[][]} */
    const details = [];
    const field = new Float32Array(nx * ny * nz).fill(reach);
    const pose = new Matrix4();
    const inverse = new Matrix4();
    const size = [nx, ny, nz];
    let scale = 1;

    // Visits cells within `reach` of a box given in the current pose.
    function stamp(low, high, soft, cut, distance) {
        const from = [Infinity, Infinity, Infinity];
        const to = [-Infinity, -Infinity, -Infinity];
        for (let corner = 0; corner < 8; corner++) {
            scratch
                .set(
                    corner & 1 ? high[0] : low[0],
                    corner & 2 ? high[1] : low[1],
                    corner & 4 ? high[2] : low[2],
                )
                .applyMatrix4(pose);
            const point = scratch.toArray();
            for (let axis = 0; axis < 3; axis++) {
                from[axis] = Math.min(from[axis], point[axis]);
                to[axis] = Math.max(to[axis], point[axis]);
            }
        }
        const margin = cut ? soft + cell : reach + soft;
        const [i0, j0, k0] = from.map((v, a) =>
            Math.max(0, Math.floor((v - margin - min[a]) / cell)),
        );
        const [i1, j1, k1] = to.map((v, a) =>
            Math.min(size[a] - 1, Math.ceil((v + margin - min[a]) / cell)),
        );
        const e = inverse.elements;
        // Strokes leave cells beyond this distance alone.
        const limit = margin / scale;
        for (let k = k0; k <= k1; k++) {
            const z = min[2] + k * cell;
            for (let j = j0; j <= j1; j++) {
                const y = min[1] + j * cell;
                let index = (k * ny + j) * nx + i0;
                for (let i = i0; i <= i1; i++, index++) {
                    const x = min[0] + i * cell;
                    const near = distance(
                        e[0] * x + e[4] * y + e[8] * z + e[12],
                        e[1] * x + e[5] * y + e[9] * z + e[13],
                        e[2] * x + e[6] * y + e[10] * z + e[14],
                        limit,
                    );
                    if (near >= limit) continue;
                    const d = near * scale;
                    const old = field[index];
                    const other = cut ? -d : d;
                    const blend = Math.max(soft - Math.abs(old - other), 0);
                    const round = soft ? (blend * blend) / (4 * soft) : 0;
                    field[index] = cut
                        ? Math.max(old, other) + round
                        : Math.min(old, other) - round;
                }
            }
        }
    }

    function settle() {
        inverse.copy(pose).invert();
        scale = Math.cbrt(pose.determinant());
    }

    /** Works in a moved, turned or evenly scaled frame, such as that of a head. */
    function within(matrix, work) {
        const outer = pose.clone();
        pose.multiply(matrix);
        settle();
        work();
        pose.copy(outer);
        settle();
    }

    /**
     * @param {readonly number[]} center
     * @param {readonly number[]} radii
     * @param {number} [soft] Width of the blend with the stone around it.
     */
    function ball([cx, cy, cz], [rx, ry, rz], soft = 0.03, cut = false) {
        const least = Math.min(rx, ry, rz);
        stamp(
            [cx - rx, cy - ry, cz - rz],
            [cx + rx, cy + ry, cz + rz],
            soft,
            cut,
            (px, py, pz, limit) => {
                const x = (px - cx) / rx,
                    y = (py - cy) / ry,
                    z = (pz - cz) / rz;
                const near = Math.sqrt(x * x + y * y + z * z);
                if ((near - 1) * least > limit) return limit;
                const u = x / rx,
                    v = y / ry,
                    w = z / rz;
                const slope = Math.sqrt(u * u + v * v + w * w);
                return slope > 1e-6 ? (near * (near - 1)) / slope : -least;
            },
        );
    }

    /**
     * A chain of tapering rounded segments.
     * @param {readonly (readonly number[])[]} joints Each [x, y, z, radius].
     * @param {number} [soft]
     */
    function limb(joints, soft = 0.03, cut = false) {
        for (let n = 1; n < joints.length; n++) {
            const [ax, ay, az, ar] = joints[n - 1];
            const [bx, by, bz, br] = joints[n];
            const dx = bx - ax,
                dy = by - ay,
                dz = bz - az;
            const squared = dx * dx + dy * dy + dz * dz || 1;
            stamp(
                [
                    Math.min(ax - ar, bx - br),
                    Math.min(ay - ar, by - br),
                    Math.min(az - ar, bz - br),
                ],
                [
                    Math.max(ax + ar, bx + br),
                    Math.max(ay + ar, by + br),
                    Math.max(az + ar, bz + br),
                ],
                soft,
                cut,
                (px, py, pz, limit) => {
                    const x = px - ax,
                        y = py - ay,
                        z = pz - az;
                    const t = Math.min(1, Math.max(0, (x * dx + y * dy + z * dz) / squared));
                    const u = x - t * dx,
                        v = y - t * dy,
                        w = z - t * dz;
                    const gap = u * u + v * v + w * w;
                    const radius = ar + t * (br - ar);
                    return gap > (radius + limit) ** 2 ? limit : Math.sqrt(gap) - radius;
                },
            );
        }
    }

    /**
     * Raises or lowers the surface made so far.
     * @param {(x: number, y: number, z: number) => number} height
     */
    function roughen(height) {
        let index = 0;
        for (let k = 0; k < nz; k++) {
            for (let j = 0; j < ny; j++) {
                for (let i = 0; i < nx; i++, index++) {
                    if (Math.abs(field[index]) >= reach) continue;
                    field[index] -= height(min[0] + i * cell, min[1] + j * cell, min[2] + k * cell);
                }
            }
        }
    }

    /** Blackens a hollow too small for the cells, such as a pupil. */
    function darken([x, y, z], radius) {
        shadows.push([...new Vector3(x, y, z).applyMatrix4(pose).toArray(), radius * scale]);
    }

    /** Keeps full detail around a point, such as the eyes. */
    function refine([x, y, z], radius) {
        details.push([...new Vector3(x, y, z).applyMatrix4(pose).toArray(), radius * scale]);
    }

    /** Distance to the surface, up to the reach of the field. */
    function sample(x, y, z) {
        const fx = (x - min[0]) / cell,
            fy = (y - min[1]) / cell,
            fz = (z - min[2]) / cell;
        const i = Math.floor(fx),
            j = Math.floor(fy),
            k = Math.floor(fz);
        if (i < 0 || j < 0 || k < 0 || i >= nx - 1 || j >= ny - 1 || k >= nz - 1) return reach;
        const u = fx - i,
            v = fy - j,
            w = fz - k;
        const at = (k * ny + j) * nx + i;
        const layer = nx * ny;
        const row = (index) => field[index] * (1 - u) + field[index + 1] * u;
        const slab = (index) => row(index) * (1 - v) + row(index + nx) * v;
        return slab(at) * (1 - w) + slab(at + layer) * w;
    }

    /**
     * The surface as a mesh with one vertex in each crossed cell.
     * @param {object} [options]
     * @param {number} [options.wall] Leave out stone hidden behind this depth.
     * @param {number} [options.top] Flat top under a slab.
     * @param {((x: number, y: number, z: number) => number)[]} [options.around]
     *   Distances to other bodies that also shade the folds.
     * @returns {Carving}
     */
    function carve({ wall = -Infinity, top = Infinity, around = [] } = {}) {
        const positions = [],
            normals = [],
            shades = [],
            fine = [],
            buried = [],
            indices = [];
        const vertices = new Int32Array(field.length).fill(-1);
        const steps = [1, nx, nx * ny];
        const corners = Array.from(
            { length: 8 },
            (_, c) => (c & 1 ? 1 : 0) + (c & 2 ? nx : 0) + (c & 4 ? nx * ny : 0),
        );
        const values = new Float32Array(8);
        for (let k = 0; k < nz - 1; k++) {
            for (let j = 0; j < ny - 1; j++) {
                for (let i = 0; i < nx - 1; i++) {
                    const index = (k * ny + j) * nx + i;
                    let inside = 0;
                    for (let c = 0; c < 8; c++) {
                        values[c] = field[index + corners[c]];
                        if (values[c] < 0) inside++;
                    }
                    if (inside === 0 || inside === 8) continue;
                    let x = 0,
                        y = 0,
                        z = 0,
                        count = 0;
                    for (let a = 0; a < 8; a++) {
                        for (let bit = 1; bit < 8; bit <<= 1) {
                            const b = a | bit;
                            if (b === a || values[a] < 0 === values[b] < 0) continue;
                            const t = values[a] / (values[a] - values[b]);
                            x += (a & 1) + (bit === 1 ? t : 0);
                            y += ((a >> 1) & 1) + (bit === 2 ? t : 0);
                            z += (a >> 2) + (bit === 4 ? t : 0);
                            count++;
                        }
                    }
                    x = min[0] + (i + x / count) * cell;
                    y = Math.min(top, min[1] + (j + y / count) * cell);
                    z = min[2] + (k + z / count) * cell;
                    const h = cell * 0.6;
                    const normal = scratch
                        .set(
                            sample(x + h, y, z) - sample(x - h, y, z),
                            sample(x, y + h, z) - sample(x, y - h, z),
                            sample(x, y, z + h) - sample(x, y, z - h),
                        )
                        .normalize()
                        .toArray();
                    let light = 1;
                    for (const far of [0.025, 0.06, 0.12]) {
                        const px = x + normal[0] * far,
                            py = y + normal[1] * far,
                            pz = z + normal[2] * far;
                        let clear = sample(px, py, pz);
                        for (const other of around) clear = Math.min(clear, other(px, py, pz));
                        light *= 1 - 0.45 * Math.min(1, Math.max(0, 1 - clear / far));
                    }
                    for (const [sx, sy, sz, radius] of shadows) {
                        if (Math.hypot(x - sx, y - sy, z - sz) < radius) light *= 0.3;
                    }
                    vertices[index] = positions.length / 3;
                    buried.push(z < wall || around.some((other) => other(x, y, z) < -cell / 2));
                    positions.push(x, y, z);
                    normals.push(...normal);
                    shades.push(light);
                    fine.push(
                        details.some(
                            ([dx, dy, dz, radius]) => Math.hypot(x - dx, y - dy, z - dz) < radius,
                        )
                            ? 1
                            : 0,
                    );
                }
            }
        }
        for (let k = 1; k < nz - 1; k++) {
            for (let j = 1; j < ny - 1; j++) {
                for (let i = 1; i < nx - 1; i++) {
                    const index = (k * ny + j) * nx + i;
                    const inside = field[index] < 0;
                    for (let axis = 0; axis < 3; axis++) {
                        if (field[index + steps[axis]] < 0 === inside) continue;
                        const u = steps[(axis + 1) % 3],
                            v = steps[(axis + 2) % 3];
                        const quad = [
                            vertices[index],
                            vertices[index - u],
                            vertices[index - u - v],
                            vertices[index - v],
                        ];
                        if (quad.every((vertex) => buried[vertex])) continue;
                        const [a, b, c, d] = inside ? quad : quad.reverse();
                        indices.push(a, b, c, a, c, d);
                    }
                }
            }
        }
        return dropUnused({ positions, normals, shades, fine, indices });
    }

    return { ball, limb, within, roughen, darken, refine, sample, carve };
}

/** @param {Carving} carving */
function dropUnused({ positions, normals, shades, fine, indices }) {
    const kept = new Map();
    /** @type {Carving} */
    const result = { positions: [], normals: [], shades: [], fine: [], indices: [] };
    for (const old of indices) {
        let index = kept.get(old);
        if (index === undefined) {
            index = kept.size;
            kept.set(old, index);
            result.positions.push(...positions.slice(3 * old, 3 * old + 3));
            result.normals.push(...normals.slice(3 * old, 3 * old + 3));
            result.shades.push(shades[old]);
            result.fine.push(fine[old]);
        }
        result.indices.push(index);
    }
    return result;
}
