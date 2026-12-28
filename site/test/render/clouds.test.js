import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, Scene, Texture, Vector3 } from 'three';

/** @import { WebGLRenderer } from 'three' */
import { createAnimationClock } from '../../src/render/animation-clock.js';
import {
    createCloudDome,
    createCloudMotion,
    createSkyPicker,
    PERIOD,
    SKIES,
} from '../../src/render/clouds.js';
import { addDaylight } from '../../src/render/daylight.js';
import { must } from '../must.js';

/** A renderer that only records what is painted where. */
function recorder() {
    /** @type {any[]} */
    const paints = [];
    const canvas = { name: 'canvas' };
    /** @type {any} */
    let target = canvas;
    const fake = {
        getRenderTarget: () => target,
        setRenderTarget: (/** @type {any} */ next) => (target = next),
        render(/** @type {any} */ painter) {
            const { y, w } = target.scissor;
            const { drift } = painter.material.uniforms;
            paints.push({ target, from: y, rows: w, drift: drift.value.clone() });
        },
    };
    return {
        paints,
        renderer: /** @type {WebGLRenderer} */ (/** @type {any} */ (fake)),
        restored: () => target === canvas,
    };
}

test('each light preset paints the clouds once over the gradient of the reflections', () => {
    const { paints, renderer, restored } = recorder();
    const scene = new Scene();
    const setTime = addDaylight(scene, 'noon', renderer);
    for (const time of ['golden', 'golden', 'dusk', 'night']) setTime(time);
    assert.deepEqual(
        paints.map((paint) => paint.rows),
        [512, 512, 512, 512],
    );
    assert.ok(restored(), 'the frame goes back to its own target');
    const dome = must(scene.children.find((child) => child.name === 'Sky dome'));
    assert.ok(dome instanceof Mesh && dome.visible && !dome.castShadow);
    assert.equal(dome.material.uniforms.gradient.value, scene.environment);
});

test('the next clouds are complete before they fade in, and the wind never jumps', () => {
    const { paints, renderer } = recorder();
    const { dome, paint, advance } = createCloudDome(renderer);
    paint(
        new Texture(),
        new Vector3(-1, 1, 0),
        {
            veil: 0.5,
            opacity: 1,
            lit: 0xffffff,
            shade: 0x808080,
            gain: 1,
            rim: 0,
        },
        SKIES.mixed,
    );
    const { uniforms } = dome.material;
    const step = 1 / 60;
    /** @type {Map<unknown, any>} */
    const drifts = new Map([[uniforms.shown.value, paints[0].drift]]);
    /** Where a cloud painted at the origin of the layer now appears. */
    const place = () => drifts.get(uniforms.shown.value).clone().add(uniforms.shownSlide.value);
    let before = place();
    let ready = 0;
    let swaps = 0;
    for (let i = 0; i < (3 * PERIOD) / step; i++) {
        const shown = uniforms.shown.value;
        const count = paints.length;
        advance(step);
        for (const { target, from, rows, drift } of paints.slice(count)) {
            assert.notEqual(target.texture, shown, 'clouds on show are never repainted');
            assert.equal(from, ready);
            assert.ok(rows <= 6, `${rows} rows at once in frame ${i}`);
            ready += rows;
            drifts.set(target.texture, drift);
        }
        if (uniforms.fade.value > 0) assert.equal(ready, 512);
        if (uniforms.shown.value !== shown) {
            swaps++;
            ready = 0;
            assert.equal(uniforms.fade.value, 0);
        }
        const now = place();
        const moved = now.distanceTo(before);
        assert.ok(moved > 0 && moved < 0.0003, `${moved}`);
        before = now;
    }
    assert.ok(swaps >= 2);
});

test('cloud motion holds one place on the clock', () => {
    const clock = createAnimationClock();
    const moveClouds = createCloudMotion(clock);
    moveClouds(true);
    moveClouds(true);
    assert.ok(clock.active);
    moveClouds(false);
    assert.ok(!clock.active);
});

test('the sky is random, never twice in a row, and a link can fix it', () => {
    let seed = 0;
    const pick = createSkyPicker(null, () => (seed = (seed + 0.37) % 1));
    const seen = Array.from({ length: 60 }, pick);
    assert.equal(new Set(seen).size, Object.keys(SKIES).length);
    assert.ok(seen.every((sky, i) => sky !== seen[i - 1]));
    const fixed = createSkyPicker('cumulus');
    assert.ok(fixed() === SKIES.cumulus && fixed() === SKIES.cumulus);
    assert.ok(Object.values(SKIES).includes(createSkyPicker('constructor')()));
});
