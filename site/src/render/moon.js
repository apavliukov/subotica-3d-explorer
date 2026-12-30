import { Mesh, PlaneGeometry, ShaderMaterial, Vector3 } from 'three';

export const phases = [
    'new',
    'waxing-crescent',
    'first-quarter',
    'waxing-gibbous',
    'full',
    'waning-gibbous',
    'last-quarter',
    'waning-crescent',
];

// Project a distant world anchor, then move only its depth to the far plane.
// This keeps a small walking parallax without clipping the sky during flight.
const vertexShader = /* glsl */ `
    varying vec2 disc;
    void main() {
        disc = (uv - 0.5) * 16.0;
        vec3 ray = normalize(modelViewMatrix[3].xyz);
        // Keep the disc round at the edges of a wide field of view.
        ray.xy += position.xy;
        gl_Position = (projectionMatrix * vec4(ray, 1.0)).xyww;
        if (isOrthographic) gl_Position = vec4(2.0, 0.0, 0.0, 1.0);
    }
`;

const fragmentShader = /* glsl */ `
    varying vec2 disc;
    uniform vec3 sun;

    // Overlapping soft patches keep the maria faint at walking distance.
    float basin(vec2 center, vec2 axes) {
        vec2 p = (disc - center) / axes;
        return exp(-dot(p, p));
    }

    float surface() {
        float sea = basin(vec2(-0.43, 0.40), vec2(0.28, 0.32))
                  + basin(vec2(-0.71, 0.02), vec2(0.22, 0.46))
                  + basin(vec2(-0.48, -0.30), vec2(0.33, 0.20))
                  + basin(vec2(-0.17, -0.38), vec2(0.14, 0.17))
                  + basin(vec2(0.08, 0.53), vec2(0.22, 0.19))
                  + basin(vec2(0.37, 0.32), vec2(0.23, 0.22))
                  + basin(vec2(0.70, 0.23), vec2(0.14, 0.17))
                  + basin(vec2(0.65, 0.55), vec2(0.11, 0.10));
        float tycho = basin(vec2(0.05, -0.68), vec2(0.15));
        return 0.97 - 0.46 * sea + 0.12 * tycho;
    }

    void main() {
        float r = length(disc);
        float pixel = fwidth(r);
        float mask = 1.0 - smoothstep(1.0 - 0.85 * pixel, 1.0 + 0.85 * pixel, r);
        vec3 normal = vec3(disc, sqrt(max(0.0, 1.0 - r*r)));
        float light = dot(normal, sun);
        float lit = sun.z == -1.0 ? 0.0 : smoothstep(-0.6 * pixel, 0.6 * pixel, light);
        float distanceToRim = max(r - 1.0, 0.0);
        float halo = step(0.999, sun.z) * (0.26 * exp(-2.3 * distanceToRim)
                   + 0.13 * exp(-0.56 * distanceToRim)) * (1.0 - smoothstep(6.0, 8.0, r));
        vec3 silver = vec3(1.0, 0.985, 0.955) * (0.76 + 0.39 * max(light, 0.0));
        if (mask > 0.0 && lit > 0.0) silver *= surface();
        // Leave the unlit side transparent. Only a full moon has a circular halo.
        float face = mask * lit;
        vec3 haze = vec3(0.19, 0.24, 0.34);
        gl_FragColor = vec4(mix(haze, silver, face), mix(halo, 1.0, face));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
    }
`;

/**
 * @param {import('three').Scene} scene
 * @param {string} phase
 */
export function addMoon(scene, phase = '') {
    const sun = new Vector3();
    const material = new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: { sun: { value: sun } },
        transparent: true,
        depthWrite: false,
    });
    const radius = Math.tan((0.85 * Math.PI) / 180);
    const moon = new Mesh(new PlaneGeometry(16 * radius, 16 * radius), material);
    moon.name = 'Moon';
    moon.position.set(-510, 752, 1544);
    moon.frustumCulled = false;
    moon.renderOrder = -1;
    scene.add(moon);

    const fixed = phases.indexOf(phase);
    /** @param {boolean} night */
    const show = (night, opening = '') => {
        moon.visible = night;
        if (!night) {
            sun.set(0, 0, -1);
            return;
        }
        const selected = fixed < 0 ? phases.indexOf(opening) : fixed;
        const index = selected < 0 ? Math.floor(Math.random() * phases.length) : selected;
        const angle = (index * 2 * Math.PI) / phases.length;
        // Northern hemisphere. The waxing limb is on the right.
        sun.set(Math.sin(angle), 0, -Math.cos(angle));
    };
    return {
        show,
        place: moon.position,
        sun,
        get radius() {
            return moon.visible ? radius : 0;
        },
    };
}
