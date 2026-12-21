import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../../build/import/scene.json' with { type: 'json' };
import { streetWindows } from '../../src/kit/facade-relief.js';
import { createCollisionCheck } from '../../src/world.js';
import { must } from '../must.js';

const blocked = createCollisionCheck(scene, { frontage: true });
// First directed edge in the retained ring and visible bay counts along the street.
/** @type {[id: number, first: number, bays: number[], defaultBays?: number, rows?: number][]} */
const fronts = [
    // Штросмајерова (batch E)
    [77894266, 2, [2]],
    [77894252, 13, [3, 3, 3]],
    [77894311, 4, [3, 4, 3]],
    [77894291, 9, [3, 1]],
    [77894340, 5, [4]],
    [77894366, 2, [3, 1]],
    [77894386, 9, [5]],
    // Аге Мамужића (batch H)
    [77810070, 0, [2]],
    [77810092, 0, [5]],
    [77810146, 0, [3]],
    [77810090, 0, [2]],
    // Браће Радића (batch I). Last column counts bays at the default 1 m.
    [77810171, 4, [2], 1],
    [79401090, 3, [3], 3],
    [79130418, 7, [4], 4],
    [79469504, 0, [7]],
    [77810190, 20, [6], 2],
    [1029437605, 3, [4], 3],
    [77810150, 8, [1], 1],
    // Димитрија Туцовића (batch J). Number 3 has a short step between walls.
    [77685155, 0, [10]],
    [77685066, 4, [6, 0, 1]],
    [77685227, 0, [1]],
    [77685192, 4, [2]],
    // Трг цара Јована Ненада (batch K)
    [77765204, 7, [1, 1], 2],
    [77765212, 8, [1, 3], 4],
    [77765207, 11, [2], 2],
    [77765211, 7, [1, 1, 0, 1], 2],
    [77765206, 8, [1, 0, 0, 4, 1, 1], 5],
    [77765208, 8, [4, 0, 1, 1], 6, 2],
    [77685235, 5, [8], 7],
];

for (const [id, first, bays, defaultBays = 0, rows = 3] of fronts) {
    const building = must(scene.buildings.find((b) => b.osm_type === 'way' && b.osm_id === id));
    test(`way/${id} has windows only on its reviewed street segments`, () => {
        const [ring] = building.geometry.coordinates;
        const { position } = must(streetWindows(building, blocked)).attributes;
        const counts = bays.map(() => 0);
        for (let i = 0; i < position.count; i++) {
            const edge = bays.findIndex((_, j) => {
                const [x, z] = ring[first + j],
                    [a, b] = ring[first + j + 1];
                const dx = a - x,
                    dz = b - z,
                    length = Math.hypot(dx, dz);
                const u = position.getX(i) - x,
                    v = position.getZ(i) - z;
                const along = (u * dx + v * dz) / length;
                const depth = (v * dx - u * dz) / length;
                return along > 0 && along < length && depth > 0 && depth < 0.1;
            });
            assert.ok(edge >= 0, 'window vertex outside street relief');
            counts[edge]++;
        }
        // Four rectangles per window and six vertices per rectangle.
        assert.deepEqual(
            counts,
            bays.map((n) => n * rows * 4 * 6),
        );
        for (const change of [
            { osm_version: building.osm_version + 1 },
            { osm_type: 'relation' },
        ]) {
            const fallback = streetWindows({ ...building, ...change }, blocked);
            assert.equal(fallback?.attributes.position.count ?? 0, defaultBays * 3 * 4 * 6);
        }
        assert.equal(
            streetWindows(building, () => true),
            null,
        );
    });
}

for (const id of [77810078, 77810140, 79130420, 1015962587]) {
    test(`way/${id} has no frontage facing mapped pavement`, () => {
        const building = must(scene.buildings.find((b) => b.osm_type === 'way' && b.osm_id === id));
        assert.equal(streetWindows(building, blocked), null);
    });
}
