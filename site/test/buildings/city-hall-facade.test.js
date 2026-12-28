import assert from 'node:assert/strict';
import test from 'node:test';
import { Color } from 'three';
import scene from '../../../build/import/scene.json' with { type: 'json' };
import { createCityHallFacade, createTowerGeometry } from '../../src/buildings/city-hall-facade.js';
import { masonry } from '../../src/kit/materials.js';
import { must } from '../must.js';

const block = must(scene.building_parts.find((p) => p.osm_id === 21304032));
const tower = must(scene.building_parts.find((p) => p.osm_id === 21304031));

// Count separate glass openings by their left jamb in local wall coordinates.
// The window bank emits its glass seven centimetres in front of the wall.
/**
 * @param {readonly number[]} start
 * @param {readonly number[]} end
 */
function windows(geometry, start, end, height) {
    const [x, z] = start;
    const [u, v] = end;
    const { color, position } = geometry.attributes;
    const glass = new Color(masonry.glass).getHex();
    const length = Math.hypot(u - x, v - z);
    const dx = (u - x) / length,
        dz = (v - z) / length;
    const jambs = new Set();
    for (let i = 0; i < position.count; i += 3) {
        if (
            Math.abs(position.getY(i) - height) > 0.001 ||
            new Color().fromBufferAttribute(color, i).getHex() !== glass
        )
            continue;
        const east = position.getX(i) - x,
            south = position.getZ(i) - z;
        const along = east * dx + south * dz;
        if (along > 0 && along < length && Math.abs(south * dx - east * dz - 0.07) < 0.001)
            jambs.add(along);
    }
    return jambs.size;
}

test('both upper storeys follow the entrance, rounded bays and exposed shaft', () => {
    const facade = must(createCityHallFacade(block)).geometry;
    const shaft = must(createTowerGeometry(tower));
    const ring = block.geometry.coordinates[0];
    const corners = tower.geometry.coordinates[0];
    for (const sill of [5.14, 9.16]) {
        for (const [edge, panes] of [
            [14, 2],
            [16, 1],
            [17, 1],
            [23, 3],
            [24, 2],
            [25, 3],
            [27, 2],
            [30, 1],
            [31, 1],
            [33, 2],
        ]) {
            assert.equal(
                windows(facade, ring[edge], ring[edge + 1], sill),
                panes,
                `edge ${edge} at ${sill}`,
            );
        }
        assert.equal(windows(shaft, corners[3], corners[4], sill), 2);
        assert.equal(windows(shaft, corners[2], corners[3], sill), 0);
    }
});

test('a changed rounded corner invalidates the pinned facade', () => {
    const changed = structuredClone(block);
    changed.geometry.coordinates[0][17][0] += 0.1;
    assert.equal(createCityHallFacade(changed), null);
});

test('all four dials follow Belgrade time through summer and winter', () => {
    /** @type {(date: Date) => void} */
    let setTime = (date) => assert.fail(String(date));
    const shaft = must(
        createTowerGeometry(tower, (update) => {
            setTime = update;
        }),
    );
    const position = shaft.attributes.position;
    // Midnight in Subotica in both seasons.
    setTime(new Date('2026-12-20T23:00:00Z'));
    const midnight = position.array.slice(-144);
    setTime(new Date('2026-06-20T22:00:00Z'));
    assert.deepEqual(position.array.slice(-144), midnight);
    setTime(new Date('2026-06-21T01:30:00Z'));
    for (let face = 0; face < 4; face++) {
        const start = position.count - 48 + face * 12;
        // The minute hand points down and the hour hand has passed three.
        assert.ok(Math.abs(position.getY(start + 2) - 49.91) < 0.001);
        assert.ok(position.getY(start + 8) < 51);
    }
});
