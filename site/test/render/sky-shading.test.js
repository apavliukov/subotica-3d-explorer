import assert from 'node:assert/strict';
import test from 'node:test';
import { BoxGeometry, Mesh, MeshLambertMaterial, Scene, ShaderLib } from 'three';
import { bakeSky } from '../../scripts/bake-sky.mjs';
import { addSkyShading, SKY_GRID } from '../../src/render/sky-shading.js';

const grid = { extent: 40, cell: 1, layer: 2, layers: 8 };
const side = 80;

/** Two walls 12 m high with a 6 m lane between them, from x = -3 to 3. */
function lane() {
    const scene = new Scene();
    for (const x of [-8, 8]) {
        const wall = new Mesh(new BoxGeometry(10, 12, 40), new MeshLambertMaterial());
        wall.position.set(x, 6, 0);
        wall.castShadow = true;
        scene.add(wall);
    }
    return scene;
}

const volume = bakeSky(lane(), grid);
const sky = (x, y, z) =>
    volume[((y / 2) * side + Math.floor(z + 40)) * side + Math.floor(x + 40)] / 255;

test('a lane between walls sees less sky than open ground, and more higher up', () => {
    assert.ok(sky(0, 0, 0) < 0.45, `lane ${sky(0, 0, 0)}`);
    assert.ok(sky(0, 0, 36) > 0.85, `open ${sky(0, 0, 36)}`);
    assert.ok(sky(0, 8, 0) > sky(0, 0, 0) + 0.2);
    assert.ok(sky(0, 14, 0) > 0.99);
});

test('cells inside a wall repeat the air in front of it, and the border is open', () => {
    assert.ok(Math.abs(sky(3.5, 0, 0) - sky(2.5, 0, 0)) < 0.03);
    assert.equal(sky(-39.5, 0, 0), 1);
});

test('the shading reaches the shaders and keeps earlier changes to a material', () => {
    const scene = new Scene();
    const material = new MeshLambertMaterial();
    material.onBeforeCompile = (shader) => {
        shader.uniforms.earlier = { value: 1 };
    };
    material.customProgramCacheKey = () => 'earlier';
    scene.add(new Mesh(new BoxGeometry(), material));
    const cells = (2 * SKY_GRID.extent) / SKY_GRID.cell;
    const setEnabled = addSkyShading(scene, new Uint8Array(cells * cells * SKY_GRID.layers));
    assert.equal(material.customProgramCacheKey(), 'earlier');
    assert.equal(setEnabled(true), true);
    assert.equal(material.customProgramCacheKey(), 'sky-shading earlier');

    for (const { vertexShader, fragmentShader } of [ShaderLib.lambert, ShaderLib.standard]) {
        /** @type {any} */
        const shader = { uniforms: {}, vertexShader, fragmentShader };
        material.onBeforeCompile(shader, /** @type {any} */ (null));
        assert.ok(shader.uniforms.earlier);
        assert.match(shader.vertexShader, /varying vec4 vSky;[^]*vSky\.xy =/);
        assert.match(shader.fragmentShader, /sampler3D skyVolume;[^]*indirectDiffuse \*= sky;/);
    }

    const version = material.version;
    assert.equal(setEnabled(true), false);
    assert.equal(material.version, version);
    assert.equal(setEnabled(false), true);
    assert.ok(material.version > version);
    assert.equal(material.customProgramCacheKey(), 'earlier');
    /** @type {any} */
    const off = { ...ShaderLib.lambert, uniforms: {} };
    material.onBeforeCompile(off, /** @type {any} */ (null));
    assert.ok(off.uniforms.skyVolume, 'a cached program with the shading needs its volume');
    assert.equal(off.fragmentShader, ShaderLib.lambert.fragmentShader);
});
