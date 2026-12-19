import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../build/import/scene.json' with { type: 'json' };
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
