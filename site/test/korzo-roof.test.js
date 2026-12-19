import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../build/import/scene.json' with { type: 'json' };
import { korzoRoof } from '../src/korzo-roof.js';

const corner = scene.buildings.find(b => b.osm_type === 'way' && b.osm_id === 77810122);

test('Korzo roof requires the reviewed footprint and estimated eaves', () => {
  const geometry = structuredClone(corner.geometry);
  geometry.coordinates[0][3][0] += 0.1;
  for (const change of [{ geometry }, { osm_version: 9 }, { osm_type: 'relation' },
    { osm_id: 77810123 }, { height_m: { value: 13.2, origin: 'observed' } },
    { height_m: { value: 14, origin: 'estimated' } }]) {
    assert.equal(korzoRoof({ ...corner, ...change }), null);
  }
});

test('two upward-facing caps flank the turn without changing the survey', () => {
  const before = structuredClone(corner);
  const { position, normal } = korzoRoof(corner).attributes;
  assert.deepEqual(corner, before);
  const peaks = new Set();
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    assert.ok(y >= 13.199 && y <= 17);
    if (y !== 17) continue;
    assert.ok(normal.getY(i) > 0);
    const x = position.getX(i), z = position.getZ(i);
    const peak = [[70, -77.9], [74.7, -72.5]].findIndex(([cx, cz]) =>
      Math.hypot(x - cx, z - cz) < 0.21);
    assert.ok(peak >= 0);
    peaks.add(peak);
  }
  assert.equal(peaks.size, 2);
});
