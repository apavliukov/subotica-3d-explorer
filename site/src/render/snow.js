// Lying snow: surfaces that face the sky turn white in the shader, without new
// geometry. Roofs, ledges, benches, branches and cars follow their normals; the
// ground follows a map of how much snow each kind of surface keeps.
import {
    BufferGeometry,
    DataTexture,
    DoubleSide,
    Float32BufferAttribute,
    InstancedMesh,
    LinearFilter,
    LinearMipmapLinearFilter,
    Mesh,
    MeshLambertMaterial,
    MeshStandardMaterial,
    NoColorSpace,
    OrthographicCamera,
    PlaneGeometry,
    RepeatWrapping,
    Scene,
    ShaderMaterial,
    WebGLRenderTarget,
} from 'three';
import { gables, stalls } from '../environment/winter-fair-layout.js';
import { chainShader } from '../kit/chain-shader.js';

// One temporary batch for the winter cover, even on an autumn start.
function fairRoofGeometry() {
    const vertices = [];
    for (const { body, width, depth, height, turn, x, z } of stalls) {
        const w = width / 2,
            d = depth / 2;
        const point = (u, y, v) => [
            x + u * Math.cos(turn) + v * Math.sin(turn),
            y,
            z - u * Math.sin(turn) + v * Math.cos(turn),
        ];
        function strip(left, low, right, high, back, front) {
            const a = point(left, low, back),
                b = point(right, high, front);
            vertices.push(
                ...a,
                ...point(left, low, front),
                ...b,
                ...a,
                ...b,
                ...point(right, high, back),
            );
        }
        if (body === 'trailer') {
            strip(-w - 0.03, height, w + 0.03, height, -d - 0.03, d + 0.03);
            strip(-1.38, 2.31, 1.38, 2.31, d - 0.03, d + 0.95);
        } else if (body === 'tent' || body === 'nativity') {
            for (const s of [-1, 1]) {
                const a = s * (w + 0.08),
                    b = s * (d + 0.08);
                const tip = point(0, height, 0),
                    corner = point(a, 2.1, b);
                vertices.push(
                    ...tip,
                    ...corner,
                    ...point(-a, 2.1, b),
                    ...tip,
                    ...point(a, 2.1, -b),
                    ...corner,
                );
            }
        } else {
            const [edge, peak, side, front, rear] = gables[body];
            for (const s of [-1, 1]) strip(0, peak, s * (w + side), edge, -d - rear, d + front);
            if (body === 'plank') strip(w - 0.03, 1.935, w + 0.41, 1.975, d - 0.88, d - 0.08);
        }
    }
    return new BufferGeometry().setAttribute('position', new Float32BufferAttribute(vertices, 3));
}

// The cover map: half of its side in metres, texels per side, and the height
// that the full 8 bits stand for.
const EXTENT = 160;
const SIZE = 1024;
const HEIGHT = 64;

/**
 * How much snow stays on each kind of ground: 1 is untouched, 0 is cleared.
 * People keep to the paving, so it is trodden; roads are cleared for cars.
 */
const DEPTH = {
    ground: 1,
    grass: 1,
    planter: 1,
    plaza: 0.35,
    path: 0.3,
    seat: 0.3,
    fountain: 0.3,
    cycleway: 0.12,
    road: 0,
};

const PLACE = 'vec3 place = cameraPosition - vViewPosition * mat3(viewMatrix);';
const COVER = `place.xz / ${(2 * EXTENT).toFixed(1)} + 0.5`;

const COMMON = /* glsl */ `#include <common>
uniform bool snowEnabled;
uniform sampler2D snowCover;
uniform sampler2D snowGrain;`;

// Three.js runs this chunk after the color, roughness and normal of the surface
// are known and before any light reads them.
const HOOK = '#include <normal_fragment_maps>';

const SETTLE = /* glsl */ `
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.74, 0.79, 0.86) * (0.94 + 0.12 * grain.a), snow);
    #ifdef STANDARD
      roughnessFactor = mix(roughnessFactor, 0.9, snow);
      metalnessFactor *= 1.0 - snow;
    #endif
    // Soft drifts instead of the texture and joints below.
    vec2 slope = (grain.gb - 0.5) * 0.9;
    vec3 drift = normalize(nonPerturbedNormal + mat3(viewMatrix) * vec3(slope.x, 0.0, slope.y));
    normal = normalize(mix(normal, drift, snow));`;

