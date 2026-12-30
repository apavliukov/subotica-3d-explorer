import { readPresets } from '../../src/ui/presets.js';
import data from '../../../build/import/scene.json' with { type: 'json' };
import { createCollisionCheck } from '../../src/world.js';
import { createFurnitureCollisionCheck } from '../../src/environment/street-furniture.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { InstancedMesh, Matrix4, Mesh, Scene, Vector3 } from 'three';
import { createAnimationClock } from '../../src/render/animation-clock.js';
import { createFinds, definitions } from '../../src/finds/index.js';
import { WEDDING_BAND, bandBeat } from '../../src/environment/soundscape.js';
import { REST, createBandTurns } from '../../src/finds/band-turns.js';
import { BASS } from '../../src/finds/wedding-band.js';
import { places } from '../../src/ui/places.js';
import { LANGUAGES } from '../../src/ui/strings.js';
import { must } from '../must.js';

const visible = { intersectsSphere: () => true, containsPoint: () => true };
const hidden = { intersectsSphere: () => false, containsPoint: () => false };
function openSquare() {
    const scene = new Scene();
    const clock = createAnimationClock();
    const finds = createFinds(scene, clock);
    const model = (find) => scene.children[definitions.indexOf(find)];
    const show = (view, eye, state = {}) =>
        finds.show(view, eye, { playing: true, delta: 0.05, time: 'noon', band: null, ...state });
    return { scene, clock, model, show };
}

test('animated hands match the face of each performer', () => {
    function build(id) {
        const find = definitions.find((entry) => entry.id === id);
        assert.ok(find);
        return find.build();
    }
    const visitor = build('visitor');
    const worker = build('restorer').children[0];
    const drummer = build('wedding').children[3].children[3];
    const tones = new Set();
    for (const actor of [visitor, worker, drummer]) {
        assert.ok(actor instanceof Mesh);
        const { position, color } = actor.geometry.attributes;
        // Sample the nose, clear of hair and headwear.
        const point = new Vector3();
        const nose = new Vector3(0, 1.57, 0.132);
        let tone;
        for (let i = 0; i < position.count; i++) {
            if (point.fromBufferAttribute(position, i).distanceTo(nose) < 0.024) {
                tone = new Vector3().fromBufferAttribute(color, i);
                break;
            }
        }
        assert.ok(tone);
        tones.add(tone.toArray().join());
        for (const arm of actor.children) {
            assert.ok(arm instanceof Mesh);
            const paint = arm.geometry.attributes.color;
            let matches = false;
            for (let i = 0; i < paint.count; i++) {
                if (point.fromBufferAttribute(paint, i).equals(tone)) matches = true;
            }
            assert.ok(matches);
        }
    }
    assert.equal(tones.size, 3);
});

test('finds stand in view from afar, move once nearby and stop', () => {
    const { scene, clock, model, show } = openSquare();
    assert.equal(scene.children.length, definitions.length);
    for (const find of definitions) {
        show(visible, { x: find.x + 60, z: find.z });
        assert.ok(model(find).visible);
        show(visible, { x: find.x + 300, z: find.z });
        assert.ok(!model(find).visible);
        show(hidden, find);
        assert.ok(!model(find).visible && !clock.active);
        const only = {
            intersectsSphere: ({ center }) => center.x === find.x,
            containsPoint: () => true,
        };
        show(only, find, { band: 1 });
        assert.ok(clock.active);
        show(only, find, { playing: false });
        assert.ok(model(find).visible && !clock.active, 'a pause freezes the scene in place');
        for (let i = 0; i < 125; i++) show(only, find, { band: 1 });
        assert.equal(clock.active, Boolean(find.perform), 'only the band plays on');
        show(null, find);
        assert.ok(!model(find).visible && !clock.active);
    }
});

test('each find has a clear walking viewpoint and texts in every language', () => {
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
        assert.deepEqual(Object.keys(find.note).sort(), Object.keys(LANGUAGES).sort());
        assert.ok(!blocked(x, z) && !furniture(x, z), find.id);
        assert.ok(Math.hypot(x - find.x, z - find.z) < find.trigger, find.id);
    }
});

test('the wedding band plays beside the couple and clear of the City Hall sign', () => {
    const wedding = definitions.find((find) => find.id === 'wedding');
    assert.ok(wedding);
    const group = wedding.build();
    const band = group.children[3];
    assert.equal(band.children.length, 4);
    group.position.set(wedding.x, 0, wedding.z);
    group.updateMatrixWorld(true);
    for (const player of band.children) {
        const { x, z } = player.getWorldPosition(new Vector3());
        for (const place of places) assert.ok(Math.hypot(place.x - x, place.z - z) > 2);
    }
    const instruments = band.children.flatMap((person) => person.children);
    const before = instruments.map((part) => part.quaternion.clone());
    wedding.perform(group, 0.2, 1);
    for (const [i, part] of instruments.entries()) assert.ok(!part.quaternion.equals(before[i]));
});

