import assert from 'node:assert/strict';
import test from 'node:test';
import { createGpuTimer } from '../../src/profile/gpu-timer.js';

test('the GPU timer drops an impossible driver value', () => {
    const results = [14e6, 960766e6, 15e6];
    let next = 0;
    const gl = /** @type {any} */ ({
        QUERY_RESULT: 1,
        QUERY_RESULT_AVAILABLE: 2,
        getExtension: () => ({ TIME_ELAPSED_EXT: 3, GPU_DISJOINT_EXT: 4 }),
        getParameter: () => false,
        createQuery: () => ({ result: results[next++] }),
        beginQuery() {},
        endQuery() {},
        deleteQuery() {},
        getQueryParameter: (query, name) => (name === 1 ? query.result : true),
    });
    const timer = createGpuTimer(gl);
    const samples = results.map(() => ({ gpu: null }));
    for (const sample of samples) {
        timer.begin();
        timer.end(sample);
    }
    timer.poll();
    assert.deepEqual(
        samples.map(({ gpu }) => gpu),
        [14, null, 15],
    );
    assert.equal(timer.pending, 0);
});
