import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../build/import/scene.json' with { type: 'json' };
import { createLandmarkFacade } from '../src/landmark-facades.js';

for (const [ref, peak] of [[3, 14.5], [24, 13.65], [27, 13.2]]) {
  test(`garden frontage ${ref} follows the reviewed snapshot`, () => {
    const building = scene.buildings.find(b => b.ref === ref);
    const before = structuredClone(building);
    const { geometry } = createLandmarkFacade(building);
    geometry.computeBoundingBox();
    assert.ok(Math.abs(geometry.boundingBox.max.y - peak) < 0.01);
    assert.ok(geometry.attributes.normal.array.every(Number.isFinite));
    assert.deepEqual(building, before);
    assert.equal(createLandmarkFacade({ ...building, osm_version: 0 }), null);
    before.geometry.coordinates[0][0][0] += 0.1;
    assert.equal(createLandmarkFacade(before), null);
  });
}

test('the public toilet keeps its surveyed level below a low planted roof', () => {
  const building = scene.buildings.find(b => b.ref === 2);
  const before = structuredClone(building);
  const { wallHeight, geometry } = createLandmarkFacade(building);
  geometry.computeBoundingBox();
  assert.equal(wallHeight, 0.7);
  assert.ok(geometry.boundingBox.max.y > 1 && geometry.boundingBox.max.y < 1.16);
  assert.deepEqual(building, before);
  assert.equal(createLandmarkFacade({ ...building, osm_version: 5 }), null);
  before.geometry.coordinates[0][1][0] += 0.1;
  assert.equal(createLandmarkFacade(before), null);
});
