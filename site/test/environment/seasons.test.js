import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, Scene, Vector3 } from 'three';
import { squareBreeze } from '../../src/environment/square-breeze.js';
import { readSeason, readSettings, settingsSearch } from '../../src/ui/presets.js';

test('winter keeps the garden trees and flag without allocating autumn foliage', () => {
    const scene = new Scene();
    squareBreeze(scene);
    assert.ok(scene.getObjectByName('Bare garden trees'));
    assert.ok(scene.getObjectByName('City Hall tricolour'));
    assert.equal(scene.getObjectByName('Autumn crowns'), undefined);
    assert.equal(scene.getObjectByName('Windblown leaves'), undefined);
    assert.equal(readSeason(''), 'winter');
    assert.equal(readSeason('?season=unknown'), 'winter');
});

test('autumn survives a light change and adds crowns and falling leaves', () => {
    const search = settingsSearch(readSettings('?time=dusk'), '?season=autumn');
    const scene = new Scene();
    squareBreeze(scene, readSeason(search));
    assert.ok(scene.getObjectByName('Autumn crowns'));
    assert.ok(scene.getObjectByName('Windblown leaves'));
    assert.equal(readSettings(search).time, 'dusk');
});

test('the Bunjevci flag has three fly tabs, a fixed hoist and a limited animation range', () => {
    const scene = new Scene();
    const wave = squareBreeze(scene);
    const flag = scene.getObjectByName('Bunjevci flag');
    assert.ok(flag instanceof Mesh);
    const { position, uv } = flag.geometry.attributes;
    const indices = flag.geometry.index.array;
    const flyRows = new Set();
    for (const i of indices) {
        if (uv.getX(i) === 1) flyRows.add(Math.round(uv.getY(i) * 10));
    }
    assert.deepEqual(
        [...flyRows].sort((a, b) => a - b),
        [0, 1, 2, 4, 5, 6, 8, 9, 10],
    );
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
    squareBreeze(scene, 'winter', image);
    const flag = scene.getObjectByName('City Hall tricolour');
    assert.ok(flag instanceof Mesh);
    assert.equal(flag.material.map.image, image);
    assert.equal(flag.geometry.parameters.width / flag.geometry.parameters.height, 1.5);
});

test('both entrance flags hang along a single inclined pole from the wall', () => {
    const scene = new Scene();
    const wave = squareBreeze(scene);
    wave(1, { intersectsSphere: () => true }, new Vector3(-20, 1.65, -32), false);
    scene.updateMatrixWorld();
    for (const [name, support] of [
        ['City Hall tricolour', 'Serbian flagpole'],
        ['Bunjevci flag', 'Bunjevci flagpole'],
    ]) {
        const pole = scene.getObjectByName(support);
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
            assert.ok(Math.hypot(local.x, local.z) < 1e-6 && local.y > 0 && local.y < 2.9);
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
    for (const [name, distance] of Object.entries({
        'Serbian flagpole': 2,
        'Bunjevci flagpole': -2,
    })) {
        const pole = scene.getObjectByName(name);
        assert.ok(pole);
        const expected = centre.clone().addScaledVector(along, distance);
        assert.ok(pole.position.distanceTo(expected) < 1e-6);
    }
});