test('a bass mallet lands on every drum stroke of the music', () => {
    const wedding = definitions.find((find) => find.id === 'wedding');
    assert.ok(wedding?.perform);
    const group = wedding.build();
    const mallets = group.children[3].children[3].children;
    const { strokes, loopStart, loopEnd } = WEDDING_BAND;
    const phrase = loopEnd - loopStart;
    assert.equal(strokes.length % 2, 0);
    for (const turn of [0, 1]) {
        for (const [i, stroke] of strokes.entries()) {
            wedding.perform(group, turn * phrase + stroke, 1);
            const [a, b] = mallets.map((mallet) => Math.abs(mallet.rotation.y));
            assert.ok(Math.min(a, b) < 1e-6 && Math.max(a, b) > 0.3);
            assert.ok((i % 2 ? a : b) > 0.3, 'the mallets take turns');
        }
    }
    let last = -Infinity;
    for (let t = 0; t < 2 * phrase; t += 0.01) {
        assert.ok(bandBeat(t) > last, 'the beat never runs backwards');
        last = bandBeat(t);
    }
});

test('the arms and mallets of the bass drummer stay outside the drum', () => {
    const wedding = definitions.find((find) => find.id === 'wedding');
    assert.ok(wedding?.perform);
    const group = wedding.build();
    const { children: arms } = group.children[3].children[3];
    const { centre, radius, depth } = BASS;
    const point = new Vector3();
    for (let t = 0.1; t < 2.4; t += 0.05) {
        wedding.perform(group, t, 1);
        for (const arm of arms) {
            assert.ok(arm instanceof Mesh);
            arm.updateMatrix();
            const { position } = arm.geometry.attributes;
            for (let i = 0; i < position.count; i++) {
                point.fromBufferAttribute(position, i).applyMatrix4(arm.matrix);
                const around = Math.hypot(point.y - centre[1], point.z - centre[2]);
                assert.ok(around > radius + 0.012 || Math.abs(point.x) > depth + 0.029);
            }
        }
    }
});

test('the band rests between turns and comes to a stop', () => {
    let woken = 0;
    /** @type {{ callback: () => void, ms: number }[]} */
    let timers = [];
    const turns = createBandTurns({
        wake: () => woken++,
        setTimer: (callback, ms) => (timers = [{ callback, ms }]),
        clearTimer: () => (timers = []),
    });
    const { turn } = WEDDING_BAND;
    assert.equal(turns.at(100, false), null);
    assert.equal(turns.at(200, true), 0, 'the first turn waits for the walk');
    assert.equal(turns.at(203, true), 3);
    assert.equal(turns.at(203.1, true, 2.9), 2.9, 'the music leads');
    assert.equal(turns.at(210, false), null);
    assert.equal(timers.length, 0, 'a pause sets no timer');
    assert.equal(turns.at(300, true), 2.9, 'and holds the turn');
    const end = 300 + turn - 2.9;
    assert.equal(turns.at(end + 0.1, true), null);
    const [{ callback, ms }] = timers;
    assert.ok(Math.abs(ms / 1000 - REST) < 0.2, 'a still view wakes for the next turn');
    callback();
    assert.equal(woken, 1);
    assert.equal(turns.at(end + REST - 0.1, true), null);
    assert.ok(must(turns.at(end + REST + 0.1, true)) < 0.2);

    const { clock, model, show } = openSquare();
    const wedding = must(definitions.find((find) => find.id === 'wedding'));
    const far = { x: wedding.x + 20, z: wedding.z };
    const only = { ...visible, intersectsSphere: ({ center }) => center.x === wedding.x };
    for (let i = 0; i < 10; i++) show(only, far, { band: 1 + i / 20 });
    assert.ok(clock.active);
    for (let i = 0; i < 10; i++) show(only, far);
    assert.ok(!clock.active, 'a resting band needs no frames');
    const { children } = model(wedding).children[3];
    for (const player of children)
        for (const part of player.children) assert.ok(Math.abs(part.quaternion.w) > 1 - 1e-9);
});

test('only the cat and the glove stay at night, and the rest return with the light', () => {
    const { clock, model, show } = openSquare();
    const { time } = readPresets('?time=night');
    for (const find of definitions) {
        const stays = find.id === 'cat' || find.id === 'glove';
        show(visible, find, { time });
        assert.equal(model(find).visible, stays, find.id);
        show(visible, find, { time: 'dusk' });
        assert.ok(model(find).visible);
    }
    assert.ok(clock.active);
});

test('each event person has two soft contacts that follow walking feet', () => {
    const { model, show } = openSquare();
    const counts = { guide: 4, balloon: 1, wedding: 7, visitor: 1, restorer: 1, busker: 1 };
    for (const find of definitions) {
        const shadows = model(find).getObjectByName('Foot shadows');
        if (!(find.id in counts)) {
            assert.equal(shadows, undefined);
            continue;
        }
        assert.ok(shadows instanceof InstancedMesh);
        assert.equal(shadows.count, 2 * counts[find.id]);
        assert.ok(shadows.material.transparent && !shadows.material.depthWrite);
        const before = new Matrix4();
        const after = new Matrix4();
        shadows.getMatrixAt(0, before);
        show(visible, find, { delta: 0.25 });
        shadows.getMatrixAt(0, after);
        assert.equal(!before.equals(after), ['guide', 'balloon'].includes(find.id));
        assert.ok(Math.abs(after.elements[13] - (find.id === 'restorer' ? 1.325 : 0)) < 0.01);
    }
});
