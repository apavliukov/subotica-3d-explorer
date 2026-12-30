import assert from 'node:assert/strict';
import test from 'node:test';
import { InstancedMesh, Matrix4, Mesh, Scene, Vector3 } from 'three';
import { createSeason } from '../../src/environment/season.js';
import { squareBreeze } from '../../src/environment/square-breeze.js';

const seasonal = (scene) =>
    scene.children.map((child) => child.name).filter((name) => /garden|Autumn|leaves/.test(name));

test('winter keeps the garden trees and flag without allocating autumn foliage', () => {
    const scene = new Scene();
    squareBreeze(scene);
    assert.ok(scene.getObjectByName('City Hall tricolour'));
    assert.deepEqual(seasonal(scene), ['Bare garden trees']);
});

test('a change of season swaps the foliage and frees the old one', () => {
    const scene = new Scene();
    const season = createSeason('winter');
    const breeze = squareBreeze(scene, season);
    const flag = scene.getObjectByName('City Hall tricolour');
    const autumn = ['Autumn garden trunks', 'Autumn crowns', 'Windblown leaves'];
    let freed = 0;
    for (const next of ['autumn', 'winter', 'autumn']) {
        const old = seasonal(scene).map((name) => scene.getObjectByName(name));
        for (const mesh of old) {
            assert.ok(mesh instanceof InstancedMesh);
            mesh.addEventListener('dispose', () => freed++);
            mesh.geometry.addEventListener('dispose', () => freed++);
        }
        freed = 0;
        season.set(next);
        assert.equal(freed, 2 * old.length);
        assert.deepEqual(seasonal(scene), next === 'autumn' ? autumn : ['Bare garden trees']);
        breeze(1, null, new Vector3(), false);
    }
    assert.equal(scene.getObjectByName('City Hall tricolour'), flag);
});

test('the crowns stand in place before the first animated frame', () => {
    const scene = new Scene();
    squareBreeze(scene, createSeason('autumn'));
    const crowns = scene.getObjectByName('Autumn crowns');
    assert.ok(crowns instanceof InstancedMesh);
    const matrix = new Matrix4();
    crowns.getMatrixAt(0, matrix);
    assert.deepEqual(new Vector3().setFromMatrixPosition(matrix).toArray(), [-19, 0, -50]);
});

test('every part leaves the old season before any part builds the new one', () => {
    const season = createSeason('winter');
    const log = [];
    const part = (name) => (value) => {
        log.push(`${name} ${value}`);
        return () => log.push(`${name} leaves ${value}`);
    };
    season.subscribe(part('snow'));
    const removeFair = season.subscribe(part('fair'));
    // A plain switch may return a value that is not a clean-up.
    season.subscribe(() => true);
    season.set('winter');
    assert.deepEqual(log.splice(0), ['snow winter', 'fair winter']);
    season.set('autumn');
    assert.deepEqual(log.splice(0), [
        'snow leaves winter',
        'fair leaves winter',
        'snow autumn',
        'fair autumn',
    ]);
    removeFair();
    season.set('winter');
    assert.deepEqual(log, ['fair leaves autumn', 'snow leaves autumn', 'snow winter']);
    assert.equal(season.value, 'winter');
});

const entranceOrder = [
    'City Hall tricolour',
    'Vojvodina flag',
    'Traditional Vojvodina flag',
    'Subotica flag',
];

test('the city flag has a rectangular fly, a fixed hoist and a limited animation range', () => {
    const scene = new Scene();
    const wave = squareBreeze(scene);
    const flag = scene.getObjectByName('Subotica flag');
    assert.ok(flag instanceof Mesh);
    const { position, uv } = flag.geometry.attributes;
    assert.equal(flag.geometry.index.count, 16 * 8 * 6);
    const rest = position.array.slice();
    const view = { intersectsSphere: () => true };
    assert.equal(wave(1, view, new Vector3(100, 0, 0), false), false);
    assert.deepEqual(position.array, rest);
    assert.equal(wave(1, view, flag.position, false), true);
    assert.notDeepEqual(position.array, rest);
    for (let i = 0; i < position.count; i++) {
        if (uv.getX(i) === 0) assert.ok(Math.abs(position.getZ(i)) < 1e-6);
    }
    assert.equal(wave(2, null, flag.position, false), false);
});

test('the Serbian flag maps the full supplied image onto the entrance cloth', () => {
    const scene = new Scene();
    const image = /** @type {HTMLImageElement} */ ({ width: 1280, height: 853 });
    squareBreeze(scene, createSeason('winter'), image);
    const flag = scene.getObjectByName('City Hall tricolour');
    assert.ok(flag instanceof Mesh);
    assert.equal(flag.material.map.image, image);
    assert.equal(flag.geometry.parameters.width / flag.geometry.parameters.height, 1.5);
});

test('each flag hangs from its own straight inclined pole', () => {
    const scene = new Scene();
    const wave = squareBreeze(scene);
    wave(1, { intersectsSphere: () => true }, new Vector3(-20, 1.65, -32), false);
    scene.updateMatrixWorld();
    for (const name of entranceOrder) {
        const pole = scene.getObjectByName(name + ' pole');
        const flag = scene.getObjectByName(name);
        assert.ok(pole instanceof Mesh && flag instanceof Mesh);
        const axis = new Vector3(0, 1, 0).applyQuaternion(pole.quaternion);
        assert.ok(axis.y > 0.5 && axis.y < 0.9 && axis.x < 0 && axis.z < 0);
        const { position, uv } = flag.geometry.attributes;
        for (let i = 0; i < position.count; i++) {
            if (uv.getX(i) !== 0) continue;
            const local = pole.worldToLocal(
                flag.localToWorld(new Vector3().fromBufferAttribute(position, i)),
            );
            assert.ok(Math.hypot(local.x, local.z) < 1e-6 && local.y > 0 && local.y < 2.55);
        }
    }
});

test('the flagpoles flank the central arch equally along the entrance wall', () => {
    const scene = new Scene();
    squareBreeze(scene);
    const start = new Vector3(-9.61, 4.95, -30.55);
    const end = new Vector3(-27.4, 4.95, -17.57);
    const centre = start.clone().lerp(end, 0.5);
    const along = end.clone().sub(start).normalize();
    assert.equal(scene.children.filter((child) => child.name.endsWith(' pole')).length, 4);
    for (const [i, name] of entranceOrder.entries()) {
        const distance = (i - 1.5) * 1.28;
        const pole = scene.getObjectByName(name + ' pole');
        assert.ok(pole);
        const expected = centre.clone().addScaledVector(along, distance);
        assert.ok(pole.position.distanceTo(expected) < 1e-6);
    }
});