const top = (kind) => /* glsl */ `${HOOK}
if (snowEnabled) {
  float up = dot(nonPerturbedNormal, viewMatrix[1].xyz);
  // Walls are most of the picture and skip the texture reads.
  ${
      kind === 'rim'
          ? `// Snow curls over the exposed edges of the horizontal seat boards.
  float lip = smoothstep(0.451, 0.468, cameraPosition.y - dot(vViewPosition, viewMatrix[1].xyz))
    * (1.0 - step(0.485, cameraPosition.y - dot(vViewPosition, viewMatrix[1].xyz)));
  up = max(up, lip);`
          : ''
  }
  if (up > 0.19) {
    ${PLACE}
    float level = log2(max(1.0, length(vViewPosition) * 0.12));
    vec4 grain = textureLod(snowGrain, place.xz / 4.7, level);
    float snow = smoothstep(0.22, 0.48, up + 0.28 * (grain.r - 0.5));
    // Nothing falls through a roof onto what stands below it.
    float cover = textureLod(snowCover, ${COVER}, 0.0).r * ${HEIGHT.toFixed(1)};
    snow *= 1.0 - smoothstep(0.5, 1.2, cover - place.y);
    ${
        kind === 'tiled'
            ? `if (vRoughnessMapUv.x > 0.8) {
      float keep = mix(0.95, 0.12, clamp((place.y - 13.4) / 6.0, 0.0, 1.0));
      float patches = textureLod(snowGrain, place.xz / 13.0, max(0.0, level - 1.5)).r;
      snow *= smoothstep(0.42, 0.58, keep + 0.9 * (patches - 0.5));
    }`
            : ''
    }
    ${SETTLE}
  }
}`;

const GROUND = /* glsl */ `${HOOK}
if (snowEnabled) {
  ${PLACE}
  vec4 grain = texture2D(snowGrain, place.xz / 6.3);
  float patches = texture2D(snowGrain, place.zx / 17.0).r;
  vec2 cover = texture2D(snowCover, ${COVER}).rg;
  // Outside the surveyed square the base plane continues to the horizon.
  float beyond = smoothstep(${EXTENT - 2}.0, ${EXTENT}.0, max(abs(place.x), abs(place.z)));
  cover = mix(cover, vec2(0.0, 1.0), beyond);
  float open = 1.0 - smoothstep(0.5, 1.2, cover.r * ${HEIGHT.toFixed(1)} - place.y);
  float depth = cover.g * open;
  // Trodden snow lets the paving show, and wet asphalt is darker than dry.
  float packed = smoothstep(0.08, 0.28, depth + 0.12 * (grain.r - 0.5));
  diffuseColor.rgb *= mix(1.0, 0.72, open);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.44, 0.45, 0.47), packed * (0.23 + 0.44 * patches));
  float snow = smoothstep(0.39, 0.61, depth + 0.38 * (grain.r + 1.25 * patches - 1.125));
  ${SETTLE}
}`;

/** Tileable value noise: height, its slope along x and z, and fine grain. */
function grainTexture() {
    const size = 256;
    let seed = 41;
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
    const height = new Float32Array(size * size);
    for (const [cells, weight] of [
        [4, 0.45],
        [8, 0.28],
        [16, 0.17],
        [32, 0.1],
    ]) {
        const lattice = Array.from({ length: cells * cells }, random);
        const at = (x, y) => lattice[(y % cells) * cells + (x % cells)];
        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                const [u, v] = [(x * cells) / size, (y * cells) / size];
                const [i, j] = [Math.floor(u), Math.floor(v)];
                const s = (u - i) ** 2 * (3 - 2 * (u - i));
                const t = (v - j) ** 2 * (3 - 2 * (v - j));
                height[y * size + x] +=
                    weight *
                    ((at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) +
                        (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t);
            }
        }
    }
    const pixels = new Uint8Array(size * size * 4);
    const near = (x, y) => height[((y + size) % size) * size + ((x + size) % size)];
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const value = [
                // Value noise crowds around the middle; spread it out.
                0.5 + (near(x, y) - 0.5) * 1.6,
                0.5 + (near(x - 1, y) - near(x + 1, y)) * 4,
                0.5 + (near(x, y - 1) - near(x, y + 1)) * 4,
                random(),
            ];
            for (const [i, v] of value.entries())
                pixels[4 * (y * size + x) + i] = 255 * Math.min(1, Math.max(0, v));
        }
    }
    const map = new DataTexture(pixels, size, size);
    map.wrapS = map.wrapT = RepeatWrapping;
    map.generateMipmaps = true;
    map.minFilter = LinearMipmapLinearFilter;
    map.magFilter = LinearFilter;
    map.anisotropy = 4;
    map.needsUpdate = true;
    return map;
}

const flat = (body, uniforms = {}) =>
    new ShaderMaterial({
        uniforms,
        vertexShader: `varying float vHeight;
void main() {
  vec4 place = modelMatrix * vec4(position, 1.0);
  vHeight = place.y;
  gl_Position = projectionMatrix * viewMatrix * place;
}`,
        fragmentShader: `varying float vHeight;
uniform float depth;
void main() { gl_FragColor = vec4(${body}); }`,
    });

/**
 * Draws the scene once from above. Red holds the height of the roof over each
 * place, green how much snow the ground keeps there.
 */
