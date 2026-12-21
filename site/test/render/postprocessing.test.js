import assert from 'node:assert/strict';
import test from 'node:test';
import { PerspectiveCamera, Scene, Vector2 } from 'three';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import {
    BLOOM_INPUT_LIMIT,
    clampBloomInput,
    createWalkComposer,
} from '../../src/render/postprocessing.js';

// SMAAPass decodes its lookup textures through Image, which Node lacks.
globalThis.Image ??= /** @type {typeof Image} */ (/** @type {unknown} */ (class {}));

test('street effects skip the multisampled target and smooth edges with SMAA before the output transform', async () => {
    const renderer = {
        capabilities: { maxSamples: 4 },
        getPixelRatio: () => 1,
        getSize: (size) => size.set(640, 360),
    };
    for (const options of [
        { lens: true, gtao: false },
        { lens: false, gtao: true },
        { lens: true, gtao: true },
    ]) {
        const composer = await createWalkComposer(
            renderer,
            new Scene(),
            new PerspectiveCamera(),
            options,
        );
        composer.setSize(1280, 720);
        assert.equal(composer.readBuffer.samples, 0);
        const [smaa, output] = composer.passes.slice(-2);
        assert.ok(smaa instanceof SMAAPass);
        assert.ok(output instanceof OutputPass);
        for (const pass of composer.passes) pass.dispose();
        composer.dispose();
    }
});

test('bloom reads finite colour no brighter than the limit', async () => {
    const { UnrealBloomPass } = await import('three/addons/postprocessing/UnrealBloomPass.js');
    const bloom = new UnrealBloomPass(new Vector2(256, 256), 0.035, 0.45, 1.05);
    clampBloomInput(bloom);
    const shader = bloom.materialHighPassFilter.fragmentShader;
    assert.match(shader, /isnan\(texel\.rgb\)/);
    assert.match(shader, new RegExp(`clamp\\(texel\\.rgb, 0\\.0, ${BLOOM_INPUT_LIMIT}\\.0\\)`));
    // The clamp follows the texture read it sanitizes.
    assert.ok(shader.indexOf('clamp(texel.rgb') > shader.indexOf('texture2D( tDiffuse, vUv )'));
    bloom.dispose();
});
