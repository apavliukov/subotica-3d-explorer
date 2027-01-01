import assert from 'node:assert/strict';
import test from 'node:test';
import {
    InstancedMesh,
    Matrix4,
    Mesh,
    MeshBasicMaterial,
    Raycaster,
    Scene,
    Shape,
    Vector2,
    Vector3,
} from 'three';
import data from '../../../build/import/scene.json' with { type: 'json' };
import { addFountains } from '../../src/environment/fountains.js';
import { makeFlock } from '../../src/environment/flock.js';
import { hitsSign } from '../../src/environment/place-sign.js';
import { createSeason } from '../../src/environment/season.js';
import { createSeasonalObstacles, stepAside } from '../../src/environment/seasonal-obstacles.js';
import { bicyclePose, population, pose } from '../../src/environment/square-paths.js';
import { createFurnitureCollisionCheck } from '../../src/environment/street-furniture.js';
import { waterBounds } from '../../src/environment/water.js';
import { hitsFair } from '../../src/environment/winter-fair.js';
import { definitions } from '../../src/finds/index.js';
import { createFlightPath } from '../../src/render/camera-flight.js';
import { OPENING_TARGET } from '../../src/render/walk-view.js';
import { places } from '../../src/ui/places.js';
import { createCollisionCheck, EYE_HEIGHT, polygons } from '../../src/world.js';
import { must } from '../must.js';
import { withoutCanvas } from '../without-canvas.js';

const season = createSeason('winter');
const obstacles = createSeasonalObstacles();
season.subscribe((name) => (name === 'winter' ? obstacles.add(hitsFair) : undefined));
const world = new Scene();
withoutCanvas(() => {
    for (const surface of data.surfaces.filter(({ kind }) => kind === 'fountain')) {
        const shapes = polygons(surface.geometry).map(
            ([outline]) => new Shape(outline.slice(0, -1).map(([x, z]) => new Vector2(x, -z))),
        );
        addFountains(world, surface, shapes, () => new MeshBasicMaterial(), season, obstacles);
    }
});
const tent = must(world.getObjectByName('Blue Fountain winter tent'));
assert.ok(tent instanceof Mesh);
const outside = createCollisionCheck(data);
const furniture = createFurnitureCollisionCheck(data);
const radius = data.player_radius_m;
const blocked = (x, z) =>
    outside(x, z) || furniture(x, z) || hitsSign(x, z, radius) || obstacles.hits(x, z, radius);
const [cos, sin] = [Math.cos((55 * Math.PI) / 180), Math.sin((55 * Math.PI) / 180)];
const at = (along, across) => [
    -40.82 + along * cos - across * sin,
    -58.8 + along * sin + across * cos,
];

test('winter shows the tent and a dry pad, autumn the running fountains', () => {
    const seen = () => world.children.filter((part) => part.visible).map(({ name }) => name);
    const winter = seen();
    assert.ok(
        winter.includes('Blue Fountain winter tent') && winter.includes('New Fountain nozzles'),
    );
    const decorations = ['New Fountain light frames', 'New Fountain swans'];
    assert.ok(decorations.every((name) => winter.includes(name)));
    assert.ok(!winter.some((name) => /(jets|splashes|water|basin|cascades)$/.test(name)));
    assert.equal(waterBounds.length, 0, 'nothing keeps a winter walk drawing');
    season.set('autumn');
    const autumn = seen();
    assert.ok(!autumn.includes('Blue Fountain winter tent'));
    assert.ok(!decorations.some((name) => autumn.includes(name)));
    assert.equal(
        autumn.filter((name) => /(jets|splashes|water|basin|cascades)$/.test(name)).length,
        7,
    );
    assert.equal(waterBounds.length, 4);
    season.set('winter');
    assert.deepEqual(seen(), winter);
    assert.equal(waterBounds.length, 0);
});

