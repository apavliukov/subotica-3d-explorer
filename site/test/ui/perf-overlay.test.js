import assert from 'node:assert/strict';
import test from 'node:test';
import { createFrameStats, formatSummary, STATS_WINDOW } from '../../src/ui/perf-overlay.js';
import { must } from '../must.js';

test('frame stats count only intervals between consecutive drawn frames', () => {
    const stats = createFrameStats();
    stats.frame(10, false);
    for (let i = 1; i <= 60; i++) stats.frame(10 + i / 60, true);
    // After an idle pause the first frame starts a new run, not a stall.
    stats.frame(20, false);
    stats.frame(20 + 1 / 60, true);
    stats.frame(20 + 1 / 60 + 0.2, true);
    const summary = stats.summary(20.25);
    assert.equal(summary.idle, false);
    assert.equal(summary.stalls, 1);
    assert.ok(Math.abs(summary.max - 0.2) < 1e-9);
    assert.equal(stats.intervals().length, 2);
});

test('frame stats keep a rolling window and report idle when nothing draws', () => {
    const stats = createFrameStats();
    stats.frame(0, false);
    for (let i = 1; i <= 300; i++) stats.frame(i / 50, true);
    const summary = stats.summary(6);
    assert.ok(Math.abs(must(summary.fps) - 50) < 1e-6);
    assert.ok(stats.intervals().length <= STATS_WINDOW * 50 + 1);
    assert.equal(stats.summary(7).idle, true);
    assert.deepEqual(
        formatSummary(stats.summary(7), { calls: 3, triangles: 1500, reason: '', scale: 1 }).slice(
            0,
            1,
        ),
        ['idle'],
    );
});
