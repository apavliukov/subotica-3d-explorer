import assert from 'node:assert/strict';
import test from 'node:test';
import { Color } from 'three';
import { masonry } from '../../src/kit/materials.js';
import scene from '../../../build/import/scene.json' with { type: 'json' };
import { createLandmarkFacade } from '../../src/buildings/landmark-facades.js';
import { createLibrarySculptures } from '../../src/buildings/library-sculptures.js';
import { createCollisionCheck } from '../../src/world.js';
import { must } from '../must.js';
import { modelledFacade } from './modelled-facade.js';

const library = must(scene.buildings.find((b) => b.osm_type === 'way' && b.osm_id === 79469503));

test('only the pinned library with its original fallback receives the height override', () => {
    assert.deepEqual(
        scene.buildings.filter(
            (b) => createLandmarkFacade(b)?.mesh?.name === 'City Library facade',
        ),
        [library],
    );
    const geometry = structuredClone(library.geometry);
    geometry.coordinates[0][4][0] += 0.1;
    for (const change of [
        { geometry },
        { osm_version: 9 },
        { osm_type: 'relation' },
        { height_m: { ...must(library.height_m), value: 12 } },
        { height_m: { ...must(library.height_m), origin: 'observed' } },
    ]) {
        assert.equal(createLandmarkFacade({ ...library, ...change }), null);
    }
});

test('library roof faces up, crest clears the ridge and relief leaves the walk intact', () => {
    const before = structuredClone(library);
    const { geometry, wallHeight } = modelledFacade(library);
    assert.deepEqual(library, before);
    assert.equal(wallHeight, 13);
    const blocked = createCollisionCheck(scene);
    const { position, normal } = geometry.attributes;
    const heights = [],
        ridge = [];
    for (let i = 0; i < position.count; i++) {
        const y = position.getY(i);
        heights.push(y);
        if (y === 0) assert.ok(blocked(position.getX(i), position.getZ(i)));
        if (y === 16) {
            assert.ok(normal.getY(i) > 0.5);
            ridge.push([position.getX(i), position.getZ(i)].join(','));
        }
    }
    assert.equal(new Set(ridge).size, 2);
    assert.equal(ridge.length, 8);
    assert.equal(Math.min(...heights), 0);
    assert.equal(Math.max(...heights), 16.5);
    for (const [x, z] of [
        [110, -13],
        [103, 20],
        [123, 3],
        [135, 17],
    ])
        assert.equal(blocked(x, z), false);
});

test('both sculpted heads project about a metre from the entrance plane', async () => {
    const { position } = (await createLibrarySculptures()).geometry.attributes;
    const [a, b] = [library.geometry.coordinates[0][8], library.geometry.coordinates[0][0]];
    const dx = b[0] - a[0],
        dz = b[1] - a[1];
    const heads = new Set();
    for (let i = 0; i < position.count; i++) {
        const y = position.getY(i);
        if (y < 4.1 || y > 4.6) continue;
        const x = position.getX(i) - a[0],
            z = position.getZ(i) - a[1];
        if ((z * dx - x * dz) / Math.hypot(dx, dz) > 1) {
            heads.add(Math.sign(x * dx + z * dz - (dx * dx + dz * dz) / 2));
        }
    }
    assert.deepEqual(heads, new Set([-1, 1]));
});

test('library return has three ground-floor windows and no inferred upper glazing', () => {
    const { position, color } = modelledFacade(library).geometry.attributes;
    const [a, b] = library.geometry.coordinates[0].slice(7, 9);
    const dx = b[0] - a[0],
        dz = b[1] - a[1];
    const length = Math.hypot(dx, dz);
    const glass = new Color(masonry.glass);
    const bays = new Set();
    for (let i = 0; i < position.count; i++) {
        const x = position.getX(i) - a[0],
            z = position.getZ(i) - a[1];
        const depth = (z * dx - x * dz) / length;
        if (depth < 0.01 || depth > 0.2) continue;
        if (
            Math.abs(color.getX(i) - glass.r) > 1e-6 ||
            Math.abs(color.getY(i) - glass.g) > 1e-6 ||
            Math.abs(color.getZ(i) - glass.b) > 1e-6
        )
            continue;
        const fromSquare = length - (x * dx + z * dz) / length;
        assert.ok(position.getY(i) < 4.8);
        assert.ok(fromSquare > 1 && fromSquare < 9);
        bays.add(Math.floor(fromSquare / 3.5));
    }
    assert.deepEqual(bays, new Set([0, 1, 2]));
});
