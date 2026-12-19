import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../build/import/scene.json' with { type: 'json' };
import { createLandmarkFacade } from '../src/landmark-facades.js';

const palace = scene.buildings.find(b => b.osm_type === 'relation' && b.osm_id === 1180038);

test('Vojnich relief requires the reviewed Korzo edge and estimated height', () => {
  const geometry = structuredClone(palace.geometry);
  geometry.coordinates[0][8][0] += 0.1;
  for (const change of [{ geometry }, { osm_version: 5 }, { osm_type: 'way' }, { osm_id: 1180039 },
    { height_m: { ...palace.height_m, value: 12 } },
    { height_m: { ...palace.height_m, origin: 'observed' } }]) {
    assert.equal(createLandmarkFacade({ ...palace, ...change }), null);
  }
});

test('Vojnich street roof and pointed bay clear the eaves without changing survey geometry', () => {
  const before = structuredClone(palace);
  const { mesh, wallHeight } = createLandmarkFacade(palace);
  assert.deepEqual(palace, before);
  assert.equal(wallHeight, 13.2);
  const { position, normal } = mesh.geometry.attributes;
  const peaks = [];
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    if (y > wallHeight + 0.01) {
      assert.ok(normal.getY(i) > 0);
      peaks.push(y);
    }
    const outward = ((position.getX(i) - 101.1) * 5.04 +
      (position.getZ(i) + 75.43) * 27.74) / Math.hypot(5.04, 27.74);
    if (outward > 0.15) assert.ok(y > 4.59);
  }
  assert.deepEqual([...new Set(peaks)], [17, 18.5]);
  assert.equal(peaks.filter(y => y === 18.5).length, 4);
});
