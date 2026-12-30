import assert from 'node:assert/strict';
import test from 'node:test';
import { BoxGeometry, DirectionalLight, Group, Mesh, Scene, Vector3 } from 'three';
import { addDaylight } from '../../src/render/daylight.js';
import { createLazyModels } from '../../src/render/lazy-models.js';
import { must } from '../must.js';

/** A scene with one house at x = 200, and a model on it that arrives on demand. */
function house() {
    const scene = new Scene();
    const parent = new Group();
    parent.name = 'house';
    scene.add(parent);
    const statue = new Mesh(new BoxGeometry(1, 1, 1).translate(200, 0, 0));
    let deliver = () => {};
    const model = {
        name: 'statue',
        parent: 'house',
        range: 150,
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
    lazy.show(new Vector3(), false);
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

test('a far model is left out without flicker at the limit, unless all are wanted', async () => {
    const { scene, statue, model } = house();
    const lazy = createLazyModels(scene, undefined, [{ ...model, load: async () => statue }]);
    await lazy.start();
    const seen = (distance, all = false) => {
        lazy.show(new Vector3(200 - distance, 0, 0), all);
        return statue.visible;
    };
    assert.deepEqual(
        [183, 148, 144, 149, 151, 148].map((distance) => seen(distance)),
        [false, false, true, true, false, false],
    );
    assert.equal(seen(183, true), true);
    assert.equal(seen(183), false);
});

test('a far model is there whenever the sun shadows are redrawn', async () => {
    const { scene, statue, model } = house();
    const setTime = addDaylight(scene);
    const { shadow } = must(scene.children.find((light) => light instanceof DirectionalLight));
    let requests = 0;
    const lazy = createLazyModels(scene, () => {
        requests++;
        setTime.refreshShadows();
    }, [{ ...model, load: async () => statue }]);
    // As main.js draws a walking frame; the renderer clears the request.
    const frame = () => {
        lazy.show(new Vector3(17, 0, 0), setTime.shadowsPending());
        const visible = statue.visible;
        shadow.needsUpdate = false;
        return visible;
    };
    frame();
    await lazy.start();
    assert.equal(requests, 1);
    assert.deepEqual([frame(), frame()], [true, false]);
    setTime('golden');
    assert.deepEqual([frame(), frame()], [true, false]);
    // No sun, no shadows to redraw.
    setTime('night');
    setTime.refreshShadows();
    assert.equal(frame(), false);
});
