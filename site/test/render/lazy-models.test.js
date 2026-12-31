import assert from 'node:assert/strict';
import test from 'node:test';
import { Group, Mesh, Scene } from 'three';
import { createLazyModels } from '../../src/render/lazy-models.js';

/** A scene with one house, and a model on it that arrives on demand. */
function house() {
    const scene = new Scene();
    const parent = new Group();
    parent.name = 'house';
    scene.add(parent);
    const statue = new Mesh();
    let deliver = () => {};
    const model = {
        name: 'statue',
        parent: 'house',
        load: () =>
            new Promise((resolve) => {
                deliver = () => resolve(statue);
            }),
    };
    return { scene, parent, statue, model, deliver: () => deliver() };
}

test('a late model joins its parent with shadows, once, and only then counts as ready', async () => {
    const { scene, parent, statue, model, deliver } = house();
    let added = 0;
    const lazy = createLazyModels(scene, () => added++, [model]);
    let ready = false;
    lazy.ready.then(() => (ready = true));
    const started = lazy.start();
    await new Promise((resolve) => setTimeout(resolve));
    assert.deepEqual([parent.children.length, added, ready], [0, 0, false]);
    deliver();
    await started;
    assert.ok(ready);
    assert.equal(added, 1);
    assert.equal(statue.parent, parent);
    assert.ok(statue.castShadow && statue.receiveShadow);
});

test('a failed model leaves a warning, and the next one still arrives', async (t) => {
    const { scene, statue, model } = house();
    const warn = t.mock.method(console, 'warn', () => {});
    const broken = { ...model, load: () => Promise.reject(new Error('offline')) };
    const lazy = createLazyModels(scene, undefined, [
        broken,
        { ...model, load: async () => statue },
    ]);
    await lazy.start();
    await lazy.ready;
    assert.equal(warn.mock.callCount(), 1);
    assert.equal(statue.parent?.name, 'house');
});

test('without its parent a model is not downloaded', async () => {
    const { model } = house();
    let added = 0;
    const load = () => assert.fail('downloaded');
    const lazy = createLazyModels(new Scene(), () => added++, [{ ...model, load }]);
    await lazy.start();
    await lazy.ready;
    assert.equal(added, 0);
});
