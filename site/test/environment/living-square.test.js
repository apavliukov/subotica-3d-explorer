import assert from 'node:assert/strict';
import test from 'node:test';
import { Frustum, InstancedMesh, Matrix4, Scene, Vector3 } from 'three';
import data from '../../../build/import/scene.json' with { type: 'json' };
import { createCollisionCheck, EYE_HEIGHT } from '../../src/world.js';
import { createFurnitureCollisionCheck } from '../../src/environment/street-furniture.js';
import { addLivingSquare } from '../../src/environment/living-square.js';
import { bicyclePose, gait, population, pose } from '../../src/environment/square-paths.js';
import { foot } from '../../src/environment/walkers.js';
import { createAnimationClock } from '../../src/render/animation-clock.js';
import { createWalkCamera, OPENING_TARGET } from '../../src/render/walk-view.js';
import { createFlightPath } from '../../src/render/camera-flight.js';

const spawn = [data.spawn[0], EYE_HEIGHT, data.spawn[1]];
function landingView(aspect, sky = false) {
    const camera = createWalkCamera();
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    camera.position.fromArray(spawn);
    camera.lookAt(...OPENING_TARGET);
    if (sky) {
        camera.position.y = 100;
        camera.rotation.set(Math.PI / 2, 0, 0);
    }
    camera.updateMatrixWorld();
    return new Frustum().setFromProjectionMatrix(
        new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
}

test('two minutes of crossings stay on open paving and clear of each other', () => {
    const outside = createCollisionCheck(data);
    const furniture = createFurnitureCollisionCheck(data);
    for (let step = 0; step < 1200; step++) {
        const t = step / 10;
        const people = Array.from({ length: population }, (_, i) => pose(i, gait(i, t).time));
        for (const index of [0, 1]) {
            const rider = bicyclePose(index, t);
            for (const d of [-0.55, 0.55]) {
                const x = rider.x + d * Math.cos(rider.bearing),
                    z = rider.z + d * Math.sin(rider.bearing);
                assert.ok(!outside(x, z) && !furniture(x, z));
            }
            people.push(rider);
        }
        for (const [i, { x, z }] of people.entries()) {
            assert.ok(!outside(x, z) && !furniture(x, z));
            for (const other of people.slice(i + 1))
                assert.ok(Math.hypot(x - other.x, z - other.z) > 0.85);
        }
    }
    for (let i = 0; i < 4; i++) {
        const { cadence, offset } = gait(i, 0);
        const t = -offset;
        const first = foot(i, (t + 0.1) / cadence, -1);
        const last = foot(i, (t + 0.5) / cadence, -1);
        assert.ok(Math.hypot(first.x - last.x, first.z - last.z) < 1e-8);
        assert.equal(last.lift, 0);
    }
});

test('both groups enter the first view on portrait and landscape screens', () => {
    for (const aspect of [390 / 844, 16 / 9]) {
        const view = landingView(aspect);
        for (let i = 0; i < 4; i++) {
            const { x, z } = pose(i, 0);
            assert.ok(view.containsPoint(new Vector3(x, 0.9, z)));
        }
    }
});

test('welcome warms actors, replay and skip restore the crossing, map and pause sleep', () => {
    const scene = new Scene();
    const clock = createAnimationClock();
    const life = addLivingSquare(scene, clock);
    const view = landingView(16 / 9);
    life.show(view, false, true);
    const [people, birds] = scene.children;
    assert.ok(people instanceof InstancedMesh && birds instanceof InstancedMesh);
    assert.ok(people.visible && birds.visible);
    assert.equal(birds.count, 12);
    assert.ok(!clock.active && !people.castShadow && !birds.castShadow);
    const initial = people.instanceMatrix.array.slice();
    const path = createFlightPath(spawn, OPENING_TARGET);
    for (const steps of [30, 200]) {
        life.reset(path.duration);
        for (let j = 0; j < steps; j++) {
            clock.advance(0.1);
            life.show(view, true, false);
            const camera = path.at((j + 1) / 10).position;
            assert.ok(birds.position.distanceTo(camera) > 5);
        }
        life.reset();
        life.show(view, false, false);
        assert.deepEqual(people.instanceMatrix.array, initial);
        assert.equal(scene.children.filter((o) => o.name === 'Square cyclist').length, 2);
        assert.ok(!clock.active);
    }
    life.show(view, true, false);
    assert.ok(clock.active);
    clock.advance(0.1);
    life.show(view, true, false);
    assert.notDeepEqual(people.instanceMatrix.array, initial);
    life.show(null, true, false);
    assert.ok(!clock.active && !people.visible && !birds.visible);
    life.show(view, true, false);
    assert.ok(clock.active);
    life.show(landingView(16 / 9, true), true, false);
    assert.ok(!clock.active);
});
