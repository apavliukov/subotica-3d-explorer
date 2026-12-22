import assert from 'node:assert/strict';
import test from 'node:test';
import { readPads, TURN_SPEED, turnAngles } from '../../src/ui/gamepad-controls.js';
import { DEAD_ZONE, MAX_PITCH } from '../../src/ui/touch-controls.js';

function pad({ axes = [0, 0, 0, 0], held = {} } = {}) {
    const buttons = Array.from({ length: 17 }, (_, i) => ({
        value: held[i] ?? 0,
        pressed: (held[i] ?? 0) > 0,
    }));
    return { mapping: /** @type {const} */ ('standard'), axes, buttons };
}

test('the left stick walks and the right stick looks, up being forward and up', () => {
    const { move, look } = readPads([pad({ axes: [0, -1, 1, 0] })]);
    assert.deepEqual(move, { x: 0, y: 1 });
    assert.equal(look.x, 1);
    assert.ok(Math.abs(look.y) < 1e-9);
});

test('a worn stick resting off centre does not drift', () => {
    const rest = DEAD_ZONE * 0.9;
    const { move, look } = readPads([pad({ axes: [rest, 0, 0, rest] })]);
    assert.deepEqual(
        [move, look],
        [
            { x: 0, y: 0 },
            { x: 0, y: 0 },
        ],
    );
});

test('an idle second gamepad does not cancel the one in use', () => {
    const { move, held } = readPads([pad({ axes: [0, -1, 0, 0], held: { 0: 1 } }), pad()]);
    assert.equal(move.y, 1);
    assert.deepEqual([...held], ['a']);
});

test('a trigger needs a real pull', () => {
    assert.equal(readPads([pad({ held: { 7: 0.1 } })]).held.size, 0);
    assert.deepEqual([...readPads([pad({ held: { 7: 0.8 } })]).held], ['rt']);
});

test('looking turns right, slows down near the centre and stops short of the vertical', () => {
    assert.ok(Math.abs(turnAngles(0, 0, { x: 1, y: 0 }, 0.5).yaw + TURN_SPEED / 2) < 1e-9);
    assert.ok(Math.abs(turnAngles(0, 0, { x: 0.5, y: 0 }, 1).yaw + TURN_SPEED / 4) < 1e-9);
    assert.equal(turnAngles(0, 0, { x: 0, y: 1 }, 60).pitch, MAX_PITCH);
    assert.equal(turnAngles(0, 0, { x: 0, y: -1 }, 60).pitch, -MAX_PITCH);
});
