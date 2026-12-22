import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../../build/import/scene.json' with { type: 'json' };
import { createFurnitureCollisionCheck } from '../../src/environment/street-furniture.js';
import { createTourPath, yawAlong } from '../../src/profile/tour.js';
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
