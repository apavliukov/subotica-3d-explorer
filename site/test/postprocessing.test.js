import assert from 'node:assert/strict';
import test from 'node:test';
import { PerspectiveCamera, Scene } from 'three';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { createWalkComposer } from '../src/postprocessing.js';

// SMAAPass decodes its lookup textures through Image, which Node lacks.
globalThis.Image ??= class {};

test('street effects skip the multisampled target and smooth edges with SMAA before the output transform', async () => {
  const renderer = {
    capabilities: { maxSamples: 4 },
    getPixelRatio: () => 1,
    getSize: size => size.set(640, 360),
  };
  for (const options of [{ lens: true, gtao: false }, { lens: false, gtao: true }, { lens: true, gtao: true }]) {
    const composer = await createWalkComposer(renderer, new Scene(), new PerspectiveCamera(), options);
    composer.setSize(1280, 720);
    assert.equal(composer.readBuffer.samples, 0);
    const [smaa, output] = composer.passes.slice(-2);
    assert.ok(smaa instanceof SMAAPass);
    assert.ok(output instanceof OutputPass);
    for (const pass of composer.passes) pass.dispose();
    composer.dispose();
  }
});
