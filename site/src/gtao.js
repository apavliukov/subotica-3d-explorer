import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';

export function createWalkComposer(renderer, scene, camera) {
  const composer = new EffectComposer(renderer);
  // Preserve antialiasing on the scene pass. GTAO and OutputPass swap twice.
  composer.readBuffer.samples = Math.min(4, renderer.capabilities.maxSamples);
  const ao = new GTAOPass(scene, camera);
  ao.updateGtaoMaterial({ radius: 0.65, thickness: 0.16, samples: 12 });
  ao.blendIntensity = 0.42;
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(ao);
  composer.addPass(new OutputPass());
  return composer;
}
