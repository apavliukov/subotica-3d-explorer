import assert from 'node:assert/strict';
import test from 'node:test';
import {
    BufferGeometry,
    Color,
    DataUtils,
    DirectionalLight,
    Float32BufferAttribute,
    Light,
    Mesh,
    ShaderMaterial,
    Scene,
    Vector3,
} from 'three';

/** @import { DataTexture } from 'three' */
import { addDaylight } from '../../src/render/daylight.js';
import {
    applyFinishes,
    createSurfaceMaterials,
    facadeMaterial,
    masonry,
} from '../../src/kit/materials.js';
import { must } from '../must.js';

test('the sun covers the study square and tower with one cached shadow pass', () => {
    const scene = new Scene();
    addDaylight(scene);
    scene.updateMatrixWorld();
    const sun = must(scene.children.find((light) => light instanceof DirectionalLight));
    assert.ok(sun.castShadow && sun.shadow.needsUpdate && !sun.shadow.autoUpdate);
    sun.shadow.updateMatrices(sun);
    for (const x of [-150, 150]) {
        for (const z of [-150, 150]) {
            assert.ok(sun.shadow.getFrustum().containsPoint(new Vector3(x, 0, z)));
        }
    }
    assert.ok(sun.shadow.getFrustum().containsPoint(new Vector3(0, 76, -23)));
    assert.ok(
        /** @type {DataTexture} */ (scene.environment).image.data?.some(
            (value) => DataUtils.fromHalfFloat(value) > 1,
        ),
    );
});

test('batched finishes distinguish glass, metal and tile without changing roof UVs', () => {
    const geometry = new BufferGeometry();
    const colors = ['#ffffff', masonry.glass, masonry.copper, masonry.archStone, masonry.civicWall];
    geometry.setAttribute(
        'color',
        new Float32BufferAttribute(
            colors.flatMap((c) => new Color(c).toArray()),
            3,
        ),
    );
    geometry.userData.surfaceVertices = 1;
    const uv = new Float32BufferAttribute(new Float32Array(colors.length * 2), 2);
    geometry.setAttribute('uv', uv);
    geometry.setAttribute(
        'position',
        new Float32BufferAttribute(
            colors.flatMap(() => [1.28, 0.64, 0]),
            3,
        ),
    );
    geometry.setAttribute(
        'normal',
        new Float32BufferAttribute(
            colors.flatMap(() => [0, 0, 1]),
            3,
        ),
    );
    applyFinishes(geometry);
    const grain = geometry.getAttribute('uv' + must(facadeMaterial.normalMap).channel);
    assert.deepEqual([...grain.array], [0, 0, 0, 0, 0, 0, 1, 0.5, 2, 1]);
    assert.equal(geometry.getAttribute('uv'), uv);
    const map = /** @type {DataTexture} */ (facadeMaterial.roughnessMap);
    const coords = geometry.getAttribute('uv' + map.channel);
    const texels = must(map.image.data);
    const [tile, glass, copper, stone, plaster] = colors.map((_, i) => {
        const offset = Math.floor(coords.getX(i) * map.image.width) * 4;
        return { roughness: texels[offset + 1], metalness: texels[offset + 2] };
    });
    assert.ok(glass.roughness < tile.roughness && tile.roughness < stone.roughness);
    assert.ok(stone.roughness < plaster.roughness);
    assert.ok(copper.metalness > glass.metalness);
});

test('stone paving shares aligned finishes and wraps its staggered joints', () => {
    const surface = createSurfaceMaterials();
    const stone = (kind) => surface({ kind, material: 'stone' });
    assert.equal(stone('path'), stone('plaza'));
    for (const [kind, width, length] of /** @type {[string, number, number][]} */ ([
        ['plaza', 0.4, 0.3],
        ['road', 0.2, 0.16],
    ])) {
        const { map, bumpMap, roughnessMap } = stone(kind);
        assert.equal(bumpMap, roughnessMap);
        assert.deepEqual(map.repeat.toArray(), [1 / (8 * width), 1 / (8 * length)]);
        assert.deepEqual(map.repeat, bumpMap.repeat);
        assert.equal(map.rotation, bumpMap.rotation);
        const { data, width: size } = bumpMap.image;
        const height = (x, y) => data[4 * (y * size + x)];
        const half = size / 16;
        for (const x of [0, size - 1]) {
            assert.ok(height(x, half) < 100 && height(x, 3 * half) > 200);
        }
        for (const y of [0, size - 1]) assert.ok(height(half, y) < 100);
        assert.ok(data[1] > data[4 * (half * size + half) + 1]);
        assert.ok(map.image.data.every((channel) => channel >= 110));
    }
});

