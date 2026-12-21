import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../../build/import/scene.json' with { type: 'json' };
import { korzoCorner } from '../../src/buildings/korzo-roof.js';
import { must } from '../must.js';

const corner = must(scene.buildings.find((b) => b.osm_type === 'way' && b.osm_id === 77810122));

test('Korzo roof requires the reviewed footprint and estimated eaves', () => {
    const geometry = structuredClone(corner.geometry);
    geometry.coordinates[0][3][0] += 0.1;
    for (const change of [
        { geometry },
        { osm_version: 9 },
        { osm_type: 'relation' },
        { osm_id: 77810123 },
        { height_m: { value: 13.2, origin: 'observed' } },
        { height_m: { value: 14, origin: 'estimated' } },
    ]) {
        assert.equal(korzoCorner({ ...corner, ...change }), null);
    }
});

test('two upward-facing caps flank the turn without changing the survey', () => {
    const before = structuredClone(corner);
    const { position, normal } = must(korzoCorner(corner)).geometry.attributes;
    assert.deepEqual(corner, before);
    const peaks = new Set();
    for (let i = 0; i < position.count; i++) {
        const y = position.getY(i);
        assert.ok(y >= 0 && y <= 17);
        if (y !== 17) continue;
        assert.ok(normal.getY(i) > 0);
        const x = position.getX(i),
            z = position.getZ(i);
        const peak = [
            [70, -77.9],
            [74.7, -72.5],
        ].findIndex(([cx, cz]) => Math.hypot(x - cx, z - cz) < 0.21);
        assert.ok(peak >= 0);
        peaks.add(peak);
    }
    assert.equal(peaks.size, 2);
});

test('shop glazing stays behind the collision margin and three balconies project over Korzo', () => {
    const { position } = must(korzoCorner(corner)).geometry.attributes;
    const length = Math.hypot(26.6, 4.42);
    const bays = new Set();
    for (let i = 0; i < position.count; i++) {
        const x = position.getX(i) - 74.5,
            z = position.getZ(i) + 71.01;
        const u = (26.6 * x - 4.42 * z) / length;
        const depth = (4.42 * x + 26.6 * z) / length;
        if (u < 0 || u >= length) continue;
        if (position.getY(i) < 3) assert.ok(depth < scene.player_radius_m);
        if (depth > 0.8 && position.getY(i) < 11) bays.add(Math.floor((6 * u) / length));
    }
    assert.deepEqual([...bays], [0, 2, 4]);
});

test('each street wing has three projecting dormer crowns above the eaves', () => {
    const { position } = must(korzoCorner(corner)).geometry.attributes;
    const [ring] = corner.geometry.coordinates;
    for (const edge of [0, 5]) {
        const [x, z] = ring[edge],
            [endX, endZ] = ring[edge + 1];
        const length = Math.hypot(endX - x, endZ - z);
        const dx = (endX - x) / length,
            dz = (endZ - z) / length;
        const crowns = new Set();
        for (let i = 0; i < position.count; i++) {
            if (Math.abs(position.getY(i) - 15.63) > 0.001) continue;
            const u = position.getX(i) - x,
                v = position.getZ(i) - z;
            if (Math.abs(dx * v - dz * u - 0.18) > 0.001) continue;
            crowns.add(Math.round(length - dx * u - dz * v));
        }
        assert.deepEqual(crowns, new Set([4, 12, 20]));
    }
});
