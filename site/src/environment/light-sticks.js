import {
    BufferGeometry,
    Float32BufferAttribute,
    Mesh,
    RawShaderMaterial,
    Vector3,
    Vector4,
} from 'three';
import { bareBranch, frontTrees, maturePose } from './street-furniture.js';
import { standInWinter } from './seasonal-parts.js';

const PASS_SECONDS = 1;
const PAUSE_SECONDS = 0.38;
const TAIL_FRACTION = 0.32;
const LENGTH = 0.58;

// N13 looks along the row from Bíró. Use the middle crowns, alternating
// between the outer twigs and the shorter spurs. Gravity ignores trunk lean.
function drops() {
    const positions = [],
        coords = [],
        phases = [];
    for (const [tree, placement] of frontTrees.slice(1, 4).entries()) {
        const pose = maturePose(placement);
        for (let i = 0; i < 8; i++) {
            const { twig, spur } = bareBranch(1 + ((i + tree * 2) % 5));
            const top = new Vector3().fromArray(i < 5 ? twig : spur).applyMatrix4(pose);
            const phase = ((tree * 8 + i) * 0.618034) % 1;
            for (const [side, down] of [
                [-1, 0],
                [-1, 1],
                [1, 0],
                [1, 0],
                [-1, 1],
                [1, 1],
            ]) {
                positions.push(top.x, top.y - down * LENGTH, top.z);
                coords.push(side, down);
                phases.push(phase);
            }
        }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new Float32BufferAttribute(coords, 2));
    geometry.setAttribute('phase', new Float32BufferAttribute(phases, 1));
    return geometry;
}

export function addLightSticks(
    scene,
    season,
    clock,
    motion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'),
) {
    const uniforms = {
        elapsed: clock.elapsed,
        power: { value: 0 },
        quiet: { value: false },
        height: { value: 1 },
        direct: { value: false },
        toneMappingExposure: { value: 1 },
    };
    // One program for the screen and the linear bloom buffer. A regular
    // ShaderMaterial links another variant on the first switch to night.
    const material = new RawShaderMaterial({
        uniforms,
        transparent: true,
        depthWrite: false,
        vertexShader: `
            precision highp float;
            uniform mat4 modelViewMatrix, projectionMatrix;
            attribute vec3 position;
            attribute vec2 uv;
            attribute float phase;
            uniform float height, elapsed, power;
            varying vec2 coord;
            varying float head, fade;
            void main() {
                vec4 p = modelViewMatrix * vec4(position, 1.);
                float pixel = -2. * p.z / (height * projectionMatrix[1][1]);
                p.x += uv.x * max(0.023, pixel * (1.1 + power));
                gl_Position = projectionMatrix * p;
                coord = uv;
                fade = 1. - smoothstep(32., 70., length(p.xyz));
                head = fract(elapsed / ${PASS_SECONDS + PAUSE_SECONDS + TAIL_FRACTION * PASS_SECONDS} + phase)
                    * ${1 + PAUSE_SECONDS / PASS_SECONDS + TAIL_FRACTION};
            }`,
        fragmentShader: `
            precision highp float;
            #include <tonemapping_pars_fragment>
            #include <colorspace_pars_fragment>
            uniform bool direct;
            uniform float power;
            uniform bool quiet;
            varying vec2 coord;
            varying float head, fade;
            void main() {
                float behind = head - coord.y;
                float pulse = smoothstep(-0.10, 0., behind)
                    * (1. - smoothstep(0., ${TAIL_FRACTION}, behind));
                float light = power * (quiet ? 0.16 : pulse);
                float edge = abs(coord.x);
                float tube = 1. - smoothstep(0.28, 0.85, edge);
                vec3 body = mix(vec3(0.68,0.74,0.8), vec3(0.035,0.052,0.085), power);
                vec3 glow = vec3(2.4, 3.6, 6.) * light;
                gl_FragColor = vec4(body + glow, fade * tube);
                if (direct) {
                    gl_FragColor.rgb = CustomToneMapping(gl_FragColor.rgb);
                    gl_FragColor = sRGBTransferOETF(gl_FragColor);
                }
            }`,
    });
    const mesh = new Mesh(drops(), material);
    mesh.name = 'City Hall falling lights';
    const viewport = new Vector4();
    // The walk already advances the clock for clouds. Never wake an idle view.
    mesh.onBeforeRender = (renderer) => {
        uniforms.direct.value = renderer.getRenderTarget() === null;
        uniforms.toneMappingExposure.value = renderer.toneMappingExposure;
        uniforms.height.value = renderer.getCurrentViewport(viewport).w;
        uniforms.quiet.value = motion?.matches ?? false;
    };
    standInWinter(scene, season, [mesh]);
    return (time) => {
        uniforms.power.value = time === 'night' ? 1 : time === 'dusk' ? 0.85 : 0;
    };
}
