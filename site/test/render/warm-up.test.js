import assert from 'node:assert/strict';
import test from 'node:test';
import { Group, Mesh } from 'three';
import { drawEverything } from '../../src/render/warm-up.js';

test('the warm-up frame draws with culling off and restores it', () => {
    const scene = new Group();
    const culled = new Mesh();
    const always = new Mesh();
    always.frustumCulled = false;
    scene.add(culled, always);
    /** @type {boolean[]} */
    let during = [];
    drawEverything(scene, () => {
        during = [culled.frustumCulled, always.frustumCulled];
    });
    assert.deepEqual(during, [false, false]);
    assert.equal(culled.frustumCulled, true);
    assert.equal(always.frustumCulled, false);
});

test('culling comes back even when the frame throws', () => {
    const scene = new Group();
    const mesh = new Mesh();
    scene.add(mesh);
    assert.throws(() =>
        drawEverything(scene, () => {
            throw new Error('context lost');
        }),
    );
    assert.equal(mesh.frustumCulled, true);
});
