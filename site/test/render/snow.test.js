import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, MeshLambertMaterial, MeshStandardMaterial, Scene } from 'three';
import { stalls } from '../../src/environment/winter-fair-layout.js';
import { createPlaceSigns } from '../../src/environment/place-sign.js';
import { detailMaterial } from '../../src/kit/detail-mesh.js';
import { createAnimationClock } from '../../src/render/animation-clock.js';
import { addSnow } from '../../src/render/snow.js';
import { addSnowfall } from '../../src/render/snowfall.js';

test('cover switches in place, reuses the map and respects material exceptions', () => {
    const scene = new Scene();
    const bench = new Mesh(undefined, detailMaterial);
    const signs = createPlaceSigns();
    const roof = new Mesh(undefined, new MeshStandardMaterial());
    roof.castShadow = true;
    const living = new Mesh(undefined, new MeshLambertMaterial());
    living.material.userData.snowless = true;
    const glass = new Mesh(undefined, new MeshStandardMaterial({ transparent: true }));
    const path = new Mesh(undefined, new MeshStandardMaterial());
    path.userData.surface = 'path';
    scene.add(bench, roof, living, glass, path, signs);
    let passes = 0;
    const screen = {};
    let target = screen;
    const renderer = /** @type {any} */ ({
        getRenderTarget: () => target,
        setRenderTarget: (next) => {
            target = next;
        },
        clear() {},
        render(source) {
            if (passes === 0) {
                // No fair mesh has arrived yet. Each roof must already shelter its own paving.
                for (const { x, z, width, depth, height, turn } of stalls) {
                    const proxy = source.children.find(
                        (part) => part.position.x === x && part.position.z === z,
                    );
                    assert.ok(proxy instanceof Mesh);
                    assert.equal(proxy.position.y, height);
                    assert.equal(proxy.rotation.y, turn);
                    assert.deepEqual(proxy.scale.toArray(), [width, 1, depth]);
                }
            }
            passes++;
        },
    });
    const setSnow = addSnow(scene, renderer);
    const key = () => bench.material.customProgramCacheKey();
    const dry = key();
    const version = bench.material.version;
    const shader = /** @type {any} */ ({
        uniforms: {},
        fragmentShader: '#include <common>\n#include <normal_fragment_maps>',
    });
    bench.material.onBeforeCompile(shader, renderer);
    const { snowEnabled, snowCover } = shader.uniforms;
    assert.match(shader.fragmentShader, /if \(snowEnabled\)/);
    assert.equal(snowEnabled.value, false);
    const baked = snowCover.value;
    assert.ok(baked);
    assert.equal(setSnow(false), false);
    assert.equal(passes, 3);
    assert.equal(setSnow(true), true);
    assert.equal(snowEnabled.value, true);
    assert.equal(snowCover.value, baked);
    assert.equal(key(), dry);
    assert.equal(bench.material.version, version);
    assert.equal(target, screen);
    assert.equal(passes, 3);
    assert.match(key(), /^snow-top /);
    assert.match(roof.material.customProgramCacheKey(), /^snow-top /);
    assert.match(path.material.customProgramCacheKey(), /^snow-ground /);
    for (const sign of signs.children) {
        assert.ok(sign instanceof Mesh);
        assert.doesNotMatch(sign.material.customProgramCacheKey(), /^snow-/);
    }
    for (const mesh of [living, glass])
        assert.doesNotMatch(mesh.material.customProgramCacheKey(), /^snow-/);
    assert.equal(setSnow(true), false);
    assert.equal(setSnow(false), true);
    assert.equal(snowEnabled.value, false);
    assert.equal(key(), dry);
    setSnow(true);
    assert.equal(passes, 3);
    assert.equal(scene.children.length, 6);
});

test('flakes only drive frames while the visitor is walking or flying', () => {
    const scene = new Scene();
    const clock = createAnimationClock();
    const snow = addSnowfall(scene, clock);
    snow.setLight('night');
    snow.update(true, true);
    assert.equal(scene.children.length, 0);
    assert.equal(clock.active, false);
    snow.setEnabled(true);
    snow.update(true, true);
    const flakes = scene.children[0];
    assert.equal(flakes.visible, true);
    assert.equal(clock.active, true);
    snow.update(true, false);
    assert.equal(flakes.visible, true);
    assert.equal(clock.active, false);
    snow.update(false, true);
    assert.equal(flakes.visible, false);
    assert.equal(clock.active, false);
    snow.update(true, true);
    snow.update(true, true);
    assert.equal(flakes.visible, true);
    snow.setEnabled(false);
    assert.equal(clock.active, false);
    assert.equal(flakes.visible, false);
    snow.setEnabled(true);
    assert.equal(scene.children.length, 1);
});
