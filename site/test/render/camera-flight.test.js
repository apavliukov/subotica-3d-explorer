import assert from 'node:assert/strict';
import test from 'node:test';
import { Box3, Group, InstancedMesh, Matrix4, PerspectiveCamera, Vector3 } from 'three';
import scene from '../../../build/import/scene.json' with { type: 'json' };
import {
    CHIME_LEAD,
    createCameraFlight,
    createFlightPath,
    fogAt,
} from '../../src/render/camera-flight.js';
import { monumentObstacle } from '../../src/environment/jovan-nenad.js';
import { addStreetFurniture } from '../../src/environment/street-furniture.js';
import { squareBreeze } from '../../src/environment/square-breeze.js';
import { createSeason } from '../../src/environment/season.js';
import { OPENING_TARGET } from '../../src/render/walk-view.js';
import { CITY_HALL, EYE_HEIGHT, polygons } from '../../src/world.js';

const spawn = [scene.spawn[0], EYE_HEIGHT, scene.spawn[1]];
const spawnTarget = OPENING_TARGET;
const path = createFlightPath(spawn, spawnTarget);
const STEP = 1 / 30;

function samples() {
    const list = [];
    for (let t = 0; t <= path.duration + 1e-9; t += STEP) list.push(path.at(t).position);
    return list;
}

function inside(ring, x, z) {
    let hit = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, zi] = ring[i];
        const [xj, zj] = ring[j];
        if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) hit = !hit;
    }
    return hit;
}

// Highest point of each footprint, with room for roofs above the eaves.
// City Hall's ridges reach 22 m; the tower and spire 76 m.
const TOWER = 21304031;
function topOf(feature) {
    if (feature.osm_id === TOWER) return 78;
    if (feature.osm_id === CITY_HALL) return 24;
    return (feature.height_m?.value ?? 9) + 7;
}
const footprints = [...scene.buildings, ...scene.building_parts].flatMap((feature) =>
    polygons(feature.geometry).map(([outline]) => ({ outline, top: topOf(feature) })),
);

// Street furniture taller than a person, as rendered: trees, lamps,
// parasols and the monument. Benches, bollards and rails stay below 1 m.
function tallFurniture() {
    const group = new Group();
    addStreetFurniture(group, scene);
    squareBreeze(group, createSeason('autumn'));
    const obstacles = [];
    const matrix = new Matrix4();
    const at = new Vector3();
    group.traverse((object) => {
        if (!(object instanceof InstancedMesh) || !/trees|lamps|parasols|crowns/i.test(object.name))
            return;
        const box = new Box3().setFromBufferAttribute(object.geometry.attributes.position);
        const reach = Math.max(-box.min.x, box.max.x, -box.min.z, box.max.z);
        for (let i = 0; i < object.count; i++) {
            object.getMatrixAt(i, matrix);
            at.setFromMatrixPosition(matrix);
            // Measure the rendered instance, including the different tree heights.
            const size = new Vector3().setFromMatrixScale(matrix);
            obstacles.push({ x: at.x, z: at.z, reach: reach * size.x, top: box.max.y * size.y });
        }
    });
    const [x, z, limit] = monumentObstacle(0);
    obstacles.push({ x, z, reach: Math.sqrt(limit), top: 8.2 });
    assert.ok(obstacles.length > 50, 'street furniture found');
    return obstacles;
}
const furniture = tallFurniture();
const ring = Array.from({ length: 8 }, (_, i) => [
    Math.cos((i * Math.PI) / 4),
    Math.sin((i * Math.PI) / 4),
]);

test('the flight lands exactly on the spawn and its reset view', () => {
    const end = path.at(path.duration);
    assert.ok(end.position.distanceTo(new Vector3(...spawn)) < 1e-9);
    assert.ok(end.target.distanceTo(new Vector3(...spawnTarget)) < 1e-9);
    assert.ok(path.duration >= 15 && path.duration <= 20, `${path.duration} s`);
});

test('the flight keeps clear of buildings, trees and the paving', () => {
    for (const point of samples()) {
        const where = `at ${point
            .toArray()
            .map((v) => v.toFixed(1))
            .join(', ')}`;
        assert.ok(point.y >= EYE_HEIGHT - 1e-9, `under the paving ${where}`);
        for (const { outline, top } of footprints) {
            const over = [[0, 0], ...ring.map(([dx, dz]) => [3 * dx, 3 * dz])].some(([dx, dz]) =>
                inside(outline, point.x + dx, point.z + dz),
            );
            assert.ok(!over || point.y > top + 3, `inside a building ${where}`);
        }
        for (const { x, z, reach, top } of furniture) {
            const clear = Math.hypot(point.x - x, point.z - z) > reach + 1.5 || point.y > top + 2;
            assert.ok(clear, `in a tree, lamp or monument ${where}`);
        }
    }
});

test('the flight moves smoothly, without jumps or stops on the way', () => {
    const points = samples();
    /** @type {number | null} */
    let previous = null;
    for (let i = 1; i < points.length; i++) {
        const speed = points[i].distanceTo(points[i - 1]) / STEP;
        assert.ok(speed < 45, `${speed.toFixed(1)} m/s at ${(i * STEP).toFixed(2)} s`);
        if (previous !== null) {
            const change = Math.abs(speed - previous) / STEP;
            assert.ok(change < 40, `${change.toFixed(1)} m/s² at ${(i * STEP).toFixed(2)} s`);
        }
        const t = i * STEP;
        if (t > 1 && t < path.duration - 1) assert.ok(speed > 0.5, `stalls at ${t.toFixed(2)} s`);
        previous = speed;
    }
});

test('fog thins with height and matches the walk at street level', () => {
    assert.deepEqual(fogAt(EYE_HEIGHT), { near: 120, far: 390 });
    const high = fogAt(110);
    assert.ok(high.far > 1000);
});

test('the flight feature chimes once, lands and can be skipped', () => {
    const camera = new PerspectiveCamera();
    const events = [];
    const flight = createCameraFlight(camera, path, {
        onEnd: () => events.push('end'),
        onChime: () => events.push('chime'),
    });
    flight.update(4);
    flight.update(4 + path.duration - CHIME_LEAD);
    flight.update(4 + path.duration + 1);
    flight.update(4 + path.duration + 2);
    assert.deepEqual(events, ['chime', 'end']);
    assert.ok(flight.done);
    assert.ok(camera.position.distanceTo(new Vector3(...spawn)) < 1e-9);

    const skipped = createCameraFlight(new PerspectiveCamera(), path, {
        onEnd: () => events.push('skip'),
    });
    skipped.update(0);
    skipped.skip();
    skipped.skip();
    assert.deepEqual(events.at(-1), 'skip');
    assert.equal(events.filter((e) => e === 'skip').length, 1);
});

test('the flight widens the lens in the air and restores the walking lens', () => {
    const camera = new PerspectiveCamera(72, 1, 0.15, 620);
    const flight = createCameraFlight(camera, path);
    assert.ok(camera.far > 620 && camera.near >= 0.15);
    flight.skip();
    assert.equal(camera.near, 0.15);
    assert.equal(camera.far, 620);
});
