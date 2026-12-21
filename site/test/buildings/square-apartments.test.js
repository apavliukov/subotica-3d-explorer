import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../../build/import/scene.json' with { type: 'json' };
import { createLandmarkFacade } from '../../src/buildings/landmark-facades.js';
import { must } from '../must.js';
import { modelledFacade } from './modelled-facade.js';

const block = must(scene.buildings.find((b) => b.osm_type === 'way' && b.osm_id === 77810148));

test('square apartments require all three reviewed street edges', () => {
    const geometry = structuredClone(block.geometry);
    geometry.coordinates[0][2][1] += 0.1;
    for (const change of [
        { geometry },
        { osm_version: 6 },
        { osm_type: 'relation' },
        { height_m: { value: 19.8, origin: 'observed' } },
        { height_m: { value: 20, origin: 'estimated' } },
    ]) {
        assert.equal(createLandmarkFacade({ ...block, ...change }), null);
    }
});

test('the projecting apartments leave the pavement clear and retain the six-level envelope', () => {
    const before = structuredClone(block);
    const { geometry, wallHeight } = modelledFacade(block);
    assert.deepEqual(block, before);
    assert.equal(wallHeight, undefined);
    const { position } = geometry.attributes;
    const street = block.geometry.coordinates[0].slice(1, 5);
    let overhang = false;
    for (let i = 0; i < position.count; i++) {
        const x = position.getX(i),
            y = position.getY(i),
            z = position.getZ(i);
        assert.ok(y >= 0 && y <= must(block.height_m).value + 0.001);
        const depth = Math.min(
            ...street.slice(1).map(([c, d], j) => {
                const [a, b] = street[j];
                const dx = c - a,
                    dz = d - b;
                const t = Math.max(
                    0,
                    Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)),
                );
                return Math.hypot(x - a - t * dx, z - b - t * dz);
            }),
        );
        if (y < 3.7) assert.ok(depth < scene.player_radius_m);
        if (depth > 0.9) overhang = true;
    }
    assert.ok(overhang);
});
