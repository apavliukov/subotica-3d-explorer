import assert from 'node:assert/strict';
import test from 'node:test';
import { Points, Scene, ShaderMaterial } from 'three';
import { addDaylight } from '../../src/render/daylight.js';
import { visibleStars } from '../../src/render/stars.js';

test('the fixed sky has Sirius southeast and draws the brightest stars first', () => {
    const stars = visibleStars();
    assert.deepEqual(visibleStars(), stars);
    assert.equal(stars.length, 235);
    const [east, up, south] = stars[0].direction;
    assert.ok(east > 0 && south > east && Math.abs(up - 0.38) < 0.01);
    let previous = -Infinity;
    for (const { direction, magnitude, color } of stars) {
        assert.ok(direction[1] > 0 && Math.abs(Math.hypot(...direction) - 1) < 1e-6);
        assert.ok(Number.isFinite(color) && previous <= magnitude && magnitude <= 4);
        previous = magnitude;
    }
});

test('the whole lunar disc blocks stars at night and leaves no trace at dusk', () => {
    for (const phase of ['new', 'waxing-crescent', 'first-quarter', 'full', 'waning-crescent']) {
        const scene = new Scene();
        const change = addDaylight(scene, 'night', undefined, { phase });
        const stars = scene.getObjectByName('Stars');
        assert.ok(stars instanceof Points && stars.material instanceof ShaderMaterial);
        const { moonRadius, moonSun } = stars.material.uniforms;
        const { drawRange } = stars.geometry;
        assert.ok(moonRadius.value > 0);
        assert.equal(drawRange.count, 235);
        change('dusk');
        assert.equal(moonRadius.value, 0);
        assert.equal(moonSun.value.z, -1);
        assert.equal(drawRange.count, 5);
        change('golden');
        assert.equal(drawRange.count, 0);
        change('noon');
        assert.equal(drawRange.count, 0);
        change('night');
        assert.equal(drawRange.count, 235);
        assert.ok(moonRadius.value > 0);
    }
});
