import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../../build/import/scene.json' with { type: 'json' };
import { createLandmarkFacade } from '../../src/buildings/landmark-facades.js';
import { must } from '../must.js';
import { modelledFacade } from './modelled-facade.js';

for (const [ref, peak] of [
    [4, 23.9],
    [18, 12.1],
    [11, 11.65],
    [5, 12.45],
    [63, 12.6],
    [65, 13.7],
    [64, 13.7],
]) {
    test(`Republic Square frontage ${ref} follows the reviewed snapshot`, () => {
        const building = must(scene.buildings.find((b) => b.ref === ref));
        const before = structuredClone(building);
        const { geometry } = modelledFacade(building);
        geometry.computeBoundingBox();
        assert.ok(Math.abs(must(geometry.boundingBox).max.y - peak) < 0.01);
        assert.ok(geometry.attributes.normal.array.every(Number.isFinite));
        assert.deepEqual(building, before);
        assert.equal(createLandmarkFacade({ ...building, osm_type: 'relation' }), null);
        assert.equal(
            createLandmarkFacade({
                ...building,
                height_m: { ...must(building.height_m), value: 10 },
            }),
            null,
        );
        assert.equal(createLandmarkFacade({ ...building, osm_version: 0 }), null);
        before.geometry.coordinates[0][0][0] += 0.1;
        assert.equal(createLandmarkFacade(before), null);
    });
}

test('the arcade roofs meet along the party wall at Trg republike 16', () => {
    for (const ref of [64, 65]) {
        const { wallHeight, geometry } = modelledFacade(
            must(scene.buildings.find((b) => b.ref === ref)),
        );
        assert.equal(wallHeight, 10.4);
        const { position, normal } = geometry.attributes;
        const seam = new Set();
        for (let i = 0; i < position.count; i++) {
            const y = position.getY(i);
            if (y < wallHeight - 0.001) continue;
            assert.ok(normal.getY(i) > 0);
            const point = [position.getX(i), y, position.getZ(i)]
                .map((n) => n.toFixed(2))
                .join(',');
            seam.add(point);
        }
        for (const point of [
            '-119.34,10.40,-72.93',
            '-123.22,13.70,-78.51',
            '-127.10,10.40,-84.09',
        ]) {
            assert.ok(seam.has(point), point);
        }
    }
});
