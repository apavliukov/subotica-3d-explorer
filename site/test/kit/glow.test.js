import assert from 'node:assert/strict';
import test from 'node:test';
import { BoxGeometry, Mesh, Scene } from 'three';
import { eveningLights } from '../../src/environment/evening-lights.js';
import { diodeGeometry, glowGeometry, glowMaterial, wireGeometry } from '../../src/kit/glow.js';

/** @typedef {import('../../src/kit/glow.js').Point} Point */

/** @type {Point[][]} */
const path = [
    [
        [0, 0, 0],
        [0, 1, 0],
        [1, 1, 0],
    ],
];

test('a glowing part keeps its light beside parts that stay dark', () => {
    const geometry = glowGeometry([
        [new BoxGeometry(), '#888888'],
        [diodeGeometry(path, { spacing: 0.5, radius: 0.01 }), '#ffffff', [2, 1, 0]],
    ]);
    const light = geometry.getAttribute('nightLight');
    assert.equal(light.count, geometry.getAttribute('position').count);
    assert.deepEqual([light.getX(0), light.getX(35)], [0, 0]);
    // Two metres of wire carry four diodes of six triangles.
    assert.equal(light.count, 36 + 4 * 18);
    assert.equal(light.getX(36), 1);
    assert.ok(Math.abs(light.getY(36) - 0.5) < 0.01);
    assert.equal(light.getW(36), 0);
});

test('wires face outwards', () => {
    const { position, normal } = wireGeometry([path[0].slice(0, 2)], 0.1).attributes;
    for (let i = 0; i < position.count; i++) {
        const facing = position.getX(i) * normal.getX(i) + position.getZ(i) * normal.getZ(i);
        assert.ok(facing > 0);
    }
});

test('the evening lights keep the light that a decoration brings', () => {
    const scene = new Scene();
    const geometry = glowGeometry([[new BoxGeometry(), '#ffffff', [1, 1, 1]]]);
    const light = geometry.getAttribute('nightLight');
    scene.add(new Mesh(geometry, glowMaterial));
    const setLight = eveningLights(scene);
    setLight('night');
    assert.equal(geometry.getAttribute('nightLight'), light);
    assert.match(glowMaterial.customProgramCacheKey(), /night-source/);
    setLight('day');
    assert.doesNotMatch(glowMaterial.customProgramCacheKey(), /night/);
});
