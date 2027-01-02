import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, MeshLambertMaterial, MeshStandardMaterial, Raycaster, Scene, Vector3 } from 'three';
import { buildFairBody } from '../../src/environment/winter-fair-bodies.js';
import { stalls } from '../../src/environment/winter-fair-layout.js';
import { createPlaceSigns } from '../../src/environment/place-sign.js';
import { detailGeometry, detailMaterial } from '../../src/kit/detail-mesh.js';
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
                const proxy = source.children.at(-1);
                assert.ok(proxy instanceof Mesh);
                for (const stall of stalls) {
                    const { x, z, width, depth, turn } = stall;
                    const body = new Mesh(
                        detailGeometry(buildFairBody(stall).parts),
                        detailMaterial,
                    );
                    body.position.set(x, 0, z);
                    body.rotation.y = turn;
                    body.updateMatrixWorld();
                    // Sample slopes, eaves, both open hatches and the paving past them.
                    const w = width / 2,
                        d = depth / 2;
                    for (const [u, v] of [
                        [0, 0],
                        [-w * 0.8, 0],
                        [0, -d + 0.1],
                        [w + 0.06, 0],
                        [w + 0.3, d - 0.48],
                        [w + 0.5, d - 0.48],
                        [0, d + 0.25],
                        [0, d + 0.41],
                        [0, d + 0.8],
                        [0, d + 1.05],
                    ]) {
                        const ray = new Raycaster(
                            body.localToWorld(new Vector3(u, 5, v)),
                            new Vector3(0, -1, 0),
                        );
                        const height = (mesh) => ray.intersectObject(mesh)[0]?.point.y ?? 0;
                        const actual = height(body);
                        assert.ok(
                            Math.abs(height(proxy) - (actual > 1.8 ? actual : 0)) < 0.04,
                            `stall ${stall.number} at ${u}, ${v}`,
                        );
                    }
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
