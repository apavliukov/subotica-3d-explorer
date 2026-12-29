import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { must } from '../must.js';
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
const { hits: hit, light } = addFoodKiosks(scene, data, furniture);
const outside = createCollisionCheck(data);
const blocked = (x, z) => outside(x, z) || hit(x, z);

test('all kiosks stay inside their walking obstacles and on open ground', () => {
    assert.equal(scene.children.length, 4);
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

test('the hatches continue the plane of the City Hall front', () => {
    // East and north corners of City Hall in the reviewed snapshot.
    const [ax, az, bx, bz] = [58, -9.8, 25.1, -53.7];
    const length = Math.hypot(bx - ax, bz - az);
    const [nx, nz] = [-(bz - az) / length, (bx - ax) / length];
    for (const mesh of scene.children.slice(0, 2)) {
        const out = new Vector3(0, 0, 1).applyEuler(mesh.rotation);
        assert.ok(Math.hypot(out.x - nx, out.z - nz) < 1e-6);
        const offset = (mesh.position.x - ax) * nx + (mesh.position.z - az) * nz + 1.3;
        assert.ok(Math.abs(offset) < 0.1, `${offset} m from the plane`);
    }
});

test('gyros is left of pizza from the circle with an open passage between them', () => {
    const gyros = must(scene.getObjectByName('Gyros kiosk'));
    const pizza = must(scene.getObjectByName('Pizza kiosk'));
    assert.ok(gyros.position.x < pizza.position.x);
    for (const mesh of [gyros, pizza]) {
        const toCircle = new Vector3(52, 0, -61).sub(mesh.position);
        assert.ok(toCircle.length() > 16 + kioskRadius);
        assert.ok(new Vector3(0, 0, 1).applyEuler(mesh.rotation).dot(toCircle.normalize()) > 0.99);
    }
    const middle = (gyros.position.x + pizza.position.x) / 2;
    for (let z = -88; z <= -76; z += 0.1) assert.ok(!blocked(middle, z));
    assert.ok(furniture(47, -84) && furniture(61, -84));
});

test('the workers stay inside through their whole movement', () => {
    const point = new Vector3();
    for (const mesh of scene.children) {
        const [worker, shutters] = mesh.children;
        assert.ok(worker instanceof Mesh && shutters instanceof Mesh);
        const closed = shutters.geometry.getAttribute('position');
        for (let v = 0; v < closed.count; v++)
            assert.ok(Math.hypot(closed.getX(v), closed.getZ(v)) < kioskRadius);
        const position = worker.geometry.getAttribute('position');
        for (const angle of [-0.13, 0, 0.13]) {
            worker.rotation.x = angle;
            worker.updateMatrix();
            for (let v = 0; v < position.count; v++) {
                point.fromBufferAttribute(position, v).applyMatrix4(worker.matrix);
                assert.ok(point.y > 0 && point.y < 2.03 && Math.hypot(point.x, point.z) < 1.25);
            }
        }
    }
});

test('the kiosks close at night and open again in the morning', () => {
    for (const time of ['noon', 'golden', 'dusk', 'night', 'noon']) {
        light(time);
        for (const mesh of scene.children) {
            const [worker, shutters] = mesh.children;
            assert.equal(worker.visible, time !== 'night', time);
            assert.equal(shutters.visible, time === 'night', time);
        }
    }
});

test('visitors can walk around the pair on every side', () => {
    const route = [
        [63, -1.5],
        [71, -1.5],
        [71, 9.5],
        [63, 9.5],
        [63, -1.5],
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
    const { hits } = addFoodKiosks(empty, { ...data, source_sha256: 'other' }, furniture);
    assert.equal(hits, furniture);
    assert.equal(empty.children.length, 0);
});
