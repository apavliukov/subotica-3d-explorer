import { CylinderGeometry, Mesh } from 'three';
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
    parts.push([new CylinderGeometry(r, r, 0.27, 16).translate(x, 0.135, z), '#898374']);
    for (let j = 0; j <= 10; j++) {
      const angle = j * Math.PI / 5;
      const offset = j === 10 ? 0 : r * 0.61;
      const h = j === 10 ? 0.65 : 0.34 + 0.11 * Math.cos(j * 4);
      parts.push([new CylinderGeometry(r * 0.27, r * 0.4, h, 8)
        .translate(x + Math.cos(angle) * offset, 0.27 + h / 2, z + Math.sin(angle) * offset),
      j % 2 ? '#526838' : '#627642']);
    }
  }
  const mesh = new Mesh(detailGeometry(parts), detailMaterial);
  mesh.name = 'City Hall gardens';
  scene.add(mesh);
}
