import assert from 'node:assert/strict';
import test from 'node:test';
import {
    DEAD_ZONE,
    lookAngles,
    MAX_PITCH,
    STICK_RADIUS,
    stickVector,
} from '../../src/ui/touch-controls.js';

test('a resting thumb inside the dead zone does not walk', () => {
    assert.deepEqual(stickVector(0, 0), { x: 0, y: 0 });
    const inside = STICK_RADIUS * DEAD_ZONE * 0.9;
    assert.deepEqual(stickVector(inside, 0), { x: 0, y: 0 });
});

test('dragging up walks forward and the pace grows to a full step', () => {
    const half = stickVector(0, -STICK_RADIUS * (DEAD_ZONE + (1 - DEAD_ZONE) / 2));
    assert.ok(Math.abs(half.y - 0.5) < 1e-9);
    assert.ok(Math.abs(half.x) < 1e-9);
    assert.deepEqual(stickVector(0, -STICK_RADIUS), { x: 0, y: 1 });
});

test('dragging past the rim keeps a full step in the dragged direction', () => {
    const far = stickVector(STICK_RADIUS * 3, STICK_RADIUS * 3);
    assert.ok(Math.abs(Math.hypot(far.x, far.y) - 1) < 1e-9);
    assert.ok(far.x > 0 && far.y < 0);
});

test('a look drag across the whole view turns half around', () => {
    const { yaw, pitch } = lookAngles(0, 0, 400, 0, 400);
    assert.ok(Math.abs(yaw + Math.PI) < 1e-9);
    assert.equal(pitch, 0);
});

test('looking up and down stops short of the vertical', () => {
    assert.equal(lookAngles(0, 0, 0, -10000, 400).pitch, MAX_PITCH);
    assert.equal(lookAngles(0, 0, 0, 10000, 400).pitch, -MAX_PITCH);
    assert.ok(lookAngles(0, 0, 0, -10, 400).pitch > 0);
});