test('Liberty Square shares the interlocking finish and uses finer stone inside the rings', () => {
    const surface = createSurfaceMaterials();
    const plaza = (material) => surface({ kind: 'plaza', material });
    assert.equal(plaza('pavers'), surface({ kind: 'road', material: 'stone' }));
    assert.equal(plaza('asphalt').map, null);
    assert.deepEqual(plaza('cobbles').map.repeat.toArray(), [1 / 0.88, 1 / 0.8]);
    assert.deepEqual(plaza('brick').map.repeat.toArray(), [1 / 1.6, 1 / 0.8]);
    assert.equal(plaza('band'), plaza('brick'));
});

test('evening changes reuse the lights and refresh the shadow only when needed', () => {
    const scene = new Scene();
    const setTime = addDaylight(scene);
    const sun = must(scene.children.find((light) => light instanceof DirectionalLight));
    const noon = scene.environment;
    setTime('golden');
    assert.notEqual(scene.environment, noon);
    assert.ok(sun.position.y > 0 && sun.position.y < 100);
    scene.updateMatrixWorld();
    sun.shadow.updateMatrices(sun);
    for (const x of [-150, 150]) {
        for (const z of [-150, 150]) {
            assert.ok(sun.shadow.getFrustum().containsPoint(new Vector3(x, 0, z)));
        }
    }
    assert.ok(sun.shadow.getFrustum().containsPoint(new Vector3(0, 76, -23)));
    const sky = scene.environment;
    sun.shadow.needsUpdate = false;
    setTime('golden');
    assert.equal(scene.environment, sky);
    assert.equal(sun.shadow.needsUpdate, false);
    setTime('dusk');
    assert.equal(sun.intensity, 0);
    assert.equal(sun.castShadow, false);
    const dusk = scene.environment;
    setTime('night');
    assert.notEqual(scene.environment, dusk);
    assert.ok(!sun.castShadow && !sun.shadow.needsUpdate);
    setTime('noon');
    assert.ok(sun.castShadow && sun.shadow.needsUpdate);
    assert.equal(scene.children.filter((child) => child instanceof Light).length, 2);
});

test('night picks a phase once per entry and respects a fixed phase', (t) => {
    const scene = new Scene();
    const setTime = addDaylight(scene);
    const moon = must(scene.getObjectByName('Moon'));
    assert.equal(moon.visible, false);
    assert.ok(moon instanceof Mesh && moon.material instanceof ShaderMaterial);
    const sun = moon.material.uniforms.sun.value;
    const random = t.mock.method(Math, 'random', () => 0.25);
    setTime('night');
    assert.ok(moon.visible && sun.x === 1);
    random.mock.mockImplementation(() => 0.75);
    setTime('night');
    assert.equal(sun.x, 1);
    setTime('dusk');
    assert.equal(moon.visible, false);
    setTime('night');
    assert.equal(sun.x, -1);
    random.mock.restore();

    const fixed = new Scene();
    addDaylight(fixed, 'night', undefined, { phase: 'full' });
    const full = must(fixed.getObjectByName('Moon'));
    assert.ok(full instanceof Mesh && full.material.uniforms.sun.value.z === 1);
});

test('the poster moon lasts one night and a link can override it', (t) => {
    const scene = new Scene();
    const setTime = addDaylight(scene, 'night', undefined, { onPoster: () => true });
    const moon = must(scene.getObjectByName('Moon'));
    assert.ok(moon instanceof Mesh);
    const sun = moon.material.uniforms.sun.value;
    assert.equal(sun.z, 1);
    t.mock.method(Math, 'random', () => 0.25);
    setTime('noon');
    setTime('night');
    assert.equal(sun.x, 1);

    const linked = new Scene();
    addDaylight(linked, 'night', undefined, { onPoster: () => true, phase: 'new' });
    const dark = must(linked.getObjectByName('Moon'));
    assert.ok(dark instanceof Mesh && dark.material.uniforms.sun.value.z === -1);
});
