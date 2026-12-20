import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../build/import/scene.json' with { type: 'json' };
import { createLandmarkFacade } from '../src/landmark-facades.js';

for (const [ref, peak] of [[4, 23.9], [18, 12.1], [11, 11.65], [5, 12.45], [63, 12.6], [65, 13.7]]) {
  test(`Republic Square frontage ${ref} follows the reviewed snapshot`, () => {
    const building = scene.buildings.find(b => b.ref === ref);
    const before = structuredClone(building);
    const { geometry } = createLandmarkFacade(building);
    geometry.computeBoundingBox();
    assert.ok(Math.abs(geometry.boundingBox.max.y - peak) < 0.01);
    assert.ok(geometry.attributes.normal.array.every(Number.isFinite));
    assert.deepEqual(building, before);
    assert.equal(createLandmarkFacade({ ...building, osm_type: 'relation' }), null);
    assert.equal(createLandmarkFacade({ ...building, height_m: { value: 10 } }), null);
    assert.equal(createLandmarkFacade({ ...building, osm_version: 0 }), null);
    before.geometry.coordinates[0][0][0] += 0.1;
    assert.equal(createLandmarkFacade(before), null);
  });
}
