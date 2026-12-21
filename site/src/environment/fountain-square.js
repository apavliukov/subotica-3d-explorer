import { BoxGeometry, ExtrudeGeometry, IcosahedronGeometry, Mesh, Shape, Vector2 } from 'three';
import { detailGeometry, detailMaterial } from '../kit/detail-mesh.js';

/** @import { DetailPart } from '../kit/detail-mesh.js' */

function slab(shape, bottom, top) {
    return new ExtrudeGeometry(shape, { depth: top - bottom, bevelEnabled: false })
        .rotateX(-Math.PI / 2)
        .translate(0, bottom, 0);
}

// Frame 073 shows separate timber panels along both sides of the stone bench.
// Coordinates are the ends of each run, inset from the surveyed edges.
function seating(parts) {
    for (const [x, z, endX, endZ, count] of [
        [90.38, -20.82, 92.76, -21.84, 2],
        [92.86, -21.87, 95.43, -22.31, 2],
        [88.2, -24.6, 91.52, -25.97, 2],
        [91.64, -26, 94.9, -26.62, 2],
        [101.26, -21.35, 103.12, -20.3, 1],
        [103.23, -20.21, 104.99, -18.73, 1],
        [102.5, -24.94, 105.39, -23.31, 2],
        [105.5, -23.21, 107.91, -20.72, 2],
    ]) {
        const dx = (endX - x) / count,
            dz = (endZ - z) / count;
        const length = Math.hypot(dx, dz);
        const angle = -Math.atan2(dz, dx);
        for (let i = 0; i < count; i++) {
            const panel = (width, height, depth, u, y, v) =>
                new BoxGeometry(width, height, depth)
                    .translate(u, y, v)
                    .rotateY(angle)
                    .translate(x + dx * (i + 0.5), 0, z + dz * (i + 0.5));
            for (const side of [-1, 1]) {
                parts.push([panel(0.08, 0.04, 0.47, side * length * 0.34, 0.4, 0), '#413932']);
            }
            for (let j = 0; j < 5; j++) {
                parts.push([
                    panel(length - 0.07, 0.05, 0.091, 0, 0.445, (j - 2) * 0.104),
                    j % 2 ? '#795338' : '#896446',
                ]);
            }
        }
    }
}

export function squareEdges(kind, shapes) {
    /** @type {DetailPart[]} */
    const parts = [];
    if (kind === 'seat') {
        for (const shape of shapes) {
            // Dry recess inside way 1088742033. Estimate the inset and depth from
            // the December 21 reference, keeping the full outer collision outline.
            const recess = new Shape(
                [
                    [95.58, -26.65],
                    [97.72, -26.72],
                    [99.72, -26.24],
                    [101.85, -25.33],
                    [100.91, -22.9],
                    [98.69, -23.71],
                    [97.24, -23.98],
                    [95.96, -23.8],
                ].map(([x, z]) => new Vector2(x, -z)),
            );
            const surround = new Shape(shape.getPoints());
            surround.holes.push(recess);
            parts.push([slab(recess, 0, 0.075), '#716e66']);
            parts.push(
                [slab(surround, 0, 0.29), '#aba596'],
                [slab(surround, 0.29, 0.31), '#746f65'],
                [slab(surround, 0.31, 0.38), '#d1ccbd'],
            );
        }
        seating(parts);
    } else {
        for (const shape of shapes) {
            const points = shape.getPoints();
            const center = points
                .reduce((sum, p) => sum.add(p), new Vector2())
                .multiplyScalar(1 / points.length);
            const inner = points.map((p) => p.clone().lerp(center, 0.105));
            parts.push([slab(shape, 0, 0.38), '#87847a']);
            const rim = new Shape(points);
            rim.holes.push(new Shape(inner));
            parts.push([slab(rim, 0.38, 0.43), '#c8c4b7']);
            parts.push([slab(new Shape(inner), 0.38, 0.395), '#657046']);
            for (const [i, point] of inner.entries()) {
                const p = point.clone().lerp(center, 0.32);
                parts.push([
                    new IcosahedronGeometry(1, 1)
                        .scale(0.49, 0.24 + (i % 3) * 0.055, 0.49)
                        .translate(p.x, 0.47, -p.y),
                    ['#606d42', '#76834f', '#52633c'][i % 3],
                ]);
            }
        }
    }
    const mesh = new Mesh(detailGeometry(parts), detailMaterial);
    mesh.name = 'New Fountain ' + kind;
    return mesh;
}
