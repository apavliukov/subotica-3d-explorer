import assert from 'node:assert/strict';
import test from 'node:test';
import { Scene } from 'three';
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
