import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, Scene, Vector3 } from 'three';
import data from '../../../build/import/scene.json' with { type: 'json' };
import { createSeason } from '../../src/environment/season.js';
import { createFurnitureCollisionCheck } from '../../src/environment/street-furniture.js';
import { streetLamps } from '../../src/environment/street-lamps.js';
import { addWinterLights, starLamps } from '../../src/environment/winter-lights.js';
import { createFlightPath } from '../../src/render/camera-flight.js';
import { OPENING_TARGET } from '../../src/render/walk-view.js';
import { createCollisionCheck, EYE_HEIGHT } from '../../src/world.js';
import { must } from '../must.js';

const season = createSeason('winter');
const world = new Scene();
addWinterLights(world, season);

/** @param {string} name */
function named(name) {
    const mesh = must(world.getObjectByName(name));
    assert.ok(mesh instanceof Mesh);
    return mesh;
}
/** @param {string} name @returns {Vector3[]} */
function points(name) {
    const { position } = named(name).geometry.attributes;
    return Array.from({ length: position.count }, (_, i) =>
        new Vector3().fromBufferAttribute(position, i),
    );
}
const overhead = ['Lamp snowflakes', 'Lamp stars', 'Hanging year'];
const all = ['Wire deer', 'Wire deer plates', ...overhead];

test('the decorations come and go with winter', () => {
    const seen = () => world.children.filter(({ visible }) => visible).map(({ name }) => name);
    assert.deepEqual(seen().sort(), [...all].sort());
    season.set('autumn');
    assert.deepEqual(seen(), []);
    season.set('winter');
    assert.equal(seen().length, all.length);
});

test('they shine at night, and only the plates take snow', () => {
    for (const name of ['Wire deer', ...overhead]) {
        const { geometry, material } = named(name);
        const { nightLight } = geometry.attributes;
        assert.ok(
            nightLight.array.some((value) => value > 1),
            name,
        );
        assert.ok(!Array.isArray(material) && material.userData.snowless, name);
    }
    const { material } = named('Wire deer plates');
    assert.ok(!Array.isArray(material) && !material.userData.snowless);
});

test('a visitor cannot walk into the deer or reach what hangs', () => {
    const outside = createCollisionCheck(data);
    // One point in each square of 10 cm is enough.
    const spots = ['Wire deer', 'Wire deer plates']
        .flatMap(points)
        .map(({ x, z }) => `${x.toFixed(1)} ${z.toFixed(1)}`);
    for (const spot of new Set(spots)) {
        const [x, z] = spot.split(' ').map(Number);
        assert.ok(outside(x, z), `a deer at ${spot}`);
    }
    for (const name of overhead)
        for (const { y } of points(name)) assert.ok(y > 2.4, `${name} hangs at ${y}`);
});

test('some lamps carry stars, others a snowflake, most nothing', () => {
    const furniture = createFurnitureCollisionCheck(data);
    const lamps = streetLamps.flatMap(({ places }) => places);
    for (const [x, z] of starLamps) assert.ok(furniture(x, z), `no lamp at ${x}, ${z}`);
    assert.ok(starLamps.length < lamps.length / 4);
    const flakes = points('Lamp snowflakes');
    for (const [x, z] of starLamps)
        assert.ok(flakes.every((point) => Math.hypot(point.x - x, point.z - z) > 5));
});

test('the opening flight keeps clear of them', () => {
    const [x, z] = data.spawn;
    const path = createFlightPath([x, EYE_HEIGHT, z], OPENING_TARGET);
    const solid = all.flatMap(points);
    for (let t = 0; t <= path.duration; t += 0.1) {
        const at = new Vector3().copy(path.at(t).position);
        assert.ok(solid.every((point) => point.distanceTo(at) > 1));
    }
});

test('the year and its net hang in one plane between the trunks', () => {
    const hanging = points('Hanging year');
    const [west, east] = [new Vector3(46.21, 0, -90.3), new Vector3(62.09, 0, -94.04)];
    const across = east
        .clone()
        .sub(west)
        .normalize()
        .cross(new Vector3(0, 1, 0));
    for (const point of hanging) {
        const off = Math.abs(point.clone().sub(west).dot(across));
        assert.ok(off < 0.1, `${off.toFixed(2)} m out of the plane`);
    }
});

test('no two leaves of a deer lie in one place', () => {
    const { position } = named('Wire deer').geometry.attributes;
    // Only the flat leaves are drawn from both sides: a triangle and its mirror. More is a copy.
    const copies = new Map();
    for (let i = 0; i < position.count; i += 3) {
        const corners = [i, i + 1, i + 2].map((j) =>
            [position.getX(j), position.getY(j), position.getZ(j)].map((v) => v.toFixed(4)).join(),
        );
        const key = corners.sort().join(' ');
        copies.set(key, (copies.get(key) ?? 0) + 1);
    }
    const counts = [...copies.values()];
    assert.ok(Math.max(...counts) === 2);
    assert.equal(counts.filter((count) => count === 2).length, 2 * (46 + 16));
});
