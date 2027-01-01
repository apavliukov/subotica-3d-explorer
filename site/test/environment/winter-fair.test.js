import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, Raycaster, Scene, Vector3 } from 'three';
import data from '../../../build/import/scene.json' with { type: 'json' };
import { createSeason } from '../../src/environment/season.js';
import { createSeasonalObstacles, stepAside } from '../../src/environment/seasonal-obstacles.js';
import { createFurnitureCollisionCheck } from '../../src/environment/street-furniture.js';
import { stalls } from '../../src/environment/winter-fair-layout.js';
import { addWinterFair } from '../../src/environment/winter-fair.js';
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
        const ready = addWinterFair(scene, season, obstacles, () => stepAside(visitor, blocked));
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
        advance();
        await ready;
        assert.equal(scene.children.length, 1);
        const mesh = scene.children[0];
        assert.ok(mesh instanceof Mesh);
        assert.equal(mesh.material, detailMaterial);
        assert.ok(mesh.castShadow && mesh.receiveShadow);
        assert.ok(!blocked(visitor.x, visitor.z));
        let disposed = false;
        mesh.geometry.addEventListener('dispose', () => (disposed = true));
        for (const { number, x, z, height, width, turn } of stalls) {
            assert.ok(obstacles.hits(x, z, 0.01), String(number));
            const ray = new Raycaster(new Vector3(x, 6, z), new Vector3(0, -1, 0));
            const [hit] = ray.intersectObject(mesh);
            assert.ok(
                hit.face && hit.face.normal.y > 0.99 && Math.abs(hit.point.y - height) < 0.001,
            );
            const dx = Math.cos(turn),
                dz = -Math.sin(turn);
            for (const offset of [-0.05, 0.05]) {
                const d = width / 2 + offset;
                assert.equal(obstacles.hits(x + dx * d, z + dz * d, 0.01), offset < 0);
            }
            const person = { x, z };
            assert.ok(stepAside(person, blocked));
            assert.ok(!blocked(person.x, person.z) && Math.hypot(person.x - x, person.z - z) < 3);
        }
        season.set('autumn');
        assert.ok(disposed);
        assert.equal(scene.children.length, 0);
        for (const { x, z } of stalls) assert.ok(!obstacles.hits(x, z, 0.3));
        season.set('winter');
        advance();
        season.set('autumn');
        advance();
        assert.equal(frames.size, 0);
        assert.equal(scene.children.length, 0);
        season.set('winter');
        advance();
        advance();
        assert.equal(scene.children.length, 1);
        assert.notEqual(scene.children[0], mesh);
    });
}
