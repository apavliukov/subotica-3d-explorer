// Moving water for the fountains (P6.4).
//
// - Basin surfaces: a glossy standard material whose normal is bent by a few
//   travelling waves, so it ripples and reflects the scene sky. The sky is
//   read from `scene.environment` every frame, so it follows the time preset.
// - Jets: streams carry a `flow` coordinate from nozzle (0) to landing (1);
//   bright bands run along it, so water visibly travels.
// - Splashes: small rings that widen and fade where jets land.
//
// Every material reads `waterTime`, which main.js advances from the shared
// animation clock. The walk animates water only while a fountain is close
// and in view (`waterInView`), so it still idles elsewhere.
import {
    Color,
    Float32BufferAttribute,
    InstancedMesh,
    Matrix4,
    MeshBasicMaterial,
    MeshLambertMaterial,
    MeshStandardMaterial,
    RingGeometry,
    Sphere,
    Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const waterTime = { value: 0 };

// Bounding spheres of the water that runs now. Fountains rest in winter.
/** @type {Sphere[]} */
export const waterBounds = [];
// Beyond this, ripples and bands are too small to read and the walk idles.
export const WATER_VIEW_DISTANCE = 70;

/** @returns {() => void} Lets the walk idle there again. */
export function registerWater(center, radius) {
    const sphere = new Sphere(new Vector3(...center), radius);
    waterBounds.push(sphere);
    return () => {
        waterBounds.splice(waterBounds.indexOf(sphere), 1);
    };
}

// True while any registered water is near `camera` and inside its view.
export function waterInView(camera, frustum, bounds = waterBounds) {
    for (const sphere of bounds) {
        const distance = sphere.center.distanceTo(camera.position) - sphere.radius;
        if (distance < WATER_VIEW_DISTANCE && frustum.intersectsSphere(sphere)) return true;
    }
    return false;
}

export function createWaterSurfaceMaterial() {
    const material = new MeshStandardMaterial({
        color: '#2f5d66',
        roughness: 0.06,
        metalness: 0.1,
    });
    material.envMapIntensity = 1.6;
    material.userData.snowless = true;
    material.onBeforeCompile = (shader) => {
        shader.uniforms.uWaterTime = waterTime;
        shader.uniforms.uRipple = { value: 1 };
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\nvarying vec2 vWaterPos;')
            .replace(
                '#include <begin_vertex>',
                '#include <begin_vertex>\nvWaterPos = (modelMatrix * vec4(transformed, 1.0)).xz;',
            );
        shader.fragmentShader = shader.fragmentShader
            .replace(
                '#include <common>',
                `#include <common>
varying vec2 vWaterPos;
uniform float uWaterTime;
uniform float uRipple;
// Slope of a sum of travelling waves at p, in world x and z.
vec2 waterSlope(vec2 p, float t) {
  vec2 slope = vec2(0.0);
  const vec3 waves[5] = vec3[5](
    vec3(0.83, 0.56, 7.1), vec3(-0.62, 0.78, 11.3), vec3(0.17, -0.98, 16.9),
    vec3(-0.94, -0.33, 23.7), vec3(0.45, 0.89, 31.0));
  for (int i = 0; i < 5; i++) {
    vec2 direction = waves[i].xy;
    float k = waves[i].z;
    float speed = sqrt(9.8 / k) * 1.6;
    float amplitude = 0.05 / k;
    slope += direction * k * amplitude * cos(dot(direction, p) * k - t * speed * k);
  }
  return slope;
}`,
            )
            .replace(
                '#include <normal_fragment_maps>',
                `#include <normal_fragment_maps>
{
  vec2 slope = waterSlope(vWaterPos, uWaterTime) * 2.2 * uRipple;
  vec3 worldNormal = normalize(vec3(-slope.x, 1.0, -slope.y));
  normal = normalize((viewMatrix * vec4(worldNormal, 0.0)).xyz);
}`,
            );
    };
    material.customProgramCacheKey = () => 'water-surface';
    return material;
}

// Stream geometry from [geometry, colour] pairs. Tubes flow along their
// path (uv.x); upright cylinders flow from base to top, caps included.
export function jetGeometry(parts) {
    const geometries = parts.map(([primitive, shade], index) => {
        const geometry = primitive.index ? primitive.toNonIndexed() : primitive;
        const uv = geometry.getAttribute('uv');
        const tube = primitive.type === 'TubeGeometry';
        const position = geometry.getAttribute('position');
        geometry.computeBoundingBox();
        const { min, max } = geometry.boundingBox;
        const count = geometry.getAttribute('position').count;
        const colors = new Float32Array(count * 3);
        const flow = new Float32Array(count * 2);
        const color = new Color(shade);
        // Each stream starts its bands at its own phase.
        const phase = (index * 0.618034) % 1;
        for (let i = 0; i < count; i++) {
            color.toArray(colors, i * 3);
            flow[i * 2] = tube
                ? uv.getX(i)
                : (position.getY(i) - min.y) / Math.max(max.y - min.y, 1e-6);
            flow[i * 2 + 1] = phase;
        }
        geometry.deleteAttribute('uv');
        geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
        geometry.setAttribute('flow', new Float32BufferAttribute(flow, 2));
        return geometry;
    });
    return mergeGeometries(geometries);
}

export function createJetMaterial() {
    const material = new MeshLambertMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.82,
    });
    material.onBeforeCompile = (shader) => {
        shader.uniforms.uWaterTime = waterTime;
        shader.vertexShader = shader.vertexShader
            .replace(
                '#include <common>',
                '#include <common>\nattribute vec2 flow;\nvarying vec2 vFlow;',
            )
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFlow = flow;');
        shader.fragmentShader = shader.fragmentShader
            .replace(
                '#include <common>',
                '#include <common>\nvarying vec2 vFlow;\nuniform float uWaterTime;',
            )
            .replace(
                '#include <color_fragment>',
                `#include <color_fragment>
{
  float along = vFlow.x * 5.0 - uWaterTime * 2.4 + vFlow.y * 6.2831;
  float band = smoothstep(0.55, 0.95, 0.5 + 0.5 * sin(along * 6.2831))
    * (0.6 + 0.4 * sin(along * 2.3 + 1.7));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), band * 0.55);
  diffuseColor.a *= 0.75 + band * 0.25;
}`,
            );
    };
    material.customProgramCacheKey = () => 'water-jet';
    return material;
}

