// Falling snow: flakes fill a box that travels with the camera. Each flake
// keeps its place in the world and wraps around when the box passes it, so
// walking moves through the snow instead of dragging it along.
import {
    BufferGeometry,
    Color,
    Float32BufferAttribute,
    Points,
    ShaderMaterial,
    Vector2,
} from 'three';

const COUNT = 2600;
const BOX = [28, 14, 28];

/** @type {Record<string, number>} */
const LIGHT = { noon: 0xf4f7fb, golden: 0xffe2c4, dusk: 0xb7aac4, night: 0x6d748f };

/**
 * @param {import('three').Scene} scene
 * @param {{ value: number }} time Seconds from the shared animation clock.
 */
function createFlakes(scene, time) {
    const positions = new Float32Array(COUNT * 3).map(() => Math.random());
    const flake = new Float32Array(COUNT).map(() => Math.random());
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('flake', new Float32BufferAttribute(flake, 1));

    const material = new ShaderMaterial({
        uniforms: {
            time,
            light: { value: new Color(LIGHT.noon) },
            view: { value: new Vector2() },
        },
        transparent: true,
        depthWrite: false,
        vertexShader: `uniform float time;
uniform vec2 view;
attribute float flake;
varying float vAlpha;
void main() {
  vec3 box = vec3(${BOX.map((side) => side.toFixed(1)).join(', ')});
  vec3 place = position * box;
  float turn = flake * 6.283;
  place.y -= time * (0.75 + 0.6 * flake);
  place.x += time * 0.35 + 0.35 * sin(time * 0.9 + turn);
  place.z += 0.35 * cos(time * 0.7 + turn * 3.0);
  place = mod(place - cameraPosition, box) - 0.5 * box;
  float away = length(place.xz) / (0.5 * box.x);
  gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + place, 1.0);
  float size = (0.018 + 0.022 * flake) * projectionMatrix[1][1] * view.y * 0.5 / gl_Position.w;
  // A flake thinner than a pixel fades instead of flickering.
  gl_PointSize = clamp(size, 1.5, 14.0 * view.y / 720.0);
  vAlpha = min(1.0, size / 1.5) * (1.0 - smoothstep(0.75, 1.0, away))
    * smoothstep(0.4, 1.2, gl_Position.w);
}`,
        fragmentShader: `uniform vec3 light;
varying float vAlpha;
void main() {
  float edge = 1.0 - smoothstep(0.25, 0.5, length(gl_PointCoord - 0.5));
  gl_FragColor = vec4(light, 0.85 * vAlpha * edge);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
    });
    const flakes = new Points(geometry, material);
    flakes.name = 'Falling snow';
    flakes.frustumCulled = false;
    flakes.onBeforeRender = (renderer) => {
        const target = renderer.getRenderTarget();
        if (target) material.uniforms.view.value.set(target.width, target.height);
        else renderer.getDrawingBufferSize(material.uniforms.view.value);
    };
    scene.add(flakes);
    return flakes;
}

/** @param {import('three').Scene} scene
 * @param {ReturnType<typeof import('./animation-clock.js').createAnimationClock>} clock
 */
export function addSnowfall(scene, clock) {
    let enabled = false;
    let light = 'noon';
    /** @type {ReturnType<typeof createFlakes> | undefined} */
    let flakes;
    /** @type {(() => void) | undefined} */
    let stop;
    function setLight(name) {
        light = name;
        flakes?.material.uniforms.light.value.set(LIGHT[name] ?? LIGHT.noon);
    }
    return {
        setLight,
        // A pause or photo freezes the flakes. The overhead map hides them.
        update(visible, moving) {
            if (!enabled || !flakes) return;
            flakes.visible = visible;
            if (visible && moving) {
                stop ??= clock.add({});
            } else {
                stop?.();
                stop = undefined;
            }
        },
        setEnabled(value) {
            enabled = value;
            if (enabled && !flakes) {
                flakes = createFlakes(scene, clock.elapsed);
                setLight(light);
            }
            if (flakes) flakes.visible = enabled;
            if (!enabled) {
                stop?.();
                stop = undefined;
            }
        },
    };
}
