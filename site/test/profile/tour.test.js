import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../../build/import/scene.json' with { type: 'json' };
import { createFurnitureCollisionCheck } from '../../src/environment/street-furniture.js';
import { createTourPath, DETAIL_TOUR, yawAlong } from '../../src/profile/tour.js';
import { createCollisionCheck } from '../../src/world.js';

test('the automatic walk stays where a visitor can walk', () => {
    const outside = createCollisionCheck(scene);
    const furniture = createFurnitureCollisionCheck(scene);
    const path = createTourPath();
    for (let t = 0; t <= path.duration; t += 0.05) {
        const { x, z, stage } = path.at(t);
        const place = `${stage} at ${x.toFixed(1)}, ${z.toFixed(1)}`;
        assert.ok(!outside(x, z) && !furniture(x, z), place);
    }
});

test('a walk turns smoothly out of a stand and jumps only at a cut', () => {
    const path = createTourPath([
        { name: 'stand', at: [0, 0], look: [0, -5], seconds: 2 },
        {
            name: 'walk',
            along: [
                [0, 0],
                [40, 0],
            ],
        },
        { name: 'elsewhere', at: [90, 90], look: [90, 95], seconds: 1 },
    ]);
    assert.equal(path.duration, 8);
    assert.ok(Math.abs(path.at(2.001).yaw) < 0.01);
    assert.ok(Math.abs(path.at(3.5).yaw - yawAlong(1, 0)) < 1e-9);
    assert.deepEqual(path.at(7.001), { x: 90, z: 90, yaw: yawAlong(0, 5), stage: 'elsewhere' });
    assert.equal(path.at(99).stage, 'elsewhere');
});

test('input route clears buildings and furniture and rejects a blocked first leg', async () => {
    const { default: input } = await import('../../scripts/input-route.cjs');
    const spawn = [-28.26, -55.83];
    const outside = createCollisionCheck(scene);
    const furniture = createFurnitureCollisionCheck(scene);
    for (let d = 0; d <= input.distance + 1; d += 0.05) {
        const x = spawn[0] + Math.sin(input.heading) * d;
        const z = spawn[1] - Math.cos(input.heading) * d;
        assert.ok(!outside(x, z) && !furniture(x, z), String(d));
    }
    assert.equal(input.reached(spawn, [-26.92, -48.74], 0), false);
    assert.equal(input.reached(spawn, [spawn[0], spawn[1] + input.distance], 0), true);
    assert.equal(input.reached(spawn, spawn, 1), true);
});

test('detail route reaches the portal and tilts up to the clock before the park cut', () => {
    const outside = createCollisionCheck(scene);
    const furniture = createFurnitureCollisionCheck(scene);
    const path = createTourPath(DETAIL_TOUR);
    for (let t = 0; t <= path.duration; t += 0.025) {
        const { x, z, stage } = path.at(t);
        assert.ok(!outside(x, z) && !furniture(x, z), stage + ' ' + x + ',' + z);
    }
    const clock = path.stages[5];
    const pose = path.at(clock.start + 2);
    assert.equal(clock.end - clock.start, 5);
    assert.equal(pose.x, -15);
    assert.equal(pose.z, -35);
    assert.ok('pitch' in pose && Number(pose.pitch) > 1.1);
    assert.equal(path.at(clock.end).stage, 'Park to Strossmayerova');
});
