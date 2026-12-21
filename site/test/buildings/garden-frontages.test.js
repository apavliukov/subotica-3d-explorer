import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../../build/import/scene.json' with { type: 'json' };
import { createLandmarkFacade } from '../../src/buildings/landmark-facades.js';
import { must } from '../must.js';
import { modelledFacade } from './modelled-facade.js';

for (const [ref, peak] of [
    [3, 14.5],
    [24, 13.65],
    [27, 13.2],
]) {
    test(`garden frontage ${ref} follows the reviewed snapshot`, () => {
        const building = must(scene.buildings.find((b) => b.ref === ref));
        const before = structuredClone(building);
        const { geometry } = modelledFacade(building);
        geometry.computeBoundingBox();
        assert.ok(Math.abs(must(geometry.boundingBox).max.y - peak) < 0.01);
        assert.ok(geometry.attributes.normal.array.every(Number.isFinite));
        assert.deepEqual(building, before);
        assert.equal(createLandmarkFacade({ ...building, osm_version: 0 }), null);
        before.geometry.coordinates[0][0][0] += 0.1;
        assert.equal(createLandmarkFacade(before), null);
    });
}

test('the public toilet keeps its surveyed level below a low planted roof', () => {
    const building = must(scene.buildings.find((b) => b.ref === 2));
    const before = structuredClone(building);
    const { wallHeight, geometry } = modelledFacade(building);
    geometry.computeBoundingBox();
    assert.equal(wallHeight, 0.7);
    assert.ok(must(geometry.boundingBox).max.y > 1 && must(geometry.boundingBox).max.y < 1.16);
    assert.deepEqual(building, before);
    assert.equal(createLandmarkFacade({ ...building, osm_version: 5 }), null);
    before.geometry.coordinates[0][1][0] += 0.1;
    assert.equal(createLandmarkFacade(before), null);
});

test('the villa roof has no exposed edges above the eaves', () => {
    const { geometry } = modelledFacade(must(scene.buildings.find((b) => b.ref === 24)));
    const { position } = geometry.attributes;
    const edges = new Map();
    for (let i = 0; i < position.count; i += 3) {
        const triangle = [i, i + 1, i + 2];
        for (const [j, a] of triangle.entries()) {
            const b = triangle[(j + 1) % 3];
            if (Math.max(position.getY(a), position.getY(b)) < 12) continue;
            const key = [a, b]
                .map((k) => [position.getX(k), position.getY(k), position.getZ(k)].join(','))
                .sort()
                .join('/');
            edges.set(key, (edges.get(key) ?? 0) + 1);
        }
    }
    assert.ok(edges.size > 0);
    for (const [key, count] of edges) assert.equal(count, 2, key);
});
