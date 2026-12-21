import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../../build/import/scene.json' with { type: 'json' };
import { createLandmarkFacade } from '../../src/buildings/landmark-facades.js';
import { must } from '../must.js';
import { modelledFacade } from './modelled-facade.js';

for (const [ref, eaves, peak] of [
    [29, 18.3, 22.43],
    [68, 10.4, 13.4],
    [69, 5.4, 8.7],
    [78, 9.8, 12.1],
    [87, 9.8, 12.4],
]) {
    test(`ref ${ref} has an upward roof and only replaces the reviewed fallback`, () => {
        const building = must(scene.buildings.find((item) => item.ref === ref));
        const before = structuredClone(building);
        const { geometry, wallHeight } = modelledFacade(building);
        assert.deepEqual(building, before);
        assert.equal(wallHeight, eaves);
        const { position, normal } = geometry.attributes;
        assert.ok(position.array.every(Number.isFinite));
        let highest = 0;
        let roof = false;
        for (let i = 0; i < position.count; i++) {
            highest = Math.max(highest, position.getY(i));
            if (position.getY(i) > eaves + 0.001) assert.ok(normal.getY(i) >= 0);
            if (normal.getY(i) > 0 && position.getY(i) > eaves) roof = true;
        }
        assert.ok(roof && Math.abs(highest - peak) < 0.001);

        const changed = structuredClone(building.geometry);
        changed.coordinates[0][1][0] += 0.1;
        for (const change of [
            { geometry: changed },
            { osm_version: building.osm_version + 1 },
            { osm_type: 'relation' },
            { height_m: { ...must(building.height_m), value: 12 } },
        ]) {
            assert.equal(createLandmarkFacade({ ...building, ...change }), null);
        }
    });
}
