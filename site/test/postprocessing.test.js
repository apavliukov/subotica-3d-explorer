import assert from 'node:assert/strict';
import test from 'node:test';
import { PerspectiveCamera, Scene } from 'three';
import { createWalkComposer } from '../src/postprocessing.js';

test('street effects keep the scene pass multisampled on consecutive frames', async () => {
  const renderer = {
    capabilities: { maxSamples: 4 },
    getPixelRatio: () => 1,
    getSize: size => size.set(640, 360),
  };
  for (const options of [{ lens: true, gtao: false }, { lens: false, gtao: true }, { lens: true, gtao: true }]) {
    const composer = await createWalkComposer(renderer, new Scene(), new PerspectiveCamera(), options);
    composer.setSize(1280, 720);
    assert.equal(composer.readBuffer.samples, 4);
    assert.equal(composer.passes.filter(pass => pass.needsSwap).length % 2, 0);
    for (const pass of composer.passes) pass.dispose();
    composer.dispose();
  }
});
