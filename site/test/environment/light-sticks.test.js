import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, Scene, ShaderMaterial, Vector3 } from 'three';
import { createAnimationClock } from '../../src/render/animation-clock.js';
import { drawEverything } from '../../src/render/warm-up.js';
import { addLightSticks } from '../../src/environment/light-sticks.js';
import { createSeason } from '../../src/environment/season.js';
import { bareBranch, frontTrees, maturePose } from '../../src/environment/street-furniture.js';

function setup(initial = 'winter') {
    const scene = new Scene();
    const clock = createAnimationClock();
    const season = createSeason(initial);
    const motion = { matches: false };
    const light = addLightSticks(scene, season, clock, /** @type {MediaQueryList} */ (motion));
    const [mesh] = scene.children;
    assert.ok(mesh instanceof Mesh && mesh.material instanceof ShaderMaterial);
    return { scene, clock, season, mesh, motion, light, uniforms: mesh.material.uniforms };
}

test('winter reuses the warmed program and releases the batch each autumn', () => {
    const { scene, season, mesh } = setup('autumn');
    assert.equal(mesh.visible, false);
    const material = mesh.material;
    drawEverything(scene, () => {
        assert.equal(mesh.visible, true);
        assert.equal(mesh.geometry.drawRange.count, 0);
    });
    let disposed = 0;
    mesh.geometry.addEventListener('dispose', () => disposed++);
    for (let i = 1; i <= 2; i++) {
        season.set('winter');
        assert.deepEqual(scene.children, [mesh]);
        assert.equal(mesh.visible, true);
        assert.equal(mesh.material, material);
        assert.equal(mesh.geometry.drawRange.count, Infinity);
        season.set('autumn');
        assert.equal(mesh.visible, false);
        assert.equal(disposed, i);
    }
});

test('each vertical tube starts on a branch and has its own phase', () => {
    const { mesh } = setup();
    assert.ok(mesh.visible);
    const { position, phase } = mesh.geometry.attributes;
    assert.equal(position.count, 24 * 6);
    assert.equal(new Set(phase.array).size, 24);
    const anchors = frontTrees.slice(1, 4).flatMap((tree) =>
        Array.from({ length: 7 }, (_, i) => {
            const { twig, spur } = bareBranch(i);
            return [twig, spur].map((p) =>
                new Vector3().fromArray(p).applyMatrix4(maturePose(tree)),
            );
        }).flat(),
    );
    for (let i = 0; i < position.count; i += 6) {
        const top = new Vector3().fromBufferAttribute(position, i);
        const bottom = new Vector3().fromBufferAttribute(position, i + 1);
        assert.ok(anchors.some((point) => point.distanceTo(top) < 0.00001));
        assert.equal(top.x, bottom.x);
        assert.equal(top.z, bottom.z);
        assert.ok(Math.abs(top.y - bottom.y - 0.58) < 0.00001);
    }
});

test('only dusk and night glow, following live motion preferences without requesting frames', () => {
    const { mesh, clock, light, uniforms, motion } = setup();
    const draw = () =>
        Reflect.apply(mesh.onBeforeRender, mesh, [
            {
                getCurrentViewport: () => ({ w: 720 }),
                getRenderTarget: () => null,
                toneMappingExposure: 1,
            },
        ]);
    assert.equal(uniforms.elapsed, clock.elapsed);
    for (const [time, power] of [
        ['noon', 0],
        ['dusk', 0.85],
        ['night', 1],
        ['golden', 0],
    ]) {
        light(time);
        assert.equal(uniforms.power.value, power);
        for (const reduced of [false, true, false]) {
            motion.matches = reduced;
            draw();
            assert.equal(uniforms.quiet.value, reduced);
            assert.equal(clock.active, false);
        }
    }
});
