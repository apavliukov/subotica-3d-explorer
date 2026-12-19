import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../build/import/scene.json' with { type: 'json' };
import { createTheatre, theatreZones } from '../src/theatre.js';
import { createCollisionCheck } from '../src/world.js';

const theatre = scene.buildings.find(b => b.osm_type === 'way' && b.osm_id === 77810121);
const blocked = createCollisionCheck(scene);

function area(ring) {
  return Math.abs(ring.reduce((sum, [x, z], k) => {
    const [u, v] = ring[(k + 1) % ring.length];
    return sum + x * v - z * u;
  }, 0)) / 2;
}

test('the three roof zones share a junction and cover the rounded parent', () => {
  const { historic, lower, upper } = theatreZones(theatre);
  const j = historic[4];
  assert.deepEqual(j, lower[1]);
  assert.deepEqual(j, upper[4]);
  assert.ok(Math.abs(j[0] - 123.78) < 0.01 && Math.abs(j[1] + 55.27) < 0.01);
  assert.ok(area([upper[0], upper[3], j]) < 1e-8);
  const total = area(historic) + area(lower) + area(upper);
  assert.ok(Math.abs(total - area(theatre.geometry.coordinates[0])) < 1e-8);
});

test('only the pinned theatre fallback can receive the model', () => {
  const geometry = structuredClone(theatre.geometry);
  geometry.coordinates[0][2][0] += 0.1;
  for (const change of [{ osm_type: 'relation' }, { osm_id: 673392489 },
    { osm_version: 16 }, { height_m: { ...theatre.height_m, value: 12 } },
    { height_m: { value: 9, origin: 'observed' } }, { geometry }]) {
    assert.equal(createTheatre({ ...theatre, ...change }), null);
  }
});

test('the visible mesh has the two flat roofs, entrance ridge and grounded columns', () => {
  const before = structuredClone(theatre);
  const { position, normal } = createTheatre(theatre).geometry.attributes;
  assert.deepEqual(theatre, before);
  assert.ok(position.array.every(Number.isFinite));
  assert.ok(normal.array.every(Number.isFinite));
  const { lower, upper } = theatreZones(theatre);
  const heights = [];
  const bases = [];
  const roofs = new Map([[18.3, 0], [22.43, 0]]);
  for (let k = 0; k < position.count; k += 3) {
    const triangle = [k, k + 1, k + 2].map(index => {
      const [x, y, z] = position.array.slice(index * 3, index * 3 + 3);
      heights.push(y);
      return [x, z, y];
    });
    for (const [height, total] of roofs) {
      if (triangle.every(([, , y]) => Math.abs(y - height) < 1e-4) && normal.array[k * 3 + 1] > 0.99) {
        roofs.set(height, total + area(triangle));
      }
    }
    if (triangle.every(([, , y]) => Math.abs(y) < 1e-5)) {
      for (const [x, z] of triangle) {
        assert.ok(blocked(x, z));
        bases.push([x, z]);
      }
    }
  }
  assert.ok(Math.abs(roofs.get(18.3) - area(lower)) < 0.001);
  assert.ok(Math.abs(roofs.get(22.43) - area(upper)) < 0.001);
  assert.ok(heights.some(y => Math.abs(y - 10.85) < 1e-4));
  assert.ok(Math.abs(Math.max(...heights) - 22.43) < 1e-4);
  assert.equal(Math.min(...heights), 0);
  // Disjoint ground contacts along the western frontage, independent of tessellation.
  const [a, b] = theatreZones(theatre).historic;
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const along = bases.map(([x, z]) =>
    ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / length);
  along.sort((x, y) => x - y);
  assert.equal(along.filter((u, k) => k === 0 || u - along[k - 1] > 0.8).length, 6);
  assert.ok(along[0] > 0 && along.at(-1) < length);
  for (const [x, z] of [[70, -55], [83.19, -2.22], [103, -74], [66, -30]]) {
    assert.equal(blocked(x, z), false);
  }
});
