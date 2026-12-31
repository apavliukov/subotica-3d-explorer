import assert from 'node:assert/strict';
import test from 'node:test';
import { Color, Raycaster, Vector3 } from 'three';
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

test('east shops, upper panels and bow follow the survey across the bend', () => {
    const facade = must(createCityHallFacade(block));
    const ring = block.geometry.coordinates[0];
    const bend = Math.hypot(16.16, 21.52);
    const colors = facade.geometry.attributes.color;
    function sample(station, y, shade) {
        const edge = station < bend ? 11 : 12;
        const [x, z] = ring[edge];
        const [u, v] = ring[edge + 1];
        const along = new Vector3(u - x, 0, v - z).normalize();
        const inward = new Vector3(along.z, 0, -along.x);
        const origin = new Vector3(x, y, z)
            .addScaledVector(along, station - (edge === 11 ? 0 : bend))
            .addScaledVector(inward, -2);
        const hit = must(new Raycaster(origin, inward, 0, 2).intersectObject(facade)[0]);
        assert.equal(
            new Color().fromBufferAttribute(colors, must(hit.face).a).getHex(),
            new Color(shade).getHex(),
            'station ' + station + ' at ' + y,
        );
        return 2 - hit.distance;
    }
    const grey = '#58575a';
    for (const s of [2, 8, 12, 36, 40, 45]) sample(s, 4.3, grey);
    for (const s of [17, 24, 26.85, 27, 31, 48]) sample(s, 4.3, masonry.archStone);
    for (const s of [2, 17, 26.85, 27, 31, 40, 45]) {
        sample(s, 4.76, grey);
        sample(s, 8.5, masonry.civicWall);
        sample(s, 11.94, s > 14 && s < 34 ? masonry.stone : grey);
    }
    for (const s of [5.46, 20.04, 28.56, 38.03, 46.97]) sample(s, 8.5, grey);
    sample(17.5, 1, masonry.shadow);
    sample(24.6, 1, masonry.glass);
    for (const y of [6, 10]) {
        for (const s of [17.5, 22.4, 24.6, 26.75, 31.7, 36.4]) sample(s, y, masonry.glass);
        sample(50.7, y, y === 6 ? masonry.glass : masonry.copper);
    }
    assert.ok(sample(51.1, 6, masonry.glass) > 1.25);
    sample(50.9, 2, masonry.shadow);
    assert.equal(facade.geometry.groups.length, 0);
    assert.ok(facade.geometry.attributes.position.count / 3 <= 7860 + 2100);
});

test('the east wall requires both surveyed edges', () => {
    for (const index of [11, 12, 13]) {
        const changed = structuredClone(block);
        changed.geometry.coordinates[0][index][0] += 0.1;
        assert.equal(createCityHallFacade(changed), null);
    }
});
