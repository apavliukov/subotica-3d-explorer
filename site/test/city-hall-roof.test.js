import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../build/import/scene.json' with { type: 'json' };
import { createTowerGeometry } from '../src/city-hall-facade.js';
import { createCityHallRoof } from '../src/city-hall-roof.js';

test('roof meets the shaft and all five eave rings without gaps or folded slopes', () => {
  const part = scene.building_parts.find(p => p.osm_id === 21304032);
  const rings = structuredClone(part.geometry.coordinates);
  const positions = createCityHallRoof(part).geometry.attributes.position.array;
  assert.ok(positions.length / 9 <= 12000);
  const edges = new Set();
  let area = 0;
  for (let i = 0; i < positions.length; i += 9) {
    const vertices = [0, 3, 6].map(offset => Array.from(positions.slice(i + offset, i + offset + 3)));
    const [[x, , z], [u, , v], [s, , t]] = vertices;
    const projection = ((v - z) * (s - x) - (u - x) * (t - z)) / 2;
    // Vertical gables can round a few square millimeters below zero in Float32.
    assert.ok(projection > -0.0001, `inverted triangle ${i / 9}`);
    area += Math.abs(projection);
    for (let k = 0; k < 3; k++) {
      const a = vertices[k], b = vertices[(k + 1) % 3];
      if (!edges.delete(`${b} ${a}`)) {
        assert.ok(!edges.has(`${a} ${b}`));
        edges.add(`${a} ${b}`);
      }
    }
  }

  // Only the mapped perimeter and courtyard edges may remain unpaired.
  const expected = new Set();
  let footprint = 0;
  for (const ring of rings) {
    const vertex = ([x, z]) => {
      const meetsShaft = (x === 7 && z === -22.42) || (x === -0.11 && z === -17.2);
      return [x, meetsShaft ? 20 : 13.2, z].map(Math.fround);
    };
    for (let k = 1; k < ring.length; k++) {
      const [x, z] = ring[k - 1], [u, v] = ring[k];
      footprint += (z * u - x * v) / 2;
      expected.add(`${vertex(ring[k - 1])} ${vertex(ring[k])}`);
    }
  }
  assert.deepEqual(edges, expected);
  assert.ok(Math.abs(area - footprint) < 0.001);
  assert.deepEqual(part.geometry.coordinates, rings);
});

test('ceramic mapping covers both roofs and leaves relief faces untiled', () => {
  const tower = createTowerGeometry(scene.building_parts.find(p => p.osm_id === 21304031));
  const roof = createCityHallRoof(scene.building_parts.find(p => p.osm_id === 21304032));
  for (const geometry of [tower, roof.geometry]) {
    const { position, uv } = geometry.attributes;
    assert.equal(uv.count, position.count);
    assert.ok(uv.array.every(Number.isFinite));
    let tiled = 0;
    for (let i = 0; i < uv.count; i += 3) {
      const triangle = uv.array.subarray(i * 2, i * 2 + 6);
      if (triangle.every(value => value === 0.5)) continue;
      const [a, b, c, d, e, f] = triangle;
      assert.ok(Math.abs((c - a) * (f - b) - (d - b) * (e - a)) > 1e-8);
      tiled++;
    }
    assert.ok(tiled > 0 && tiled < position.count / 3);
  }
  tower.computeBoundingBox();
  assert.equal(tower.boundingBox.max.y, 76);
  assert.ok(tower.attributes.position.count / 3 <= 776 + 20000);
});