test('the tent covers the whole fountain and its faces look outwards', () => {
    world.updateMatrixWorld();
    const point = new Vector3();
    for (const part of world.children) {
        if (!(part instanceof Mesh) || !/^Blue Fountain (basin|water|cascades)$/.test(part.name))
            continue;
        const { position } = part.geometry.attributes;
        for (let i = 0; i < position.count; i++) {
            point.fromBufferAttribute(position, i);
            assert.ok(obstacles.hits(point.x, point.z, 0.001), `${part.name} sticks out`);
        }
    }
    // Rays from all sides meet a front face first, as the camera does.
    const target = new Vector3(-40.82, 0.8, -58.8);
    for (let degrees = 0; degrees < 360; degrees += 5) {
        const turn = (degrees * Math.PI) / 180;
        for (const height of [0.8, 2, 8]) {
            const from = new Vector3(
                target.x + 30 * Math.cos(turn),
                height,
                target.z + 30 * Math.sin(turn),
            );
            const direction = target.clone().sub(from).normalize();
            const [hit] = new Raycaster(from, direction).intersectObject(tent);
            assert.ok(hit?.face && hit.face.normal.dot(direction) < 0, `${degrees}° at ${height}`);
        }
    }
});

test('the tent blocks the way in winter only', () => {
    // Beside the narrow part of the basin the paving is free in autumn.
    const [x, z] = at(8, 3.9);
    assert.ok(blocked(x, z));
    season.set('autumn');
    assert.ok(!blocked(x, z));
    season.set('winter');
    assert.ok(blocked(x, z));
});

test('the swans block the way in winter only', () => {
    const [x, z] = [98.6, -21.2];
    assert.ok(blocked(x, z) && !blocked(98.6, -19.6));
    season.set('autumn');
    assert.ok(!blocked(x, z));
    season.set('winter');
});

test('whoever stands there as winter begins steps out onto paving that leads away', () => {
    const cell = 0.6;
    const key = (i, j) => `${i} ${j}`;
    const open = (i, j) => !blocked(i * cell, j * cell);
    const [si, sj] = data.spawn.map((value) => Math.round(value / cell));
    const reached = new Set([key(si, sj)]);
    const queue = [[si, sj]];
    for (const [i, j] of queue) {
        for (const [a, b] of [
            [i + 1, j],
            [i - 1, j],
            [i, j + 1],
            [i, j - 1],
        ]) {
            if (reached.has(key(a, b)) || Math.hypot(a - si, b - sj) > 240 || !open(a, b)) continue;
            reached.add(key(a, b));
            queue.push([a, b]);
        }
    }
    season.set('autumn');
    const trapped = [];
    for (let along = -15.4; along <= 15.4; along += 1) {
        for (let across = -7.3; across <= 7.3; across += 0.8) {
            const [x, z] = at(along, across);
            if (!blocked(x, z)) trapped.push({ x, z });
        }
    }
    // The swans between the benches.
    for (let x = 95.8; x <= 101; x += 0.4) {
        for (let z = -24; z <= -20; z += 0.4) if (!blocked(x, z)) trapped.push({ x, z });
    }
    season.set('winter');
    let moved = 0;
    for (const start of trapped) {
        const visitor = { ...start };
        if (!blocked(start.x, start.z)) continue;
        assert.equal(stepAside(visitor, blocked), true);
        assert.ok(!blocked(visitor.x, visitor.z));
        assert.ok(Math.hypot(visitor.x - start.x, visitor.z - start.z) < 6);
        const i = Math.round(visitor.x / cell);
        const j = Math.round(visitor.z / cell);
        assert.ok(
            [-1, 0, 1].some((a) => [-1, 0, 1].some((b) => reached.has(key(i + a, j + b)))),
            `shut in at ${visitor.x}, ${visitor.z}`,
        );
        moved++;
    }
    assert.ok(moved > 40);
    const free = { x: data.spawn[0], z: data.spawn[1] };
    assert.equal(stepAside(free, blocked), false);
    assert.deepEqual([free.x, free.z], data.spawn);
});

