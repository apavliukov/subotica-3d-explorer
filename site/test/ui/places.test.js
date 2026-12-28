import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../../../build/import/scene.json' with { type: 'json' };
import { createCollisionCheck } from '../../src/world.js';
import { createFurnitureCollisionCheck } from '../../src/environment/street-furniture.js';
import { createPlaceGuide, places } from '../../src/ui/places.js';
import { STRINGS } from '../../src/ui/strings.js';

test('all six captions have a reachable approach and appear once per visit', () => {
    const blocked = createCollisionCheck(data);
    const furniture = createFurnitureCollisionCheck(data);
    const visit = createPlaceGuide();
    assert.equal(places.length, 6);
    assert.equal(visit({ x: 0, z: 120 }), undefined);
    for (const place of places) {
        const approach = Array.from({ length: 32 }, (_, i) => ({
            x: place.x + Math.cos((i * Math.PI) / 16) * (place.radius - 1),
            z: place.z + Math.sin((i * Math.PI) / 16) * (place.radius - 1),
        })).find(({ x, z }) => !blocked(x, z) && !furniture(x, z));
        assert.ok(approach, place.name);
        assert.equal(visit(approach), place);
        assert.equal(visit(approach), undefined);
        assert.equal(createPlaceGuide()(approach), place);
        for (const strings of Object.values(STRINGS)) {
            assert.ok(strings[place.name] && strings[place.note]);
        }
    }
});
