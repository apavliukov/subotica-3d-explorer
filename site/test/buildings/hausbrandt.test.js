import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../../build/import/scene.json' with { type: 'json' };
import { createLandmarkFacade } from '../../src/buildings/landmark-facades.js';
import { cafeTerrace, hausbrandtFacade } from '../../src/buildings/hausbrandt.js';
import {
    addStreetFurniture,
    createFurnitureCollisionCheck,
} from '../../src/environment/street-furniture.js';
import { createCollisionCheck } from '../../src/world.js';
import { must } from '../must.js';
import { modelledFacade } from './modelled-facade.js';

const cafe = must(scene.buildings.find((b) => b.osm_type === 'way' && b.osm_id === 77765210));

test('Hausbrandt targets the clipped corner and leaves number 9 alone', () => {
    const geometry = structuredClone(cafe.geometry);
    geometry.coordinates[0][8][0] += 0.1;
    for (const change of [
        { geometry },
        { osm_version: 4 },
        { osm_type: 'relation' },
        { height_m: { ...must(cafe.height_m), value: 8 } },
        { levels: { ...must(cafe.levels), value: 3 } },
    ]) {
        assert.equal(createLandmarkFacade({ ...cafe, ...change }), null);
    }
    assert.equal(hausbrandtFacade(must(scene.buildings.find((b) => b.ref === 38))), null);
});

test('Hausbrandt roof rises over the corner without changing the survey footprint', () => {
    const before = structuredClone(cafe);
    const { geometry, wallHeight } = modelledFacade(cafe);
    assert.deepEqual(cafe, before);
    assert.equal(wallHeight, 8.6);
    const { position, normal } = geometry.attributes;
    geometry.computeBoundingBox();
    assert.ok(Math.abs(must(geometry.boundingBox).max.y - 13.45) < 0.001);
    for (let i = 0; i < position.count; i++) {
        assert.ok(Math.abs(Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i)) - 1) < 0.001);
        if (position.getY(i) > wallHeight + 0.01) assert.ok(normal.getY(i) > 0);
        if (position.getY(i) > 11) assert.ok(position.getX(i) < -50);
    }
});

test('terrace seats and tables block movement but leave the doorway and aisle clear', () => {
    const outside = createCollisionCheck(scene);
    const hit = createFurnitureCollisionCheck(scene);
    const places = cafeTerrace(scene);
    assert.equal(places.length, 7);
    for (const { x, z, angle } of places) {
        for (const offset of [-0.61, 0, 0.61]) {
            const point = [x + offset * Math.cos(angle), z - offset * Math.sin(angle)];
            assert.ok(!outside(...point));
            assert.ok(hit(...point));
        }
    }
    function clear(x, z) {
        assert.ok(!outside(x, z) && !hit(x, z), `blocked at ${x}, ${z}`);
    }
    for (let d = 0.5; d <= 6; d += 0.1) clear(-52.33 - 0.95 * d, -106.24 + 0.313 * d);
    for (let d = -1; d <= 16; d += 0.1) clear(-51.71 + 0.966 * d, -102.16 + 0.26 * d);
});

test('terrace instances and obstacles require the reviewed café', () => {
    function counts(data) {
        const meshes = [];
        addStreetFurniture({ add: (mesh) => meshes.push(mesh) }, data);
        return meshes.filter((m) => m.name.startsWith('Hausbrandt')).map((m) => m.count);
    }
    assert.deepEqual(counts(scene), [5, 2]);
    const changed = { ...scene, buildings: [{ ...cafe, osm_version: 4 }] };
    assert.deepEqual(counts(changed), []);
    const { x, z } = cafeTerrace(scene)[0];
    assert.ok(!createFurnitureCollisionCheck(changed)(x, z));
});