test('people, riders, finds, signs and the opening flight keep clear of the tent', () => {
    for (let t = 0; t < 400; t += 0.1) {
        for (let i = 0; i < population; i++) {
            const { x, z } = pose(i, t);
            assert.ok(!obstacles.hits(x, z, 0.6), `person ${i} at ${x}, ${z}`);
        }
        for (const i of [0, 1]) {
            const { x, z } = bicyclePose(i, t);
            assert.ok(!obstacles.hits(x, z, 1.2));
        }
    }
    for (const { id, x, z } of definitions) assert.ok(!obstacles.hits(x, z, 1.2), id);
    for (const { name, x, z } of places) assert.ok(!obstacles.hits(x, z, 0.2), name);
    const [x, z] = data.spawn;
    const path = createFlightPath([x, EYE_HEIGHT, z], OPENING_TARGET);
    for (let t = 0; t <= path.duration; t += 0.05) {
        const { position } = path.at(t);
        assert.ok(position.y > 5 || !obstacles.hits(position.x, position.z, 1));
    }
});

test('pigeons land, feed and flee without flying through the tent', () => {
    world.updateMatrixWorld();
    const matrix = new Matrix4();
    const bird = new Vector3();
    const down = new Raycaster();
    const view = { intersectsSphere: () => true };
    for (const [x, z] of [
        [-27.4, -50.2],
        [-30.6, -59.3],
    ]) {
        for (const first of [-1, 1]) {
            const scene = new Scene();
            const flock = makeFlock(scene);
            const birds = scene.children[0];
            assert.ok(birds instanceof InstancedMesh);
            for (let t = -16; t < 32; t += 0.1) {
                // Walk up from alternating sides, and leave in between.
                const turn = Math.floor(t / 8);
                const near = t > 8 && t - turn * 8 < 5;
                const side = turn % 2 ? first : -first;
                flock.show(t, view, false, new Vector3(near ? x + side : 60, 1.65, z));
                for (let i = 0; i < birds.count; i++) {
                    birds.getMatrixAt(i, matrix);
                    bird.setFromMatrixPosition(matrix);
                    if (!obstacles.hits(bird.x, bird.z, 0.3)) continue;
                    down.set(new Vector3(bird.x, 30, bird.z), new Vector3(0, -1, 0));
                    const [roof] = down.intersectObject(tent);
                    const top = roof ? roof.point.y : 1.6;
                    assert.ok(bird.y > top + 0.3, `bird ${i} at ${t}: ${bird.toArray()}`);
                }
            }
        }
    }
});

test('seasonal obstacles come and go one by one', () => {
    const list = createSeasonalObstacles();
    const removeStall = list.add((x) => x === 1);
    const removeTree = list.add((x) => x === 2);
    assert.ok(list.hits(1, 0, 0) && list.hits(2, 0, 0) && !list.hits(3, 0, 0));
    removeStall();
    assert.ok(!list.hits(1, 0, 0) && list.hits(2, 0, 0));
    removeTree();
    assert.ok(!list.hits(2, 0, 0));
});

test('Republic Square has a clear aisle, crossings and terrace access in both seasons', () => {
    function clear(x, z) {
        assert.ok(!blocked(x, z), `${season.value} at ${x}, ${z}`);
    }
    function street(u, distance) {
        const v = distance - 85.8;
        clear(0.9594 * u - 0.282 * v, 0.282 * u + 0.9594 * v);
    }
    for (const name of ['autumn', 'winter']) {
        season.set(name);
        // Footway, house side of the lamps, central aisle and rear service gap.
        for (const d of [2, 8.5, 10.8, 11.8, 12.8, 18.5])
            for (let u = -81; u <= -13; u += 0.2) street(u, d);
        for (const u of [-62, -45, -38, -30, -19])
            for (let d = 0.8; d <= 18.5; d += 0.1) street(u, d);
        for (let d = 0.5; d <= 6; d += 0.1) clear(-52.33 - 0.95 * d, -106.24 + 0.313 * d);
        for (let d = -1; d <= 16; d += 0.1) clear(-51.71 + 0.966 * d, -102.16 + 0.26 * d);
        // Walk to the visitor from the viewpoint, passing west of the last lamp.
        for (let i = 0; i <= 30; i++) {
            clear(2 - i / 15, -80);
            clear(0, -80 + i / 10);
            const angle = (i * Math.PI) / 15;
            for (const [x, z, r] of [
                [0, -77, 1.23],
                [-53, -72, 0.87],
            ])
                clear(x + r * Math.sin(angle), z + r * Math.cos(angle));
        }
    }
});
