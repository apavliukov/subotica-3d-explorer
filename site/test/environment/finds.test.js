import { readPresets } from '../../src/ui/presets.js';
import data from '../../../build/import/scene.json' with { type: 'json' };
import { createCollisionCheck } from '../../src/world.js';
import { createFurnitureCollisionCheck } from '../../src/environment/street-furniture.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { Scene } from 'three';
import { createAnimationClock } from '../../src/render/animation-clock.js';
import { createFinds, definitions } from '../../src/finds/index.js';
import { busker } from '../../src/finds/busker.js';
import { LANGUAGES } from '../../src/ui/strings.js';

const visible = { intersectsSphere: () => true, containsPoint: () => true };
const hidden = { intersectsSphere: () => false };
test('finds build on approach, pause offscreen, finish and persist independently', () => {
    const scene = new Scene();
    const clock = createAnimationClock();
    const saved = new Map();
    const storage = () => ({
        getItem: (key) => saved.get(key),
        setItem: (key, value) => saved.set(key, value),
    });
    const notes = [];
    const create = () =>
        createFinds(scene, clock, definitions, (...args) => notes.push(args), storage);
    const finds = create();
    finds.show(visible, { x: 200, z: 200 }, 0);
    finds.show(hidden, busker, 0);
    assert.equal(scene.children.length, 0);
    for (const find of definitions) {
        assert.deepEqual(Object.keys(find.note).sort(), Object.keys(LANGUAGES).sort());
        finds.show(visible, find, 0.05);
        assert.ok(clock.active);
        finds.show(hidden, find, 0.05);
        assert.equal(clock.active, false);
        for (let i = 0; i < 125; i++) finds.show(visible, find, 0.05);
        assert.equal(clock.active, false);
        assert.ok(scene.children.length <= definitions.length);
        assert.equal(create().entries.filter((entry) => entry.found).length, notes.length);
    }
    assert.deepEqual(
        notes.map((n) => n.slice(1)),
        definitions.map((_, i) => [i + 1, definitions.length]),
    );
});

test('each find has a clear walking viewpoint and a distinct storage key', () => {
    const keys = new Set(definitions.map((find) => find.id));
    assert.equal(keys.size, definitions.length);
    const blocked = createCollisionCheck(data);
    const furniture = createFurnitureCollisionCheck(data);
    const viewpoints = {
        busker: [45, -73],
        cat: [-78.5, -83.7],
        glove: [-45.55, -18.92],
        balloon: [-53, -75.6],
        wedding: [-17, -30],
        restorer: [21, -55],
        visitor: [2, -80],
        guide: [55, -33],
    };
    for (const find of definitions) {
        const [x, z] = viewpoints[find.id];
        assert.ok(!blocked(x, z) && !furniture(x, z), find.id);
        assert.ok(Math.hypot(x - find.x, z - find.z) < find.trigger, find.id);
    }
});

test('the wedding band plays beside the couple without a separate discovery', () => {
    const wedding = definitions.find((find) => find.id === 'wedding');
    assert.ok(wedding);
    const group = wedding.build();
    const band = group.children[3];
    assert.equal(band.children.length, 4);
    const instruments = band.children.flatMap((person) => person.children);
    const before = instruments.map((part) => part.quaternion.clone());
    wedding.animate(group, 0.17);
    for (const [i, part] of instruments.entries()) assert.ok(!part.quaternion.equals(before[i]));
});

test('night clears an active find and its markers without losing progress', () => {
    const scene = new Scene();
    const clock = createAnimationClock();
    const saved = new Map();
    const notes = [];
    const finds = createFinds(
        scene,
        clock,
        definitions,
        (note) => notes.push(note),
        () => ({
            getItem: (key) => saved.get(key),
            setItem: (key, value) => saved.set(key, value),
        }),
    );
    const night = readPresets('?time=night').time;
    const visit = (find, time) => finds.show(visible, find, 0.05, time);
    for (const find of definitions) visit(find, night);
    assert.equal(scene.children.length, 0);
    assert.equal(finds.markers, null);
    assert.equal(saved.size, 0);
    assert.deepEqual(notes, []);
    visit(busker, 'dusk');
    assert.ok(clock.active);
    assert.equal(finds.markers, finds.entries);
    visit(busker, night);
    assert.equal(clock.active, false);
    assert.equal(finds.markers, null);
    assert.ok(scene.children.every((model) => !model.visible));
    for (const find of definitions) visit(find, night);
    assert.deepEqual(notes, [busker.note, null]);
    assert.equal(saved.size, 1);
    visit(busker, 'golden');
    assert.ok(clock.active && scene.children.some((model) => model.visible));
    assert.equal(finds.entries.filter((entry) => entry.found).length, 1);
    assert.equal(notes.at(-1), busker.note);
});
