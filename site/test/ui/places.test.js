import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../../../build/import/scene.json' with { type: 'json' };
import { createCollisionCheck, EYE_HEIGHT } from '../../src/world.js';
import { createWalkCamera } from '../../src/render/walk-view.js';
import { createFurnitureCollisionCheck } from '../../src/environment/street-furniture.js';
import { createPlaceSigns, hitsSign, signTarget } from '../../src/environment/place-sign.js';
import { places, READING_DISTANCE } from '../../src/ui/places.js';
import { streetPlan } from '../../src/ui/street-plan.js';
import { STRINGS } from '../../src/ui/strings.js';

test('the shared plan covers the whole study area and all six translated places', () => {
    const { west, north, width, height, paths } = streetPlan(data);
    assert.deepEqual([west, north, west + width, north + height], data.bounds);
    assert.ok(paths.every((path) => !/undefined|NaN/.test(path.d)));
    assert.ok(paths.some((path) => path.fill === '#ac603d' && path.d.split('M').length > 2));
    assert.equal(places.length, 6);
    for (const place of places) {
        assert.equal(new URL(place.source).protocol, 'https:');
        assert.ok(
            place.x >= west &&
                place.x <= west + width &&
                place.z >= north &&
                place.z <= north + height,
        );
        for (const strings of Object.values(STRINGS)) {
            assert.ok(strings[place.name] && strings[place.note]);
        }
    }
});

test('every sign stands on open paving and is readable only from nearby in front', () => {
    const blocked = createCollisionCheck(data);
    const furniture = createFurnitureCollisionCheck(data);
    const free = (x, z) =>
        !blocked(x, z) && !furniture(x, z) && !hitsSign(x, z, data.player_radius_m);
    const signs = createPlaceSigns().children;
    assert.equal(signs.length, places.length);
    const camera = createWalkCamera();
    places.forEach((place, index) => {
        const { x, z, name } = place;
        assert.deepEqual([signs[index].position.x, signs[index].position.z], [x, z]);
        assert.ok(!blocked(x, z) && !furniture(x, z), `${name} stands in an obstacle`);
        const length = Math.hypot(...place.front);
        const [fx, fz] = place.front.map((value) => value / length);
        function approach(distance) {
            camera.position.set(x + distance * fx, EYE_HEIGHT, z + distance * fz);
            camera.lookAt(x, 1.16, z);
            camera.updateMatrixWorld();
        }
        for (const distance of [1, 2, 3])
            assert.ok(free(x + distance * fx, z + distance * fz), `${name} at ${distance} m`);
        approach(3);
        assert.equal(signTarget(camera, 390, 844), place);
        assert.equal(signTarget(camera, 390, 844, 20, 20), null);
        approach(-2);
        assert.equal(signTarget(camera, 390, 844), null);
        approach(READING_DISTANCE + 3);
        assert.equal(signTarget(camera, 390, 844), null);
    });
});

test('walking and cycling paths leave room for the signs', async () => {
    const { pose, gait, population, bicyclePose } =
        await import('../../src/environment/square-paths.js');
    for (let step = 0; step < 1200; step++) {
        const t = step / 10;
        for (let i = 0; i < population; i++) {
            const p = pose(i, gait(i, t).time);
            assert.ok(!hitsSign(p.x, p.z, 0.5));
        }
        for (const i of [0, 1]) {
            const p = bicyclePose(i, t);
            for (const offset of [-0.55, 0, 0.55]) {
                assert.ok(
                    !hitsSign(
                        p.x + offset * Math.cos(p.bearing),
                        p.z + offset * Math.sin(p.bearing),
                        0.5,
                    ),
                );
            }
        }
    }
});
