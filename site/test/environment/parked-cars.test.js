import assert from 'node:assert/strict';
import test from 'node:test';
import { InstancedMesh, Matrix4, Mesh, Raycaster, Scene, Vector3 } from 'three';
import data from '../../../build/import/scene.json' with { type: 'json' };
import { addParkedCars, parkedCars } from '../../src/environment/parked-cars.js';
import { createFurnitureCollisionCheck } from '../../src/environment/street-furniture.js';
import { bicyclePose, gait, population, pose } from '../../src/environment/square-paths.js';
import { createTourPath } from '../../src/profile/tour.js';
import { createCollisionCheck, movePlayer } from '../../src/world.js';

const scene = new Scene();
const furniture = createFurnitureCollisionCheck(data);
const cars = addParkedCars(scene, data);
const outside = createCollisionCheck(data);
const blocked = (x, z) => outside(x, z) || furniture(x, z) || cars(x, z);
const taken = parkedCars.map(({ bay }) => data.parking_bays[bay]);

/** Bay coordinates of a scene point: across and along the bay. */
function inBay(bay, x, z) {
    const [sin, cos] = [Math.sin(bay.yaw), Math.cos(bay.yaw)];
    const [dx, dz] = [x - bay.x, z - bay.z];
    return [dx * cos - dz * sin, dx * sin + dz * cos];
}

test('every car stands inside its own marked bay, wheels on the ground', () => {
    assert.equal(new Set(taken).size, parkedCars.length);
    const point = new Vector3();
    const matrix = new Matrix4();
    const [paint, fittings] = scene.children;
    let lowest = Infinity;
    for (const mesh of [paint, fittings]) {
        assert.ok(mesh instanceof InstancedMesh);
        assert.equal(mesh.count, parkedCars.length);
        const position = mesh.geometry.getAttribute('position');
        for (const [i, bay] of taken.entries()) {
            mesh.getMatrixAt(i, matrix);
            for (let v = 0; v < position.count; v++) {
                point.fromBufferAttribute(position, v).applyMatrix4(matrix);
                const [across, along] = inBay(bay, point.x, point.z);
                assert.ok(Math.abs(across) < bay.width_m / 2, `${across} m across`);
                assert.ok(Math.abs(along) < bay.length_m / 2, `${along} m along`);
                lowest = Math.min(lowest, point.y);
            }
        }
    }
    assert.ok(Math.abs(lowest) < 0.01, `lowest point at ${lowest} m`);
});

test('nothing dark pokes through the bonnet', () => {
    const [paint, fittings] = scene.children;
    assert.ok(paint instanceof InstancedMesh && fittings instanceof InstancedMesh);
    const down = new Raycaster();
    const height = (mesh, x, z) => {
        down.set(new Vector3(x, 3, z), new Vector3(0, -1, 0));
        return down.intersectObject(new Mesh(mesh.geometry))[0]?.point.y ?? 0;
    };
    for (let z = 1; z < 1.95; z += 0.05)
        for (const x of [-0.4, 0.1, 0.4])
            assert.ok(height(paint, x, z) > height(fittings, x, z), `${x}, ${z}`);
});

test('a walker stops at a car from every open side and is never trapped', () => {
    const turns = Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8);
    for (const bay of taken) {
        assert.ok(cars(bay.x, bay.z));
        let approaches = 0;
        for (const a of turns) {
            const player = { x: bay.x + 4 * Math.cos(a), z: bay.z + 4 * Math.sin(a) };
            // A neighbouring car can stand where this approach begins.
            if (cars(player.x, player.z)) continue;
            approaches++;
            movePlayer(player, bay.x - player.x, bay.z - player.z, cars);
            assert.ok(!cars(player.x, player.z));
            assert.ok(Math.hypot(player.x - bay.x, player.z - bay.z) > 1);
            assert.ok(
                turns.some((b) => !cars(player.x + Math.cos(b) / 2, player.z + Math.sin(b) / 2)),
                `trapped at ${player.x}, ${player.z}`,
            );
        }
        assert.ok(approaches >= 8, `${approaches} open approaches`);
    }
});

test('cars leave the walkers, the cyclists and the profiler route free', () => {
    for (let t = 0; t < 120; t += 0.1) {
        for (let i = 0; i < population; i++) {
            const { x, z } = pose(i, gait(i, t).time);
            assert.ok(!cars(x, z));
        }
        for (const index of [0, 1]) {
            const { x, z } = bicyclePose(index, t);
            assert.ok(!cars(x, z));
        }
    }
    const tour = createTourPath();
    for (let t = 0; t < tour.duration; t += 0.05) {
        const { x, z } = tour.at(t);
        assert.ok(!cars(x, z), `${x}, ${z}`);
    }
});

test('a scene without parking bays has no cars', () => {
    const empty = new Scene();
    const hits = addParkedCars(empty, { player_radius_m: 0.35 });
    assert.equal(empty.children.length, 0);
    assert.ok(!hits(taken[0].x, taken[0].z));
});

test('the taken bays can be reached on foot', () => {
    for (const bay of taken) {
        let free = 0;
        for (let a = 0; a < 2 * Math.PI; a += Math.PI / 16)
            if (!blocked(bay.x + 3.4 * Math.cos(a), bay.z + 3.4 * Math.sin(a))) free++;
        assert.ok(free > 12, `${free} open directions`);
    }
});
