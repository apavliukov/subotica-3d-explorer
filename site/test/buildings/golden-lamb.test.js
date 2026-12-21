import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../../build/import/scene.json' with { type: 'json' };
import { createLandmarkFacade } from '../../src/buildings/landmark-facades.js';
import { must } from '../must.js';
import { modelledFacade } from './modelled-facade.js';

const hotel = must(scene.buildings.find((b) => b.osm_type === 'way' && b.osm_id === 77810099));

test('Golden Lamb requires the reviewed street edge and estimated height', () => {
    const geometry = structuredClone(hotel.geometry);
    geometry.coordinates[0][3][0] += 0.1;
    for (const change of [
        { geometry },
        { osm_version: 6 },
        { osm_type: 'relation' },
        { height_m: { ...must(hotel.height_m), value: 10 } },
        { height_m: { ...must(hotel.height_m), origin: 'observed' } },
    ]) {
        assert.equal(createLandmarkFacade({ ...hotel, ...change }), null);
    }
});

test('Golden Lamb portals stay inside the collision buffer and retain the survey', () => {
    const before = structuredClone(hotel);
    const { geometry, wallHeight } = modelledFacade(hotel);
    assert.deepEqual(hotel, before);
    const { position, normal } = geometry.attributes;
    let peak = 0;
    for (let i = 0; i < position.count; i++) {
        const y = position.getY(i);
        const depth =
            ((position.getX(i) - 128.84) * 4.26 + (position.getZ(i) + 80.47) * 23.3) /
            Math.hypot(4.26, 23.3);
        assert.ok(depth > 0 && (y > 3 || depth < scene.player_radius_m));
        assert.ok(normal.getX(i) * 4.26 + normal.getZ(i) * 23.3 > 0);
        peak = Math.max(peak, y);
    }
    assert.ok(peak > must(wallHeight));
});
