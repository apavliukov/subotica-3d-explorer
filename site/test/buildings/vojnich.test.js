import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../../build/import/scene.json' with { type: 'json' };
import { createLandmarkFacade } from '../../src/buildings/landmark-facades.js';
import { must } from '../must.js';
import { modelledFacade } from './modelled-facade.js';

const palace = must(scene.buildings.find((b) => b.osm_type === 'relation' && b.osm_id === 1180038));

test('Vojnich relief requires the reviewed Korzo edge and estimated height', () => {
    const geometry = structuredClone(palace.geometry);
    geometry.coordinates[0][8][0] += 0.1;
    for (const change of [
        { geometry },
        { osm_version: 5 },
        { osm_type: 'way' },
        { osm_id: 1180039 },
        { height_m: { ...must(palace.height_m), value: 12 } },
        { height_m: { ...must(palace.height_m), origin: 'observed' } },
    ]) {
        assert.equal(createLandmarkFacade({ ...palace, ...change }), null);
    }
});

test('Vojnich street roof and pointed bay clear the eaves without changing survey geometry', () => {
    const before = structuredClone(palace);
    const { geometry, wallHeight } = modelledFacade(palace);
    assert.deepEqual(palace, before);
    assert.equal(wallHeight, 13.2);
    const { position, normal } = geometry.attributes;
    const peaks = [];
    for (let i = 0; i < position.count; i++) {
        const y = position.getY(i);
        if (y > wallHeight + 0.01) {
            assert.ok(normal.getY(i) > 0);
            peaks.push(y);
        }
        const outward =
            ((position.getX(i) - 101.1) * 5.04 + (position.getZ(i) + 75.43) * 27.74) /
            Math.hypot(5.04, 27.74);
        if (outward > scene.player_radius_m) assert.ok(y > 4.59);
    }
    assert.deepEqual([...new Set(peaks)], [17, 18.5]);
    assert.equal(peaks.filter((y) => y === 18.5).length, 4);
});

test('the stone balcony wraps the pointed bay above the arcade', () => {
    const { position } = modelledFacade(palace).geometry.attributes;
    const length = Math.hypot(27.74, 5.04);
    const ends = new Set();
    for (let i = 0; i < position.count; i++) {
        const x = position.getX(i) - 101.1,
            z = position.getZ(i) + 75.43;
        const depth = (5.04 * x + 27.74 * z) / length;
        if (depth < 2.3) continue;
        assert.ok(position.getY(i) > 4.6 && position.getY(i) < 6);
        const offset = (27.74 * x - 5.04 * z) / length - length / 2;
        if (Math.abs(offset) > 2.3) ends.add(Math.sign(offset));
    }
    assert.equal(ends.size, 2);
});
