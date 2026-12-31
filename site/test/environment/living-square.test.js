import assert from 'node:assert/strict';
import test from 'node:test';
import { Frustum, InstancedMesh, Matrix4, Mesh, Scene, Vector3 } from 'three';
import data from '../../../build/import/scene.json' with { type: 'json' };
import { createCollisionCheck, EYE_HEIGHT } from '../../src/world.js';
import { createFurnitureCollisionCheck } from '../../src/environment/street-furniture.js';
import { addLivingSquare } from '../../src/environment/living-square.js';
import { createSeason } from '../../src/environment/season.js';
import { bicyclePose, gait, population, pose } from '../../src/environment/square-paths.js';
import { definitions } from '../../src/finds/index.js';
import { must } from '../must.js';
import { foot, walkers } from '../../src/environment/walkers.js';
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
        assert.equal(people.length, 16);
        assert.equal(people.filter(({ x }) => x > 20).length, 8);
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

test('cyclists keep clear of the finds and never pass behind the wedding', () => {
    const wedding = must(definitions.find((find) => find.id === 'wedding'));
    for (let t = 0; t < 120; t += 0.1) {
        for (const index of [0, 1]) {
            const { x, z } = bicyclePose(index, t);
            for (const find of definitions) assert.ok(Math.hypot(x - find.x, z - find.z) > 5);
            assert.ok(z < wedding.z - 5 || x > wedding.x + 60);
        }
    }
});

test('pedestrian variants fill their batches and keep their colours through a stride', () => {
    const scene = new Scene();
    const show = walkers(scene);
    const view = landingView(16 / 9);
    show(0, view, false);
    const [people] = scene.children;
    const clothing = people.getObjectByName('Pedestrian clothing');
    assert.ok(people instanceof InstancedMesh && clothing instanceof InstancedMesh);
    const batches = [people, clothing];
    const colours = batches.map((batch) => batch.instanceColor?.array.slice());
    for (let frame = 1; frame <= 32; frame++) {
        show(frame / 30, view, false);
        for (const [i, batch] of batches.entries()) {
            assert.equal(batch.count, batch.instanceMatrix.count);
            assert.ok(batch.instanceMatrix.array.every(Number.isFinite));
            assert.ok(batch.instanceColor);
            assert.deepEqual(batch.instanceColor.array, colours[i]);
        }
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
            for (let i = 0; i < birds.count; i++) {
                const bird = new Vector3().fromArray(birds.instanceMatrix.array, i * 16 + 12);
                assert.ok(bird.distanceTo(camera) > 2);
            }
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

test('pigeons flush in sequence and settle until the visitor leaves and returns', () => {
    const scene = new Scene();
    const clock = createAnimationClock();
    const life = addLivingSquare(scene, clock);
    const view = landingView(16 / 9);
    const near = new Vector3(-28.5, 1.65, -52);
    const far = new Vector3().fromArray(spawn);
    const flock = scene.getObjectByName('Liberty Square pigeons');
    assert.ok(flock instanceof InstancedMesh);
    const heights = (time, visitor) => {
        clock.elapsed.value = time;
        life.show(view, true, false, visitor);
        return [0, 5, 6].map((i) => flock.instanceMatrix.array[16 * i + 13]);
    };
    const first = heights(0, far);
    assert.ok(first[0] === 0 && first[2] > 5);
    heights(0.3, near);
    const rising = heights(0.5, near);
    assert.ok(rising[0] > 0 && rising[1] === 0);
    assert.deepEqual(heights(7, near), [0, 0, 0]);
    assert.deepEqual(heights(10, near), [0, 0, 0]);
    heights(11, far);
    heights(11.4, near);
    assert.ok(heights(12.4, near)[0] > 1);
});

test('the autumn opening gust moves crowns, drops leaves and leaves the flag attached', () => {
    const scene = new Scene();
    const clock = createAnimationClock();
    const life = addLivingSquare(scene, clock, createSeason('autumn'));
    const view = landingView(16 / 9);
    const eye = new Vector3().fromArray(spawn);
    life.show(view, true, false, eye);
    const crowns = scene.getObjectByName('Autumn crowns');
    const leaves = scene.getObjectByName('Windblown leaves');
    const flag = scene.getObjectByName('City Hall tricolour');
    assert.ok(
        crowns instanceof InstancedMesh && leaves instanceof InstancedMesh && flag instanceof Mesh,
    );
    const before = crowns.instanceMatrix.array.slice();
    const cloth = flag.geometry.attributes.position;
    const rest = cloth.array.slice();
    clock.elapsed.value = 2.5;
    life.show(view, true, false, eye);
    assert.notDeepEqual(crowns.instanceMatrix.array, before);
    assert.ok(leaves.visible && leaves.count > 0);
    assert.notDeepEqual(cloth.array, rest);
    for (let i = 0; i < cloth.count; i++) {
        if (Math.abs(rest[3 * i]) < 1e-6) assert.ok(Math.abs(cloth.getZ(i)) < 1e-6);
    }
    life.show(null, false, false, eye);
    assert.ok(!leaves.visible && !clock.active);
});

test('winter prepares the autumn leaf program without adding leaves or changing the target', () => {
    const scene = new Scene();
    const season = createSeason();
    const life = addLivingSquare(scene, createAnimationClock(), season);
    const camera = createWalkCamera();
    const screen = {};
    const buffer = {};
    let target = screen;
    let compiled;
    let disposed = false;
    const renderer = {
        getRenderTarget: () => target,
        setRenderTarget: (value) => (target = value),
        compile(mesh, view, world) {
            assert.equal(target, buffer);
            assert.equal(view, camera);
            assert.equal(world, scene);
            assert.ok(mesh instanceof InstancedMesh && mesh.instanceColor);
            assert.equal(mesh.parent, null);
            compiled = mesh.material;
            compiled.addEventListener('dispose', onDispose);
        },
    };
    function onDispose() {
        disposed = true;
    }
    life.prepareLeaves(renderer, camera, buffer);
    assert.equal(target, screen);
    assert.ok(compiled);
    try {
        for (let i = 0; i < 2; i++) {
            season.set('autumn');
            const leaves = scene.getObjectByName('Windblown leaves');
            assert.ok(leaves instanceof InstancedMesh);
            assert.equal(leaves.material, compiled);
            life.prepareLeaves(renderer, camera, null);
            season.set('winter');
            assert.equal(disposed, false);
        }
    } finally {
        compiled.removeEventListener('dispose', onDispose);
    }
});

test('falling leaves follow the street lights on every return to autumn', () => {
    for (const initial of ['winter', 'autumn']) {
        const scene = new Scene();
        const season = createSeason(initial);
        const life = addLivingSquare(scene, createAnimationClock(), season);
        for (let visit = 0; visit < 2; visit++) {
            life.light('night');
            season.set('autumn');
            const leaves = scene.getObjectByName('Windblown leaves');
            assert.ok(leaves instanceof InstancedMesh);
            assert.match(leaves.material.customProgramCacheKey(), /night /);
            life.light('noon');
            assert.doesNotMatch(leaves.material.customProgramCacheKey(), /night /);
            season.set('winter');
            assert.equal(scene.getObjectByName('Windblown leaves'), undefined);
        }
    }
});
