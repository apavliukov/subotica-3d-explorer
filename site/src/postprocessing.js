import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { CopyShader } from 'three/addons/shaders/CopyShader.js';

// The chain draws into half-float targets without multisampling: a
// multisampled half-float target cost Intel UHD 620 7–9 ms a frame
// (docs/PERFORMANCE.md). SMAA smooths the edges instead.
export async function createWalkComposer(renderer, scene, camera, { gtao, lens }) {
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  if (gtao) {
    const { GTAOPass } = await import('three/addons/postprocessing/GTAOPass.js');
    const ao = new GTAOPass(scene, camera);
    ao.updateGtaoMaterial({ radius: 0.65, thickness: 0.16, samples: 12 });
    ao.blendIntensity = 0.42;
    composer.addPass(ao);
  }
  if (lens) {
    const { UnrealBloomPass } = await import('three/addons/postprocessing/UnrealBloomPass.js');
    // The fine blur levels bloom around highlights. Coarser levels approximate
    // light scattered across the lens before the exposure and ACES transform.
    composer.addPass(new UnrealBloomPass(undefined, 0.035, 0.45, 1.05));
    composer.addPass(new ShaderPass({
      uniforms: { tDiffuse: { value: null } },
      vertexShader: CopyShader.vertexShader,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        varying vec2 vUv;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float falloff = smoothstep(0.25, 2.0, dot(p, p));
          vec4 color = texture2D(tDiffuse, vUv);
          gl_FragColor = vec4(color.rgb * (1.0 - 0.12 * falloff), color.a);
        }
      `,
    }));
  }
  // SMAA works on linear colour, so it runs before the output transform.
  const { SMAAPass } = await import('three/addons/postprocessing/SMAAPass.js');
  composer.addPass(new SMAAPass());
  composer.addPass(new OutputPass());
  return composer;
}
