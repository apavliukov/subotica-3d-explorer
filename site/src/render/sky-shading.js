// Sky shading: walls and ground that see less of the sky receive less of its
// light, so courtyards, inner corners and the foot of walls darken. The build
// measures how much sky each point of the walk sees (scripts/bake-sky.mjs);
// here the materials read that volume. Direct sunlight stays as it is.
import {
    Data3DTexture,
    InstancedMesh,
    LinearFilter,
    Mesh,
    MeshLambertMaterial,
    MeshStandardMaterial,
    RedFormat,
    UnsignedByteType,
} from 'three';

/**
 * The volume: samples every `cell` metres across a square of `extent` metres
 * around the centre and every `layer` metres up from the ground.
 * @typedef {{ extent: number, cell: number, layer: number, layers: number }} SkyGrid
 * @type {Readonly<SkyGrid>}
 */
export const SKY_GRID = Object.freeze({ extent: 170, cell: 1, layer: 2, layers: 12 });

// Below 1, because light also bounces off the walls that hide the sky. At
// full strength the ground in tight corners turned almost black at dusk.
const STRENGTH = 0.8;

const { extent, cell, layer, layers } = SKY_GRID;
const side = (2 * extent) / cell;
const metres = (value) => value.toFixed(3);

const VERTEX = /* glsl */ `#include <project_vertex>
{
  vec4 skyPoint = vec4(transformed, 1.0);
  #ifdef FLAT_SHADED
    vec3 skyNormal = vec3(0.0, 1.0, 0.0);
  #else
    vec3 skyNormal = normal;
  #endif
  #ifdef USE_INSTANCING
    skyPoint = instanceMatrix * skyPoint;
    skyNormal = mat3(instanceMatrix) * skyNormal;
  #endif
  skyPoint = modelMatrix * skyPoint;
  skyNormal = normalize(mat3(modelMatrix) * skyNormal);
  // Read the air in front of the surface, not the solid cell behind it.
  vec3 p = skyPoint.xyz + skyNormal * ${metres(cell * 0.9)};
  vSky.xy = (p.xz + ${metres(extent)}) / ${metres(2 * extent)};
  // The centre of the lowest texel stands for the ground.
  vSky.z = (p.y + ${metres(layer / 2)}) / ${metres(layer * layers)};
  // An open wall faces half of the sky; count that as fully lit.
  vSky.w = 1.0 / mix(0.5, 1.0, abs(skyNormal.y));
}`;

const FRAGMENT = /* glsl */ `#include <aomap_fragment>
{
  float sky = min(1.0, texture(skyVolume, vSky.xyz).r * vSky.w);
  sky = mix(1.0, sky, ${STRENGTH.toFixed(3)});
  reflectedLight.indirectDiffuse *= sky;
  reflectedLight.indirectSpecular *= sky;
}`;

function shade(material, uniforms, state) {
    const compile = material.onBeforeCompile;
    const key = material.customProgramCacheKey();
    material.onBeforeCompile = (shader, renderer) => {
        compile.call(material, shader, renderer);
        // Always, because Three.js keeps the uniforms of the last compile when it
        // goes back to a program it already has.
        Object.assign(shader.uniforms, uniforms);
        if (!state.enabled) return;
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\nvarying vec4 vSky;')
            .replace('#include <project_vertex>', VERTEX);
        shader.fragmentShader = shader.fragmentShader
            .replace(
                '#include <common>',
                `#include <common>
varying vec4 vSky;
uniform mediump sampler3D skyVolume;`,
            )
            .replace('#include <aomap_fragment>', FRAGMENT);
    };
    material.customProgramCacheKey = () => (state.enabled ? `sky-shading ${key}` : key);
    material.needsUpdate = true;
}

/**
 * Prepares every opaque lit material of the scene to read the volume. The
 * shading starts off.
 * @param {import('three').Object3D} scene
 * @param {Uint8Array<ArrayBuffer>} volume
 * @returns {(enabled: boolean) => boolean} Switches the shading and tells whether
 *   that changed anything. Materials then compile again: a branch in the shader
 *   would cost a weak GPU as much as the shading itself.
 */
export function addSkyShading(scene, volume) {
    if (volume.length !== side * side * layers) throw new Error('Unexpected sky volume size');
    const texture = new Data3DTexture(volume, side, side, layers);
    texture.format = RedFormat;
    texture.type = UnsignedByteType;
    texture.minFilter = texture.magFilter = LinearFilter;
    texture.unpackAlignment = 1;
    texture.needsUpdate = true;
    const uniforms = { skyVolume: { value: texture } };
    const state = { enabled: false };
    const materials = new Set();
    scene.traverse((object) => {
        if (object instanceof Mesh) for (const one of [object.material].flat()) materials.add(one);
    });
    const shaded = [...materials].filter(
        (material) =>
            (material instanceof MeshStandardMaterial || material instanceof MeshLambertMaterial) &&
            !material.transparent,
    );
    for (const material of shaded) shade(material, uniforms, state);
    return (enabled) => {
        if (enabled === state.enabled) return false;
        state.enabled = enabled;
        for (const material of shaded) material.needsUpdate = true;
        return true;
    };
}

/**
 * Loads the volume, or null where that fails: the walk then goes on unshaded.
 * @param {string} url
 */
export async function loadSkyVolume(url) {
    try {
        const response = await fetch(url);
        if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`);
        // Hosts do not compress unknown binary files, so the file is gzip itself.
        const bytes = response.body.pipeThrough(new DecompressionStream('gzip'));
        return new Uint8Array(await new Response(bytes).arrayBuffer());
    } catch (error) {
        console.warn('Sky shading unavailable.', error);
        return null;
    }
}

/** Whether a mesh hides the sky: buildings do, thin instanced furniture does not. */
export function hidesSky(object) {
    return object instanceof Mesh && object.castShadow && !(object instanceof InstancedMesh);
}
