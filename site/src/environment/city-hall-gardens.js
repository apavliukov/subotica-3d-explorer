import { CylinderGeometry, IcosahedronGeometry, Mesh } from 'three';
import { detailGeometry, detailMaterial } from '../kit/detail-mesh.js';

/** @import { DetailPart } from '../kit/detail-mesh.js' */

// Approximate shrub groups from frames 035, 037 and 045.
const beds = [
    [-8, 57, 1.7],
    [12, 41.3, 1.8],
    [46.5, 46, 2.2],
    [55, 30, 1.9],
    [68, 46, 2.1],
    [78, 26, 2.6],
    [84, 28, 1.6],
];

// OSM nodes 9386828210–9386828213, in order. Frame 103 shows dark
// busts on pale tapered plinths. The silhouettes and facing are estimates.
export const gardenBusts = [
    [70.05, 30.85], // Geza Čat
    [52.3, 43.9], // Споменик Данилу Кишу
    [57.49, 32.83], // Balint Vujkov
    [65.54, 42.73], // Dr. Munk Artúr
];

export function gardenBustGeometry() {
    const bronze = '#405048';
    return detailGeometry([
        [new CylinderGeometry(0.42, 0.42, 0.12, 4).translate(0, 0.06, 0), '#a09d8f'],
        [new CylinderGeometry(0.28, 0.39, 1.18, 4).translate(0, 0.71, 0), '#dad7c9'],
        [new CylinderGeometry(0.24, 0.24, 0.06, 8).translate(0, 1.33, 0), bronze],
        [new IcosahedronGeometry(1, 1).scale(0.32, 0.17, 0.18).translate(0, 1.47, 0), bronze],
        [new CylinderGeometry(0.09, 0.13, 0.19, 8).translate(0, 1.61, 0), bronze],
        [new IcosahedronGeometry(1, 1).scale(0.14, 0.2, 0.16).translate(0, 1.81, 0.03), bronze],
        [new IcosahedronGeometry(1).scale(0.035, 0.052, 0.045).translate(0, 1.79, 0.19), bronze],
    ]);
}

export function gardenObstacles(radius) {
    return [
        ...beds.map(([x, z, r]) => [x, z, (r + radius) ** 2]),
        ...gardenBusts.map(([x, z]) => [x, z, (0.42 + radius) ** 2]),
    ];
}

export function addGardens(scene) {
    /** @type {DetailPart[]} */
    const parts = [];
    for (const [x, z, r] of beds) {
        parts.push(
            [new CylinderGeometry(r, r, 0.21, 24).translate(x, 0.105, z), '#78756a'],
            [new CylinderGeometry(r - 0.09, r - 0.09, 0.025, 24).translate(x, 0.22, z), '#463c32'],
        );
        // Overlap two rings of evergreen foliage, leaving the stone lip visible.
        for (let i = 0; i < 36; i++) {
            const angle = i * 2.4 + x;
            const offset = i < 24 ? r * 0.69 : i < 35 ? r * 0.32 : 0;
            const height = 0.36 + 0.08 * Math.sin(angle * 3) - (0.14 * offset) / r;
            const width = r * (0.25 + 0.02 * Math.cos(angle));
            parts.push([
                new IcosahedronGeometry(1)
                    .rotateY(angle)
                    .scale(width, height, width)
                    .translate(
                        x + Math.cos(angle) * offset,
                        0.21 + height * 0.65,
                        z + Math.sin(angle) * offset,
                    ),
                ['#465e3a', '#556d40', '#384f32', '#65784a', '#506338'][i % 5],
            ]);
        }
    }
    const mesh = new Mesh(detailGeometry(parts), detailMaterial);
    mesh.name = 'City Hall gardens';
    scene.add(mesh);
}
