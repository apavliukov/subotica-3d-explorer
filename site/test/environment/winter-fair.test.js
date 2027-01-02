import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, Raycaster, Scene, Vector3 } from 'three';
import data from '../../../build/import/scene.json' with { type: 'json' };
import { createSeason } from '../../src/environment/season.js';
import { createSeasonalObstacles, stepAside } from '../../src/environment/seasonal-obstacles.js';
import { createFurnitureCollisionCheck } from '../../src/environment/street-furniture.js';
import { stalls } from '../../src/environment/winter-fair-layout.js';
import { addWinterFair, hitsFair } from '../../src/environment/winter-fair.js';
import { detailMaterial } from '../../src/kit/detail-mesh.js';
import { createCollisionCheck } from '../../src/world.js';

for (const start of ['winter', 'autumn']) {
    test(`fair from ${start} batches roofs, clears the visitor and releases each winter`, async (t) => {
        const frames = new Map();
        let id = 0;
        const { requestAnimationFrame, cancelAnimationFrame } = globalThis;
        t.after(() => {
            Object.assign(globalThis, { requestAnimationFrame, cancelAnimationFrame });
        });
        globalThis.requestAnimationFrame = (callback) => {
            frames.set(++id, callback);
            return id;
        };
        globalThis.cancelAnimationFrame = (key) => frames.delete(key);
        function advance() {
            const callbacks = [...frames.values()];
            frames.clear();
            for (const callback of callbacks) callback();
        }
        const scene = new Scene(),
            season = createSeason(start),
            obstacles = createSeasonalObstacles();
        const outside = createCollisionCheck(data),
            furniture = createFurnitureCollisionCheck(data);
        const blocked = (x, z) =>
            outside(x, z) || furniture(x, z) || obstacles.hits(x, z, data.player_radius_m);
        const visitor = { x: stalls[0].x, z: stalls[0].z };
        const displays = new Map();
        let reported = 0;
        const ready = addWinterFair(
            scene,
            season,
            obstacles,
            () => {
                reported = scene.children.length;
                stepAside(visitor, blocked);
            },
            (stall, anchors) => displays.set(stall.number, anchors),
        );
        if (start === 'autumn') {
            await ready;
            assert.equal(frames.size, 0);
            season.set('winter');
        }
        assert.deepEqual(
            stalls.map((s) => s.number),
            [1, 9, 13, 14, 16, 20, 22, 23, 25, 29],
        );
        advance();
        assert.equal(scene.children.length, 0);
        assert.equal(displays.size, 1);
        for (let i = 0; i < stalls.length; i++) advance();
        assert.equal(displays.size, stalls.length);
        assert.equal(displays.get(13).goods[1], 0.09);
        assert.equal(scene.children.length, 1);
        // The caller redraws when the fair reports itself, so the strings must be up by then.
        assert.equal(reported, 0);
        advance();
        assert.equal(reported, 2);
        await ready;
        assert.deepEqual(
            scene.children.map(({ name }) => name),
            ['Winter fair garlands', 'Winter fair'],
        );
        const [strings, mesh] = scene.children;
        assert.ok(strings instanceof Mesh);
        assert.ok(mesh instanceof Mesh);
        assert.equal(mesh.material, detailMaterial);
        assert.ok(mesh.castShadow && mesh.receiveShadow);
        assert.ok(!blocked(visitor.x, visitor.z));
        const disposed = new Set();
        for (const part of [mesh, strings])
            part.geometry.addEventListener('dispose', () => disposed.add(part));
        for (const { number, x, z, height } of stalls) {
            assert.ok(obstacles.hits(x, z, 0.01), String(number));
            const ray = new Raycaster(new Vector3(x, 6, z), new Vector3(0, -1, 0));
            const [hit] = ray.intersectObject(mesh);
            assert.ok(hit.face && hit.face.normal.y > 0 && Math.abs(hit.point.y - height) < 0.02);
            const person = { x, z };
            assert.ok(stepAside(person, blocked));
            assert.ok(!blocked(person.x, person.z) && Math.hypot(person.x - x, person.z - z) < 3);
        }
        season.set('autumn');
        assert.equal(disposed.size, 2);
        assert.equal(scene.children.length, 0);
        for (const { x, z } of stalls) assert.ok(!obstacles.hits(x, z, 0.3));
        season.set('winter');
        advance();
        season.set('autumn');
        advance();
        assert.equal(frames.size, 0);
        assert.equal(scene.children.length, 0);
        // Leaving between the strings and the merge cancels both.
        season.set('winter');
        for (let i = 0; i <= stalls.length; i++) advance();
        assert.equal(scene.children.length, 1);
        season.set('autumn');
        advance();
        assert.equal(scene.children.length, 0);
        season.set('winter');
        for (let i = 0; i <= stalls.length + 1; i++) advance();
        assert.equal(scene.children.length, 2);
        assert.ok(!scene.children.includes(mesh) && !scene.children.includes(strings));
    });
}

test('body projections stop walkers once, with space beside them and under high lids', () => {
    for (const { body, width, depth, turn, x, z } of stalls) {
        function hits(u, v, radius = 0.01) {
            return hitsFair(
                x + u * Math.cos(turn) + v * Math.sin(turn),
                z - u * Math.sin(turn) + v * Math.cos(turn),
                radius,
            );
        }
        const w = width / 2,
            d = depth / 2;
        const reach = { log: 0.52, tent: 0.25, plank: 0.38, trailer: 0.21 }[body] ?? 0;
        assert.ok(hits(0, d + reach - 0.02));
        assert.ok(hits(0, d + reach + 0.29, 0.3));
        assert.ok(!hits(0, d + reach + 0.31, 0.3));
        if (body === 'log') {
            assert.ok(hits(w + 0.05, -d));
            assert.ok(!hits(w - 0.1, d + 0.4));
        }
        if (body === 'plank') {
            assert.ok(hits(w + 0.38, d - 0.48));
            assert.ok(!hits(w + 0.38, -0.3));
        }
        if (body === 'trailer') {
            assert.ok(hits(w + 1.13, 0));
            assert.ok(!hits(w + 1, 0.6));
            assert.ok(!hits(0, d + 0.8));
        }
    }
});

test('the lawn row leaves 1.6 m behind it and typical fronts are 7.5 m apart', () => {
    for (const { x, z, depth, number } of stalls) {
        const centre = z * 0.9594 - x * 0.282 + 85.8;
        const lawn = number >= 18;
        const back = centre + ((lawn ? 1 : -1) * depth) / 2;
        assert.ok(Math.abs(back - (lawn ? 19 - 1.6 : 5.1)) < 0.01);
        if (depth === 2.4) {
            const front = centre + ((lawn ? -1 : 1) * depth) / 2;
            assert.ok(Math.abs(front - (lawn ? 15 : 7.5)) < 0.01);
        }
    }
});
