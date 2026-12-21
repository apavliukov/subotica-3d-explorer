import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../../build/import/scene.json' with { type: 'json' };
import { createLandmarkFacade } from '../../src/buildings/landmark-facades.js';
import { must } from '../must.js';
import { modelledFacade } from './modelled-facade.js';

for (const [ref, peak] of [
    [19, 15.8],
    [12, 18.2],
    [7, 12.95],
    ...[8, 6, 9, 15, 23, 36, 49].map((ref) => [ref, 13.4]),
    ...[28, 56, 74].map((ref) => [ref, 13.7]),
]) {
    test(`Štrosmajerova approach ${ref} keeps its anchors and upward roof slopes`, () => {
        const building = must(scene.buildings.find((b) => b.ref === ref));
        const copy = structuredClone(building);
        const { geometry, wallHeight } = modelledFacade(building);
        geometry.computeBoundingBox();
        assert.ok(Math.abs(must(geometry.boundingBox).max.y - peak) < 0.001);
        const { position, normal } = geometry.attributes;
        for (let i = 0; i < position.count; i++) {
            assert.ok(normal.getX(i) ** 2 + normal.getY(i) ** 2 + normal.getZ(i) ** 2 > 0.99);
            if (position.getY(i) > must(wallHeight) + 0.001) assert.ok(normal.getY(i) > 0);
        }
        assert.deepEqual(building, copy);
        assert.equal(createLandmarkFacade({ ...building, osm_version: 0 }), null);
        assert.equal(createLandmarkFacade({ ...building, osm_type: 'relation' }), null);
        assert.equal(
            createLandmarkFacade({
                ...building,
                height_m: { ...must(building.height_m), value: 10 },
            }),
            null,
        );
        for (const point of copy.geometry.coordinates[0]) point[0] += 0.1;
        assert.equal(createLandmarkFacade(copy), null);
    });
}

function checkRidges(refs) {
    let previous;
    for (const ref of refs) {
        const { geometry, wallHeight } = modelledFacade(
            must(scene.buildings.find((b) => b.ref === ref)),
        );
        const { position } = geometry.attributes;
        const peaks = new Set();
        for (let i = 0; i < position.count; i++) {
            if (position.getY(i) > must(wallHeight) + 0.001)
                peaks.add([position.getX(i), position.getZ(i)].join());
        }
        assert.equal(peaks.size, 2);
        if (previous) assert.equal(previous.intersection(peaks).size, 1);
        previous = peaks;
    }
}

test('the west ridge runs from number 4 to 16', () => checkRidges([8, 6, 9, 15, 23, 36, 49]));
test('the east ridge runs from number 5 to 9', () => checkRidges([28, 56, 74]));
