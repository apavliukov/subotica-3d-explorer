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
