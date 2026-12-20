import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CylinderGeometry, Mesh } from 'three';
import { detailGeometry, detailMaterial } from './detail-mesh.js';
import { reliefGeometry } from './facade-relief.js';

// Convex lawns inset from the retained paths. The school strip leaves
// a transverse opening and the eastern garden keeps the diagonal crossing.
const lawns = [
  [[-15, 66], [-19, 60], [-2, 47.4], [2.4, 53.4]],
  [[6, 50.7], [1.5, 44.6], [18.3, 32.2], [22.8, 38.2]],
  [[36, 42], [58, 40], [50.6, 60], [49.6, 60.6]],
  [[39, 36.5], [60, 21], [65, 21], [59, 35]],
  [[55, 61], [62.6, 39.7], [86, 37.4]],
  [[64, 34.6], [76.9, 8.6], [94, 31.6]],
];

// Approximate shrub groups from frames 035, 037 and 045.
const beds = [[-8, 57, 1.7], [12, 41.3, 1.8], [45, 46, 2.2], [55, 30, 1.9],
  [66, 44, 2.1], [78, 26, 2.6], [84, 28, 1.6]];

export function gardenObstacles(radius) {
  return beds.map(([x, z, r]) => [x, z, (r + radius) ** 2]);
}

export function addGardens(scene) {
  const parts = [];
  const grass = reliefGeometry([[[0, 0], [1, 0], (_, rect, poly) => {
    for (const [i, ring] of lawns.entries()) {
      const [cx, cz] = ring.reduce(([u, v], [x, z]) =>
        [u + x / ring.length, v + z / ring.length], [0, 0]);
      // In the east/south plane the top faces wind clockwise.
      const rim = ring.slice().reverse().map(([x, z]) => [x, 0.1, z]);
      const inset = rim.map(([x, y, z]) => [x + (cx - x) * 0.026, y, z + (cz - z) * 0.026]);
      poly(inset, i % 2 ? '#879454' : '#798a50');
      for (const [j, a] of rim.entries()) {
        const next = (j + 1) % rim.length, b = rim[next];
        poly([a, b, inset[next], inset[j]], '#c4bbab');
        poly([[a[0], 0, a[2]], [b[0], 0, b[2]], b, a], '#867f70');
      }
    }
  }]]);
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
  const mesh = new Mesh(mergeGeometries([grass, detailGeometry(parts)]), detailMaterial);
  mesh.name = 'City Hall gardens';
  scene.add(mesh);
}
