// These tests fail when a place, a find or a sound is added to the walk without
// what the map page needs to show it. docs/MAP_PAGE.md says what to do then.
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import test from 'node:test';
import data from '../../../build/import/scene.json' with { type: 'json' };
import * as soundscape from '../../src/environment/soundscape.js';
import { definitions } from '../../src/finds/index.js';
import { places } from '../../src/ui/places.js';
import { LANGUAGES, STRINGS } from '../../src/ui/strings.js';

const { SOUND_SOURCES, SAMPLES } = soundscape;
const source = (path) => new URL(`../../src/${path}`, import.meta.url);
const [west, north, east, south] = data.bounds;

test('every place, find and sound has its own point on the plan', () => {
    const points = {
        places,
        finds: definitions,
        sounds: SOUND_SOURCES.map(({ position: [x, , z] }) => ({ x, z })),
    };
    for (const [layer, list] of Object.entries(points)) {
        for (const { x, z } of list)
            assert.ok(x > west && x < east && z > north && z < south, `${layer}: ${x}, ${z}`);
        assert.equal(new Set(list.map(({ x, z }) => `${x} ${z}`)).size, list.length, layer);
    }
});

test('every place, find and sound has a text in each language', () => {
    for (const language of Object.keys(LANGUAGES)) {
        for (const { name, note } of places)
            assert.ok(STRINGS[language][name] && STRINGS[language][note], `${language}.${name}`);
        for (const { name } of SOUND_SOURCES)
            assert.ok(STRINGS[language][name], `${language}.${name}`);
        for (const { id, note } of definitions) assert.ok(note[language], `${language}: ${id}`);
    }
});

test('the finds layer has all finds of src/finds/, with pictures', async () => {
    for (const file of readdirSync(source('finds/'))) {
        for (const value of Object.values(await import(source(`finds/${file}`).href))) {
            if (value?.id && value.build)
                assert.ok(definitions.includes(value), `${file} is not in finds/index.js`);
        }
    }
    for (const { id } of definitions)
        assert.ok(
            existsSync(source(`assets/finds/${id}.webp`)),
            `No picture: run node scripts/find-pictures.mjs ${id}`,
        );
});

test('the sounds layer has all placed sources and recordings', () => {
    for (const [name, value] of Object.entries(soundscape)) {
        for (const item of /** @type {any[]} */ ([value].flat())) {
            if (item?.position && item.maxDistance)
                assert.ok(SOUND_SOURCES.includes(item), `${name} is not in SOUND_SOURCES`);
        }
    }
    const known = [...Object.values(SAMPLES), ...SOUND_SOURCES].map(({ url }) => url);
    for (const file of readdirSync(source('assets/sound/')))
        assert.ok(
            known.some((url) => url?.endsWith(`/${file}`)),
            `${file} is in neither SAMPLES nor SOUND_SOURCES`,
        );
});

test('a sound that belongs to a find is heard where the find stands', () => {
    for (const { name, find, position, refDistance } of SOUND_SOURCES) {
        if (!find) continue;
        const owner = definitions.find(({ id }) => id === find);
        assert.ok(owner, `${name}: no find ${find}`);
        // The map draws both at the find, so the source must be at full level there.
        const apart = Math.hypot(owner.x - position[0], owner.z - position[2]);
        assert.ok(apart < refDistance, `${name} is ${apart} m from its find`);
    }
});
