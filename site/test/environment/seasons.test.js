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