function coverMap(scene, renderer) {
    const options = { colorSpace: NoColorSpace, generateMipmaps: false };
    const roofs = new WebGLRenderTarget(SIZE, SIZE, options);
    const ground = new WebGLRenderTarget(SIZE, SIZE, options);
    const result = new WebGLRenderTarget(SIZE, SIZE, { ...options, depthBuffer: false });
    const camera = new OrthographicCamera(EXTENT, -EXTENT, EXTENT, -EXTENT, 1, 200);
    camera.position.y = 120;
    // With left and right swapped, u grows with world x and v with world z.
    camera.up.set(0, 0, 1);
    camera.lookAt(0, 0, 0);
    const above = new Scene();
    const below = new Scene();
    const height = flat(`vHeight / ${HEIGHT.toFixed(1)}, 0.0, 0.0, 1.0`);
    height.side = DoubleSide;
    const surfaces = new Map();
    scene.updateMatrixWorld();
    const add = (target, mesh, material) => {
        const copy = new Mesh(mesh.geometry, material);
        copy.matrixAutoUpdate = false;
        copy.matrix.copy(mesh.matrixWorld);
        copy.frustumCulled = false;
        target.add(copy);
    };
    scene.traverse((mesh) => {
        if (!(mesh instanceof Mesh) || mesh instanceof InstancedMesh) return;
        const kind = mesh.userData.surface;
        if (kind) {
            const depth = DEPTH[kind] ?? 1;
            if (!surfaces.has(depth)) {
                const material = flat('vec3(depth), 1.0', { depth: { value: depth } });
                material.side = DoubleSide;
                surfaces.set(depth, material);
            }
            add(below, mesh, surfaces.get(depth));
        } else if (
            mesh.castShadow &&
            [mesh.material].flat().some((material) => !material.userData.snowless)
        )
            add(above, mesh, height);
    });
    // The fair arrives after this bake. Keep its exact footprint in green:
    // the two-texel erosion for ledges would clear most of a small roof.
    const shelter = flat(`0.0, vHeight / ${HEIGHT.toFixed(1)}, 0.0, 1.0`);
    shelter.side = DoubleSide;
    const roof = fairRoofGeometry();
    above.add(new Mesh(roof, shelter));
    const blend = new Scene();
    const quad = new Mesh(
        new PlaneGeometry(2, 2),
        new ShaderMaterial({
            uniforms: { roofs: { value: roofs.texture }, ground: { value: ground.texture } },
            vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
            fragmentShader: `uniform sampler2D roofs;
uniform sampler2D ground;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  float roof = 1.0;
  float depth = 0.0;
  float weight = 0.0;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    ivec2 p = clamp(at + ivec2(x, y), ivec2(0), ivec2(${SIZE - 1}));
    // Ledges and wall feet lie at the edge of a roof and keep their snow.
    roof = min(roof, texelFetch(roofs, p, 0).r);
    float w = exp(-float(x * x + y * y) * 0.45);
    depth += w * texelFetch(ground, p, 0).r;
    weight += w;
  }
  gl_FragColor = vec4(max(roof, texelFetch(roofs, at, 0).g), depth / weight, 0.0, 1.0);
}`,
            depthTest: false,
            depthWrite: false,
        }),
    );
    blend.add(quad);
    const previous = renderer.getRenderTarget();
    try {
        for (const [target, source] of [
            [roofs, above],
            [ground, below],
            [result, blend],
        ]) {
            renderer.setRenderTarget(target);
            renderer.clear();
            renderer.render(source, camera);
        }
    } finally {
        renderer.setRenderTarget(previous);
        roofs.dispose();
        ground.dispose();
        height.dispose();
        roof.dispose();
        shelter.dispose();
        for (const material of surfaces.values()) material.dispose();
        quad.geometry.dispose();
        quad.material.dispose();
    }
    return result.texture;
}

/**
 * Prepares the opaque lit materials of the scene. The snow starts off.
 * @param {import('three').Scene} scene
 * @param {import('three').WebGLRenderer} renderer
 * @returns {(enabled: boolean) => boolean} Switches the snow and tells whether
 *   that changed anything.
 */
export function addSnow(scene, renderer) {
    // The first frame for each light compiles one shader for both seasons.
    // Bake the static map alongside the scene even on an autumn link so the
    // first switch never has to render it. Autumn skips all snow texture reads.
    const uniforms = {
        snowEnabled: { value: false },
        snowCover: { value: coverMap(scene, renderer) },
        snowGrain: { value: grainTexture() },
    };
    /** @type {Map<import('three').Material, string>} */
    const kinds = new Map();
    scene.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        for (const material of [object.material].flat()) {
            if (
                !(
                    material instanceof MeshStandardMaterial ||
                    material instanceof MeshLambertMaterial
                ) ||
                material.transparent ||
                material.userData.snowless
            )
                continue;
            let kind = 'top';
            if (object.userData.surface) kind = 'ground';
            else if (material.userData.snowMosaic) kind = 'tiled';
            else if (material.userData.snowRim) kind = 'rim';
            kinds.set(material, kind);
        }
    });
    for (const [material, kind] of kinds) {
        const body = kind === 'ground' ? GROUND : top(kind);
        chainShader(
            material,
            () => `snow-${kind} `,
            (shader) => {
                Object.assign(shader.uniforms, uniforms);
                shader.fragmentShader = shader.fragmentShader
                    .replace('#include <common>', COMMON)
                    .replace(HOOK, body);
            },
        );
    }
    return (enabled) => {
        if (enabled === uniforms.snowEnabled.value) return false;
        uniforms.snowEnabled.value = enabled;
        return true;
    };
}
