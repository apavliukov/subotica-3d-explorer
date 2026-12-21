import { Vector2 } from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { CopyShader } from 'three/addons/shaders/CopyShader.js';

// The brightest value that feeds bloom. Sun glints on glossy surfaces at
// golden hour reach 27,000 in single pixels, and some frames hold NaN
// pixels; the coarse blur levels spread either over half the screen for a
// frame. The sun disk in the sky stays below 25.
export const BLOOM_INPUT_LIMIT = 32;

const HIGH_PASS_READ = 'vec4 texel = texture2D( tDiffuse, vUv );';

// Feeds bloom finite colour no brighter than the limit. The scene itself
// keeps its values, so a glint still shows as one white pixel.
export function clampBloomInput(bloom) {
    const material = bloom.materialHighPassFilter;
    if (!material.fragmentShader.includes(HIGH_PASS_READ)) {
        throw new Error('UnrealBloomPass high-pass shader changed; update clampBloomInput.');
    }
    material.fragmentShader = material.fragmentShader.replace(
        HIGH_PASS_READ,
        `${HIGH_PASS_READ}
    texel.rgb = any(isnan(texel.rgb)) ? vec3(0.0) : clamp(texel.rgb, 0.0, ${BLOOM_INPUT_LIMIT.toFixed(1)});`,
    );
    material.needsUpdate = true;
}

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
        const bloom = new UnrealBloomPass(new Vector2(256, 256), 0.035, 0.45, 1.05);
        clampBloomInput(bloom);
        composer.addPass(bloom);
        composer.addPass(
            new ShaderPass({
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
            }),
        );
    }
    // SMAA works on linear colour, so it runs before the output transform.
    const { SMAAPass } = await import('three/addons/postprocessing/SMAAPass.js');
    composer.addPass(new SMAAPass());
    composer.addPass(new OutputPass());
    return composer;
}
