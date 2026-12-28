import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Mesh, Scene, Vector3 } from 'three';
import { addFoodKiosks, foodKiosks, kioskRadius } from '../../src/environment/food-kiosks.js';
import { createFurnitureCollisionCheck } from '../../src/environment/street-furniture.js';
import { createCollisionCheck, EYE_HEIGHT, movePlayer } from '../../src/world.js';
import { createFlightPath } from '../../src/render/camera-flight.js';
import { OPENING_TARGET } from '../../src/render/walk-view.js';

const data = JSON.parse(
    readFileSync(new URL('../../../build/import/scene.json', import.meta.url), 'utf8'),
);
const scene = new Scene();
const furniture = createFurnitureCollisionCheck(data);
const hit = addFoodKiosks(scene, data, furniture);
const outside = createCollisionCheck(data);
const blocked = (x, z) => outside(x, z) || hit(x, z);

test('both kiosks stay inside their walking obstacles and on open ground', () => {
    assert.equal(scene.children.length, 2);
    const point = new Vector3();
    scene.updateMatrixWorld(true);
    for (const [i, mesh] of scene.children.entries()) {
        assert.ok(mesh instanceof Mesh);
        const { x, z } = foodKiosks[i];
        const position = mesh.geometry.getAttribute('position');
        for (let v = 0; v < position.count; v++) {
            point.fromBufferAttribute(position, v).applyMatrix4(mesh.matrixWorld);
            // The chimney and eaves hang above head height.
            if (point.y < 2.1) assert.ok(Math.hypot(point.x - x, point.z - z) <= kioskRadius);
        }
        assert.ok(hit(x, z));
        for (let a = 0; a < 2 * Math.PI; a += 0.1) {
            const [px, pz] = [x + kioskRadius * Math.cos(a), z + kioskRadius * Math.sin(a)];
            assert.ok(!outside(px, pz) && !furniture(px, pz), `${px}, ${pz}`);
        }
    }
});

test('visitors can walk around the pair on every side', () => {
    const route = [
        [66, -1],
        [72.5, -1],
        [72.5, 9],
        [66, 9],
        [66, -1],
    ];
    const player = { x: route[0][0], z: route[0][1] };
    for (const [x, z] of route) {
        movePlayer(player, x - player.x, z - player.z, blocked);
        assert.ok(Math.hypot(player.x - x, player.z - z) < 0.01, `stopped before ${x}, ${z}`);
    }
    movePlayer(player, 0, foodKiosks[1].z - player.z, blocked);
    movePlayer(player, 6, 0, blocked);
    assert.ok(player.x < foodKiosks[1].x - kioskRadius, 'the kiosk stops a visitor');
});

test('the opening flight passes clear of the kiosks', () => {
    const [x, z] = data.spawn;
    const path = createFlightPath([x, EYE_HEIGHT, z], OPENING_TARGET);
    for (let t = 0; t <= path.duration; t += 0.05) {
        const { position } = path.at(t);
        for (const kiosk of foodKiosks)
            assert.ok(position.y > 5 || Math.hypot(position.x - kiosk.x, position.z - kiosk.z) > 3);
    }
});

test('an unreviewed map snapshot adds nothing', () => {
    const empty = new Scene();
    assert.equal(addFoodKiosks(empty, { ...data, source_sha256: 'other' }, furniture), furniture);
    assert.equal(empty.children.length, 0);
});
