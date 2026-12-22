import assert from 'node:assert/strict';
import test from 'node:test';
import { buildRun } from '../../src/profile/recorder.js';

function sample(time, interval, extra = {}) {
    return {
        time,
        interval,
        wait: 0,
        cpu: 2,
        gpu: 10,
        stage: 'standing',
        x: 1,
        z: 2,
        yaw: 0,
        calls: 80,
        triangles: 1000,
        scale: 1,
        width: 2000,
        height: 1000,
        ...extra,
    };
}

test('a run counts frames that missed a refresh, stalls and pauses', () => {
    const run = buildRun(
        [
            sample(1000, null),
            sample(1016, 16),
            sample(1048, 32, { gpu: null }),
            // After a pause: drawn, but not a slow frame.
            sample(5000, null, { stage: 'walking' }),
            sample(5152, 152, { stage: 'walking', gpu: 30 }),
        ],
        [],
        1000 / 60,
    );
    assert.equal(run.summary.frames, 5);
    assert.equal(run.summary.fps, 15);
    assert.equal(run.summary.latePercent, 66.7);
    assert.equal(run.summary.gpuMean, 15);
    assert.equal(run.summary.megapixels, 2);
    assert.deepEqual(run.stalls, [{ t: 4152, interval: 152, stage: 'walking', x: 1, z: 2 }]);
    assert.deepEqual(
        run.stages.map(({ stage, stalls }) => [stage, stalls]),
        [
            ['standing', 0],
            ['walking', 1],
        ],
    );
    assert.ok(run.rows.every((row) => row.length === run.columns.length));
});

test('a run keeps only its own long frames and no full script address', () => {
    const entry = (startTime) => ({
        startTime,
        duration: 80,
        blockingDuration: 30,
        scripts: [
            {
                sourceURL: 'https://example.com/assets/index-abc.js?v=1',
                sourceFunctionName: 'render',
                invokerType: 'user-callback',
                duration: 70,
            },
        ],
    });
    const run = buildRun(
        [sample(1000, null), sample(1100, 100)],
        [entry(500), entry(1010)],
        1000 / 60,
    );
    assert.equal(run.longFrames.length, 1);
    assert.equal(run.longFrames[0].t, 10);
    assert.equal(run.longFrames[0].scripts[0].file, 'index-abc.js');
});
