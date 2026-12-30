import assert from 'node:assert/strict';
import test from 'node:test';
import {
    createRenderScale,
    EFFECTS_PIXELS,
    effectsRatio,
    frameRatios,
    MIN_SCALE,
} from '../../src/render/render-scale.js';

const run = (scaler, interval, seconds) => {
    let changed = 0;
    for (let t = 0; t < seconds; t += interval) changed += scaler.frame(interval);
    return changed;
};

test('slow frames lower the resolution down to the floor', () => {
    const scaler = createRenderScale();
    assert.ok(run(scaler, 1 / 25, 1.05) >= 1);
    assert.ok(scaler.scale < 1);
    run(scaler, 1 / 20, 30);
    assert.equal(scaler.scale, MIN_SCALE);
});

test('fast frames raise it back to full, steady ones keep it', () => {
    const scaler = createRenderScale();
    run(scaler, 1 / 25, 3);
    const lowered = scaler.scale;
    run(scaler, 1 / 45, 3);
    assert.equal(scaler.scale, lowered);
    run(scaler, 1 / 60, 20);
    assert.equal(scaler.scale, 1);
});

test('presentation stalls do not count as slow drawing', () => {
    const scaler = createRenderScale();
    run(scaler, 0.4, 10);
    assert.equal(scaler.scale, 1);
});

test('the effects limit lowers only a view that exceeds it', () => {
    assert.equal(effectsRatio(1, 1920, 1080), 1);
    const ratio = effectsRatio(1.5, 1707, 1067);
    assert.ok(ratio < 1.5);
    assert.ok(Math.abs(1707 * ratio * 1067 * ratio - EFFECTS_PIXELS) < 1);
});

test('adaptive steps leave the canvas alone while the effect chain draws', () => {
    assert.deepEqual(frameRatios(1.5, 1, true), { canvas: 1.5, scene: 1.5 });
    assert.deepEqual(frameRatios(1.5, 0.6, true), { canvas: 1.5, scene: 1.5 * 0.6 });
});

test('direct drawing resizes the canvas itself', () => {
    assert.deepEqual(frameRatios(1.5, 0.6, false), { canvas: 1.5 * 0.6, scene: 1.5 * 0.6 });
});
