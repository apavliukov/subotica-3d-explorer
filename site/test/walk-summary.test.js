import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { summarize, summarizeWalk } from '../scripts/walk-summary.cjs';

test('walking excludes only the initial interval and retains first-frame peaks', () => {
    const first = { dt: 2700, draws: 90, triangles: 500 };
    const legs = [
        { frames: [first, { dt: 20, draws: 20, triangles: 200 }] },
        { frames: [{ dt: 180, draws: 10, triangles: 100 }] },
    ];
    assert.deepEqual(summarizeWalk(legs), {
        frames: 3,
        p95: 180,
        avgFps: 10,
        maxGap: 180,
        gaps100: 1,
        peakCalls: 90,
        peakTriangles: 500,
    });
    assert.equal(first.dt, 2700);
    assert.equal(summarize([first]).maxGap, 2700);
});

test('short walks have no measurable interval until the second frame', () => {
    const frame = { dt: null, draws: 1, triangles: 2 };
    assert.deepEqual(summarizeWalk([]), summarize([]));
    assert.deepEqual(summarizeWalk([{ frames: [frame] }]), summarize([frame]));
    assert.equal(summarizeWalk([{ frames: [frame, { ...frame, dt: 20 }] }]).avgFps, 50);
});

test('Firefox replay reproduces the original summary and isolates the idle gap', () => {
    const path = new URL(
        '../../docs/performance/audits/2026-12-26-firefox/run.json.gz',
        import.meta.url,
    );
    const { legs, walk } = JSON.parse(gunzipSync(readFileSync(path)).toString());
    assert.deepEqual(summarizeWalk(legs), {
        frames: 641,
        p95: 373.5,
        avgFps: 3.4,
        maxGap: 1600.8,
        gaps100: 639,
        peakCalls: 63,
        peakTriangles: 185169,
    });
    assert.deepEqual(summarize(legs.flatMap((leg) => leg.frames)), walk);
});
