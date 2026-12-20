import { CylinderGeometry, IcosahedronGeometry, Mesh } from 'three';
import { detailGeometry, detailMaterial } from './detail-mesh.js';

// Approximate shrub groups from frames 035, 037 and 045.
const beds = [[-8, 57, 1.7], [12, 41.3, 1.8], [45, 46, 2.2], [55, 30, 1.9],
  [66, 44, 2.1], [78, 26, 2.6], [84, 28, 1.6]];

export function gardenObstacles(radius) {
  return beds.map(([x, z, r]) => [x, z, (r + radius) ** 2]);
}

export function addGardens(scene) {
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
      const height = 0.36 + 0.08 * Math.sin(angle * 3) - 0.14 * offset / r;
      const width = r * (0.25 + 0.02 * Math.cos(angle));
      parts.push([new IcosahedronGeometry(1).rotateY(angle)
        .scale(width, height, width).translate(x + Math.cos(angle) * offset,
          0.21 + height * 0.65, z + Math.sin(angle) * offset),
      ['#465e3a', '#556d40', '#384f32', '#65784a', '#506338'][i % 5]]);
    }
  }
  const mesh = new Mesh(detailGeometry(parts), detailMaterial);
  mesh.name = 'City Hall gardens';
  scene.add(mesh);
}
