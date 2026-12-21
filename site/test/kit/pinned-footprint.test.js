import assert from 'node:assert/strict';
import test from 'node:test';
import { pinnedRing, runsAlong, sameRing } from '../../src/kit/pinned-footprint.js';

/** @import { Ring, SceneBuilding } from '../../src/types' */
/** @import { Pin } from '../../src/kit/pinned-footprint.js' */

/** @type {Ring} */
const ring = [
    [0, 0],
    [4, 0],
    [4, 3],
    [0, 0],
];
/** @type {SceneBuilding} */
const building = {
    osm_type: 'way',
    osm_id: 7,
    osm_version: 2,
    ref: 1,
    tags: {},
    selected: true,
    levels: { value: 3, origin: 'osm' },
    height_m: { origin: 'estimated', rule: '9 m fallback', value: 9 },
    geometry: { type: 'Polygon', coordinates: [ring] },
};

test('a pin returns the outer ring while every given field still matches', () => {
    assert.equal(pinnedRing(building, {}), ring);
    assert.equal(
        pinnedRing(building, {
            id: 7,
            version: 2,
            levels: 3,
            height: { origin: 'estimated', rule: '9 m fallback', value: 9 },
        }),
        ring,
    );
});

test('any upstream change to a pinned field drops the model', () => {
    /** @type {Pin[]} */
    const changes = [
        { type: 'relation' },
        { id: 8 },
        { version: 3 },
        { levels: 4 },
        { rings: 2 },
        { height: { value: 9.9 } },
        { height: { origin: 'observed' } },
    ];
    for (const pin of changes) {
        assert.equal(pinnedRing(building, pin), null, JSON.stringify(pin));
    }
    const multi = /** @type {SceneBuilding} */ (
        /** @type {unknown} */ ({
            ...building,
            geometry: { type: 'MultiPolygon', coordinates: [[ring]] },
        })
    );
    assert.equal(pinnedRing(multi, {}), null);
});

test('rings match whole or along a run of vertices', () => {
    assert.ok(
        sameRing(
            ring,
            ring.map((point) => [...point]),
        ),
    );
    assert.ok(!sameRing(ring, ring.slice(1)));
    assert.ok(
        runsAlong(
            ring,
            [
                [4, 0],
                [4, 3],
            ],
            1,
        ),
    );
    assert.ok(
        !runsAlong(
            ring,
            [
                [4, 3],
                [0, 1],
            ],
            2,
        ),
    );
    assert.ok(!runsAlong(ring, [[0, 0]], 4), 'a run past the end does not match');
});
