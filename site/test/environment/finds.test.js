import { readPresets } from '../../src/ui/presets.js';
import data from '../../../build/import/scene.json' with { type: 'json' };
import { createCollisionCheck } from '../../src/world.js';
import { createFurnitureCollisionCheck } from '../../src/environment/street-furniture.js';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { Scene, Vector3 } from 'three';
import { createAnimationClock } from '../../src/render/animation-clock.js';
import { createFinds, definitions } from '../../src/finds/index.js';
import { WEDDING_BAND, bandBeat } from '../../src/environment/soundscape.js';
import { busker } from '../../src/finds/busker.js';
import { places } from '../../src/ui/places.js';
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
        assert.equal(clock.active, Boolean(find.perform), 'only the band plays on');
        finds.show(hidden, find, 0.05);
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
    // The City Hall sign stands among the musicians and stays readable.
    group.position.set(wedding.x, 0, wedding.z);
    group.updateMatrixWorld(true);
    for (const player of band.children) {
        const { x, z } = player.getWorldPosition(new Vector3());
        for (const place of places) assert.ok(Math.hypot(place.x - x, place.z - z) > 1);
    }
    const instruments = band.children.flatMap((person) => person.children);
    const before = instruments.map((part) => part.quaternion.clone());
    wedding.perform(group, 0.17);
    for (const [i, part] of instruments.entries()) assert.ok(!part.quaternion.equals(before[i]));
});

test('a bass stick lands on every strong stroke of the music', () => {
    const wedding = definitions.find((find) => find.id === 'wedding');
    assert.ok(wedding?.perform);
    const group = wedding.build();
    const sticks = group.children[3].children[3].children;
    const { accents, loopStart, loopEnd } = WEDDING_BAND;
    const phrase = loopEnd - loopStart;
    for (const turn of [0, 1, 5]) {
        for (const [i, accent] of accents.entries()) {
            const beat = bandBeat(turn * phrase + accent);
            assert.ok(Math.abs(beat - (turn * accents.length + i)) < 1e-6);
            wedding.perform(group, beat);
            const [a, b] = sticks.map((stick) => Math.abs(stick.rotation.y));
            assert.ok(Math.min(a, b) < 1e-6 && Math.max(a, b) > 0.4);
        }
    }
    let last = -Infinity;
    for (let t = 0; t < 2 * phrase; t += 0.01) {
        assert.ok(bandBeat(t) > last, 'the beat never runs backwards');
        last = bandBeat(t);
    }
});

test('only cat and glove stay active at night, with shared progress across light changes', () => {
    const scene = new Scene();
    const clock = createAnimationClock();
    const saved = new Map();
    const notes = [];
    const finds = createFinds(
        scene,
        clock,
        definitions,
        (...args) => notes.push(args),
        () => ({
            getItem: (key) => saved.get(key),
            setItem: (key, value) => saved.set(key, value),
        }),
    );
    const night = readPresets('?time=night').time;
    const visit = (find, time) => finds.show(visible, find, 0.05, time);
    const nocturnal = definitions.filter(({ id }) => id === 'cat' || id === 'glove');
    for (const find of definitions) visit(find, night);
    assert.deepEqual(
        finds.markers.map(({ find }) => find),
        nocturnal,
    );
    assert.deepEqual(
        notes,
        nocturnal.map((find, i) => [find.note, i + 1, 8]),
    );
    assert.equal(saved.size, 2);
    for (const find of nocturnal) {
        visit(find, 'noon');
        const entry = finds.entries.find((e) => e.find === find);
        const elapsed = entry.time;
        const count = notes.length;
        visit(find, night);
        assert.ok(clock.active && entry.time > elapsed);
        assert.equal(notes.length, count);
        assert.equal(finds.markers.length, 2);
    }
    visit(busker, 'dusk');
    assert.ok(clock.active);
    assert.equal(finds.markers, finds.entries);
    assert.deepEqual(notes.at(-1), [busker.note, 3, 8]);
    visit(busker, night);
    assert.equal(clock.active, false);
    assert.ok(scene.children.every((model) => !model.visible));
    assert.deepEqual(notes.at(-1), [null, 0, 0]);
    visit(busker, 'golden');
    assert.equal(finds.markers.length, 8);
    assert.ok(clock.active && scene.children.some((model) => model.visible));
    assert.equal(saved.size, 3);
    assert.deepEqual(notes.at(-1), [busker.note, 3, 8]);
});

test('every find has a picture for the finds page', () => {
    for (const { id } of definitions)
        assert.ok(existsSync(new URL(`../../src/assets/finds/${id}.webp`, import.meta.url)), id);
});
