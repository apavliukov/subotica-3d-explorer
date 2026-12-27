import assert from 'node:assert/strict';
import reference from './reference.json' with { type: 'json' };
import { cameraAt, captures, stages } from './slice.mjs';

assert.deepEqual(stages, reference.stages);
assert.equal(captures.length, reference.frames.length);
for (const [i, t] of captures.entries()) {
    const frame = reference.frames[i];
    const pose = cameraAt(t);
    assert.equal(pose.stage, stages[Math.floor(i / 3)].name);
    assert.equal(pose.stage, frame.stage);
    for (const [key, value] of Object.entries({ t, ...pose })) {
        if (key !== 'stage') assert.ok(Math.abs(value - frame[key]) < 1e-9, i + ' ' + key);
    }
}