export const SPLASH_SEGMENTS = 14;

// Rings that widen from `radius` to three times its size and fade, each on
// its own phase. `points` are [x, y, z] landing spots.
export function createSplashes(points, { radius = 0.12, rate = 1.3 } = {}) {
    const ring = new RingGeometry(0.75, 1, SPLASH_SEGMENTS, 1).rotateX(-Math.PI / 2);
    const material = new MeshBasicMaterial({
        color: '#e9f3f4',
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
    });
    material.onBeforeCompile = (shader) => {
        shader.uniforms.uWaterTime = waterTime;
        shader.uniforms.uSplashRate = { value: rate };
        shader.vertexShader = shader.vertexShader
            .replace(
                '#include <common>',
                `#include <common>
uniform float uWaterTime;
uniform float uSplashRate;
varying float vSplashAge;`,
            )
            .replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
{
  vec3 origin = instanceMatrix[3].xyz;
  float phase = fract(sin(dot(origin.xz, vec2(12.9898, 78.233))) * 43758.5453);
  vSplashAge = fract(uWaterTime * uSplashRate + phase);
  transformed.xz *= 1.0 + vSplashAge * 2.0;
}`,
            );
        shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', '#include <common>\nvarying float vSplashAge;')
            .replace(
                '#include <color_fragment>',
                '#include <color_fragment>\ndiffuseColor.a *= 1.0 - vSplashAge;',
            );
    };
    material.customProgramCacheKey = () => 'water-splash';
    const mesh = new InstancedMesh(ring, material, points.length);
    const matrix = new Matrix4();
    points.forEach(([x, y, z], i) => {
        mesh.setMatrixAt(i, matrix.makeScale(radius, 1, radius).setPosition(x, y, z));
    });
    mesh.renderOrder = 1;
    return mesh;
}

// Points the basin material at the current sky. Call once per frame; it only
// recompiles when the sky changes, such as on a new time preset.
export function followSky(material, scene) {
    if (material.envMap === scene.environment) return;
    material.envMap = scene.environment;
    material.needsUpdate = true;
}
