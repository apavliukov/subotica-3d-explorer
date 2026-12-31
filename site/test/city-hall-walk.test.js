import assert from 'node:assert/strict';
import test from 'node:test';
import { Group, InstancedMesh, Matrix4, Raycaster, Shape, Vector2, Vector3 } from 'three';

/** @import { Mesh } from 'three' */
import scene from '../../build/import/scene.json' with { type: 'json' };
import {
    addStreetFurniture,
    createFurnitureCollisionCheck,
} from '../src/environment/street-furniture.js';
import { cafeTerrace } from '../src/buildings/hausbrandt.js';
import { squareEdges } from '../src/environment/fountain-square.js';
import { createCollisionCheck, movePlayer, polygons } from '../src/world.js';
import { must } from './must.js';

const outsideWalkable = createCollisionCheck(scene);
const hitsFurniture = createFurnitureCollisionCheck(scene);
const blocked = (x, z) => outsideWalkable(x, z) || hitsFurniture(x, z);

test('the walk starts on free ground', () => {
    assert.deepEqual(scene.spawn, [-28.26, -55.83]);
    const [x, z] = scene.spawn;
    assert.ok(!blocked(x, z));
});

test('south parking bays clear the walls, lamps, benches and tree pits', () => {
    assert.equal(scene.parking_bays.length, 36);
    for (const { x, z, yaw, length_m, width_m } of scene.parking_bays) {
        const sin = Math.sin(yaw);
        const cos = Math.cos(yaw);
        // Sample across the footprint at less than the player clearance.
        for (let i = -12; i <= 12; i++) {
            for (let j = -6; j <= 6; j++) {
                const along = (length_m * i) / 24;
                const across = (width_m * j) / 12;
                assert.ok(
                    !blocked(x + along * sin + across * cos, z + along * cos - across * sin),
                    `obstacle in bay at ${x}, ${z}`,
                );
            }
        }
    }
});

test('P0 walk reaches the north facade twice and can back away', () => {
    const player = { x: -30, z: -61 };
    const bearing = (170 * Math.PI) / 180;
    // Replay four 15-second legs at 4 m/s and 60 Hz.
    // Expected endpoints in metres, rounded from the retained scene.
    for (const [direction, east, south] of [
        [1, -22.9, -21.3],
        [-1, -33.4, -74.3],
        [1, -23.9, -20.6],
        [-1, -34.3, -74.7],
    ]) {
        const step = (direction * 4) / 60;
        for (let frame = 0; frame < 900; frame++) {
            movePlayer(player, step * Math.sin(bearing), -step * Math.cos(bearing), blocked);
        }
        assert.ok(
            Math.hypot(player.x - east, player.z - south) < 0.3,
            `expected a stop near (${east}, ${south}), reached (${player.x}, ${player.z})`,
        );
        assert.ok(!blocked(player.x, player.z));
        if (direction > 0) assert.ok(outsideWalkable(player.x, player.z + 0.1));
    }
});

test('a long southward step stops short of the mapped tower storefront', () => {
    const tower = must(scene.building_parts.find((part) => part.osm_id === 21304031));
    const ring = tower.geometry.coordinates[0];
    const [ax, az] = ring[0],
        [bx, bz] = ring[ring.length - 2];
    const player = { x: (ax + bx) / 2, z: -35 };
    assert.ok(!blocked(player.x, player.z));
    movePlayer(player, 0, 40, blocked);
    const clearance =
        (((az + bz) / 2 - player.z) * Math.abs(bx - ax)) / Math.hypot(bx - ax, bz - az);
    // The last valid position can be up to one movement substep from the buffer.
    assert.ok(clearance >= scene.player_radius_m && clearance <= scene.player_radius_m + 0.15);
    assert.ok(!blocked(player.x, player.z));
    assert.ok(outsideWalkable(player.x, player.z + 0.15));
});

test('open ground and garden paths are traversable in both directions', () => {
    const paths = [
        // Cross between the east bollards and through the clear west turn.
        [
            [102, 33.16],
            [105, 33.16],
        ],
        [
            [-94, -87.83],
            [-91, -87.83],
        ],
        // Blue Fountain, Штросмајерова crossing, school and eastern lawns, west yard.
        [
            [-63, -90.5],
            [-50.1, -72.1],
            [-53.5, -68],
            [-54, -63],
            [-54, -56],
            [-49, -49],
            [-41, -45],
            [-36, -45],
            [-32.2, -46.5],
            [-25, -36.2],
        ],
        [
            [-63, -90.5],
            [-50.1, -72.1],
            [-47, -73],
            [-42, -72],
            [-34, -70],
            [-28, -63],
            [-27, -55],
            [-29, -49],
            [-32.2, -46.5],
            [-25, -36.2],
        ],
        // Tree pits sit three metres outside the lawn along Трг републике.
        [
            [-54, -92.4],
            [-6, -78.3],
        ],
        [
            [-86, -76],
            [-78, -74],
            [-73.5, -66],
            [-73.5, -62],
            [-75, -54],
        ],
        // Both arcs around Ћупови and the three branches of the northern fork.
        [
            [-120.89, -55.59],
            [-101.96, -36.96],
            [-99.08, -38.1],
            [-96, -36.84],
            [-94.9, -33.39],
            [-96.54, -30.56],
            [-78.74, -15.16],
            [-76.57, -24.83],
            [-74.96, -42.97],
            [-82.7, -62],
            [-92.83, -83.38],
        ],
        [
            [-101.96, -36.96],
            [-103.3, -33.82],
            [-102.3, -31.2],
            [-100.14, -29.79],
            [-96.54, -30.56],
        ],
        [
            [-113.02, -14.32],
            [-100.14, -29.79],
        ],
        [
            [-74.96, -42.97],
            [-72.97, -60.05],
            [-69.69, -97.74],
        ],
        [
            [-78.74, -15.16],
            [-80.12, -8.96],
            [-86.61, 1.12],
        ],
        [
            [7, 148.72],
            [-19.02, 114],
            [-67.87, 48.53],
            [-91.78, 17.73],
            [-110.71, 0.77],
            [-125.69, -11.9],
            [-129.6, -13.46],
            [-133.3, -11.6],
            [-149, 0.74],
        ],
        // Follow each marked driveway, then cross both along the cycle track.
        [
            [-37.31, 69.67],
            [-26.66, 61.9],
            [-14, 52.4],
        ],
        [
            [-28.91, 81.44],
            [-18.37, 73.5],
            [-7, 65],
        ],
        [
            [-29.78, 57.74],
            [-26.66, 61.9],
            [-18.37, 73.5],
            [-15.5, 77.4],
        ],
        // School sidewalk between the walls and tree pits, then along the office.
        [
            [29, 45.5],
            [46.4, 68.9],
            [50, 72],
            [77, 51],
        ],
        [
            [2.19, 101.99],
            [7.69, 102.31],
            [9.25, 101.16],
            [40, 78.5],
            [53.1, 67.15],
        ],
        [
            [60.84, 37.49],
            [64, 29],
            [68.5, 18.9],
        ],
        [
            [-75, 49],
            [-60, 49],
        ],
        [
            [0, 41],
            [0, 62],
        ],
        [
            [37.4, 39.04],
            [60.84, 37.49],
            [89.8, 34.6],
            [98, 31.92],
        ],
        [
            [-110, 135],
            [-90, 135],
        ],
        [
            [-12, 76],
            [28.5, 44.6],
            [31.7, 42],
            [37, 39],
            [61, 37.5],
            [90, 34.5],
        ],
        [
            [51, 68],
            [52, 61],
            [61, 37.5],
            [68, 19],
            [76, 3],
        ],
        [
            [28.5, 44.6],
            [46.8, 69],
        ],
    ];
    for (const path of paths) {
        for (const route of [path, path.slice().reverse()]) {
            const player = { x: route[0][0], z: route[0][1] };
            for (const [x, z] of route) {
                movePlayer(player, x - player.x, z - player.z, blocked);
                assert.ok(
                    Math.hypot(player.x - x, player.z - z) < 0.01,
                    `blocked approaching ${x}, ${z}`,
                );
            }
        }
    }
});

test('the Blue Fountain and the study boundary remain solid', () => {
    assert.ok(blocked(-41, -59));
    assert.ok(blocked(-149.9, 0));
});

test('the Blue Fountain basin is symmetric about both axes', () => {
    const basin = must(scene.surfaces.find(({ sources }) => sources.includes('way/470321158')));
    const angle = (55 * Math.PI) / 180;
    const points = basin.geometry.coordinates[0].map(([x, z]) => {
        const [east, south] = [x + 40.82, z + 58.8];
        return [
            east * Math.cos(angle) + south * Math.sin(angle),
            south * Math.cos(angle) - east * Math.sin(angle),
        ];
    });
    for (const [along, across] of points) {
        for (const [u, v] of [
            [-along, across],
            [along, -across],
        ]) {
            // The distance to the outline: rounding may drop a vertex on one side.
            const nearest = Math.min(
                ...points.slice(1).map(([a, b], i) => {
                    const [fromA, fromB] = points[i];
                    const [da, db] = [a - fromA, b - fromB];
                    const t = ((u - fromA) * da + (v - fromB) * db) / (da * da + db * db);
                    const at = Math.min(1, Math.max(0, t));
                    return Math.hypot(u - fromA - at * da, v - fromB - at * db);
                }),
            );
            assert.ok(nearest < 0.04, `${nearest} m to the mirror of ${along}, ${across}`);
        }
    }
});

test('garden beds, benches, lamps and trunks stop the player', () => {
    for (const [x, z] of [
        [-8, 57],
        [78, 26],
        [48, 39.18],
        [42, 42],
        [31.96, 46.28],
    ]) {
        assert.ok(hitsFurniture(x, z));
    }
});

test('the south garden seats leave the paths clear and the new lawns are fenced', () => {
    for (const [x, z] of [
        [48, 39.18],
        [66.57, 39.65],
        [81, 34.62],
    ]) {
        assert.ok(!outsideWalkable(x, z) && hitsFurniture(x, z));
    }
    for (const [x, z] of [
        [51, 32],
        [51, 54],
        [42, 48],
        [69, 52],
    ]) {
        assert.ok(outsideWalkable(x, z), 'inside a fenced lawn');
    }
    for (const [x, z] of [
        [48, 38.34],
        [81, 35.47],
        [53.1, 67.15],
        [69, 59],
    ]) {
        assert.ok(!blocked(x, z), 'clear path, road or office sidewalk');
    }
});

test('the south garden circle has four solid busts and a clear inner circuit', () => {
    for (const [x, z] of [
        [70.05, 30.85],
        [52.3, 43.9],
        [57.49, 32.83],
        [65.54, 42.73],
    ]) {
        assert.ok(hitsFurniture(x, z));
    }
    for (let i = 0; i < 72; i++) {
        const angle = (i * Math.PI) / 36;
        assert.ok(!blocked(60.84 + 4.8 * Math.cos(angle), 37.49 + 4.8 * Math.sin(angle)));
    }
});

test('the garden tree clears the planted toilet roof and the street viewpoint', () => {
    assert.equal(hitsFurniture(-14, 62), false);
    assert.ok(hitsFurniture(-13, 57));
    assert.equal(blocked(-20, 66), false);
});

test('mapped bollards stop movement at the footplate plus player clearance', () => {
    for (const [x, z] of [
        [103.21, 32],
        [103.61, 34.33],
    ]) {
        assert.ok(!outsideWalkable(x, z));
        assert.ok(hitsFurniture(x + scene.player_radius_m + 0.1, z));
        assert.ok(!hitsFurniture(x + scene.player_radius_m + 0.11, z));
    }
});

test('both wings have one lamp arm pointing out towards the square', () => {
    const group = new Group();
    addStreetFurniture(group, scene);
    const lamps = group.getObjectByName('Facade lamps');
    assert.ok(lamps instanceof InstancedMesh);
    assert.equal(lamps.count, 2);
    lamps.geometry.computeBoundingBox();
    const bounds = must(lamps.geometry.boundingBox);
    assert.ok(bounds.min.x < -1 && bounds.max.x < 0.2);
    const pose = new Matrix4();
    for (let i = 0; i < lamps.count; i++) {
        lamps.getMatrixAt(i, pose);
        const arm = new Vector3(-1, 0, 0).transformDirection(pose);
        assert.ok(arm.x < 0 && arm.z < 0);
    }
});

test('the post box and mature trees stand on paving outside the Liberty Square circle', () => {
    const group = new Group();
    addStreetFurniture(group, scene);
    assert.ok(hitsFurniture(40.51, -77.09));
    assert.ok(!blocked(40.51, -76.09));
    const pose = new Matrix4();
    const root = new Vector3();
    let count = 0;
    for (const mesh of group.children) {
        if (!(mesh instanceof InstancedMesh) || mesh.name !== 'Square trees') continue;
        for (let i = 0; i < mesh.count; i++) {
            mesh.getMatrixAt(i, pose);
            root.setFromMatrixPosition(pose);
            if (root.x < 30 || root.z > -70) continue;
            assert.ok(!outsideWalkable(root.x, root.z));
            assert.ok(hitsFurniture(root.x, root.z));
            assert.ok(Math.hypot(root.x - 52, root.z + 61) > 16.57);
            count++;
        }
    }
    assert.equal(count, 7);
});

test('low vegetation and furniture stay inside their walking obstacles', () => {
    const group = new Group();
    addStreetFurniture(group, scene);
    // Allow 1 mm for floating-point transforms at the edges of the bases.
    const inside = createFurnitureCollisionCheck({ ...scene, player_radius_m: 0.001 });
    const matrix = new Matrix4();
    const point = new Vector3();
    for (const name of [
        'City Hall gardens',
        'South garden busts',
        'Jovan Nenad monument',
        'Square trees',
        'Tree pits',
        'Square lamps',
        'Entrance lamps',
        'Road lamps',
        'Facade lamps',
        'Street lamps',
        'Square benches',
        'Street bollards',
        'Post box',
    ]) {
        const meshes = /** @type {Mesh[]} */ (group.children.filter((mesh) => mesh.name === name));
        assert.ok(meshes.length, name);
        for (const mesh of meshes) {
            const positions = mesh.geometry.attributes.position;
            for (let i = 0; i < (mesh.count ?? 1); i++) {
                if (mesh instanceof InstancedMesh) mesh.getMatrixAt(i, matrix);
                else matrix.identity();
                for (let j = 0; j < positions.count; j++) {
                    point.fromBufferAttribute(positions, j).applyMatrix4(matrix);
                    if (name === 'City Hall gardens') assert.ok(point.y < 1);
                    if (point.y < 2) assert.ok(inside(point.x, point.z), name);
                }
            }
        }
    }
});

test('the Jovan Nenad planter is solid and leaves a walkable circuit', () => {
    const x = 70.77,
        z = -36.41;
    assert.ok(hitsFurniture(x, z));
    for (let i = 0; i < 120; i++) {
        const angle = (i * Math.PI) / 60;
        const dx = Math.cos(angle),
            dz = Math.sin(angle);
        assert.ok(hitsFurniture(x + 6.2 * dx, z + 6.2 * dz));
        assert.equal(blocked(x + 7 * dx, z + 7 * dz), false);
    }
});

test('northwest lawns and jug seats block shortcuts while the paved circle stays open', () => {
    for (const [x, z] of [
        [-54, -44],
        [-117, -35],
        [-95, -20],
        [-89, -50],
        [-20, -68],
        [-11, -72],
        [-40, -80],
    ]) {
        assert.ok(outsideWalkable(x, z), `lawn at ${x}, ${z}`);
    }
    assert.ok(!outsideWalkable(-11, -74));
    for (let x = -51; x < 8; x += 0.5) {
        const edge = (-66.8 + 0.282 * x) / 0.9594;
        assert.ok(outsideWalkable(x, edge + 0.5));
        assert.ok(!blocked(x, edge - 0.55));
    }
    assert.ok(hitsFurniture(-99.06, -33.94));
    for (let i = 0; i < 64; i++) {
        const angle = (i * Math.PI) / 32;
        assert.ok(!blocked(-99.06 + 5 * Math.cos(angle), -33.94 + 5 * Math.sin(angle)));
    }
});

test('the peace memorial blocks the full diagonal of its square base', () => {
    const edge = -61.87 + 0.9 / Math.SQRT2 + scene.player_radius_m;
    assert.ok(hitsFurniture(edge - 0.01, -70.41));
    assert.ok(!hitsFurniture(edge + 0.01, -70.41));
});

test('garden details leave the paths and all four fieldwork viewpoints clear', () => {
    const group = new Group();
    addStreetFurniture(group, scene);
    const garden = /** @type {Mesh} */ (group.getObjectByName('Northwest garden'));
    const positions = garden.geometry.attributes.position;
    for (let i = 0; i < positions.count; i += 3) {
        const x = positions.getX(i),
            z = positions.getZ(i);
        assert.ok(blocked(x, z), `detail on paving at ${x}, ${z}`);
    }
    for (const [x, z] of [
        [-109, -20],
        [-104, -31],
        [-104, -34],
        [-96, -36],
    ]) {
        assert.ok(!blocked(x, z), `blocked viewpoint at ${x}, ${z}`);
    }
});

test('the lamp by the southwest path stands on the lawn and leaves the path clear', () => {
    assert.ok(outsideWalkable(-107, -39) && hitsFurniture(-107, -39));
    for (const [x, z] of [
        [-106, -40],
        [-105.5, -40.5],
        [-105, -41],
    ]) {
        assert.ok(!blocked(x, z), `blocked path at ${x}, ${z}`);
    }
});

test('the flower row and the bench by the jugs stay clear of the southwest path mouth', () => {
    const group = new Group();
    addStreetFurniture(group, scene);
    const garden = /** @type {Mesh} */ (group.getObjectByName('Northwest garden'));
    const positions = garden.geometry.attributes.position;
    // The walkable area already leaves room for the player: check the lawn outline.
    const lawns = scene.surfaces
        .filter(({ kind }) => kind === 'grass')
        .flatMap(({ geometry }) => polygons(geometry));
    const offLawn = createCollisionCheck({
        ...scene,
        walkable: { type: 'MultiPolygon', coordinates: lawns },
    });
    for (let i = 0; i < positions.count; i++) {
        const [x, z] = [positions.getX(i), positions.getZ(i)];
        const radius = Math.hypot(x + 99.06, z + 33.94);
        if (radius < 6.5 || radius > 8 || x > -103) continue;
        assert.ok(!offLawn(x, z), `flowers on paving at ${x}, ${z}`);
    }
    // The middle of the mouth, and the spot where the bench end stood.
    for (const [x, z] of [
        [-103.4, -38.3],
        [-102.5, -39.2],
    ]) {
        assert.ok(!blocked(x, z), `blocked path mouth at ${x}, ${z}`);
    }
});

test('black railings follow the north and south lawns and leave the jug approaches open', () => {
    const group = new Group();
    addStreetFurniture(group, scene);
    const posts = /** @type {InstancedMesh} */ (group.getObjectByName('Garden rail posts'));
    const matrix = new Matrix4();
    const positions = [];
    for (let i = 0; i < posts.count; i++) {
        posts.getMatrixAt(i, matrix);
        const { x, z } = new Vector3().setFromMatrixPosition(matrix);
        assert.ok(outsideWalkable(x, z), `post on paving at ${x}, ${z}`);
        assert.ok(Math.hypot(x + 99.06, z + 33.94) > 7, 'open flower border');
        positions.push([x, z]);
    }
    // Follow both closed outlines, including the court arcs and all four returns.
    const banks = scene.surfaces
        .filter((s) => s.kind === 'grass')
        .flatMap((s) => polygons(s.geometry))
        .filter(([ring]) =>
            ring.some(([x, z]) => Math.abs(Math.hypot(x + 40.82, z + 58.8) - 17.5) < 0.01),
        );
    assert.equal(banks.length, 2);
    for (const [ring] of banks) {
        for (let i = 1; i < ring.length; i++) {
            const [x, z] = ring[i - 1];
            const [dx, dz] = [ring[i][0] - x, ring[i][1] - z];
            const steps = Math.ceil(Math.hypot(dx, dz) / 0.25);
            for (let j = 0; j < steps; j++) {
                const a = x + (dx * j) / steps,
                    b = z + (dz * j) / steps;
                assert.ok(
                    positions.some(([u, v]) => Math.hypot(u - a, v - b) < 1.1),
                    `rail gap at ${a}, ${b}`,
                );
            }
        }
    }
    for (const [x, z] of [
        [-103, -14.3],
        [-127, -35.5],
        [-94, -80],
        [-70, -41],
        [-5, -71.1],
        [8.59, -67.1],
        [-52.48, -85.05],
        [-23.3, -58.8],
        [-58.3, -58.8],
        [48, 36.9],
        [48, 39.8],
        [81, 34],
        [81, 36.9],
    ]) {
        assert.ok(
            positions.some(([u, v]) => Math.hypot(x - u, z - v) < 1.5),
            `missing railing near ${x}, ${z}`,
        );
    }
});

test('the two tree rows follow the main front and leave the promenade and parasols clear', () => {
    const group = new Group();
    addStreetFurniture(group, scene);
    const pits = /** @type {InstancedMesh} */ (group.getObjectByName('Tree pits'));
    const rims = Array.from({ length: pits.count }, (_, i) => {
        const m = new Matrix4();
        pits.getMatrixAt(i, m);
        return {
            centre: new Vector3().setFromMatrixPosition(m),
            radius: 0.57 * new Vector3().setFromMatrixScale(m).x,
        };
    });
    const parasols = cafeTerrace(scene).filter((table) => table.parasol);
    const matrix = new Matrix4();
    const front = [];
    let houses = 0,
        lawn = 0;
    for (const mesh of group.children) {
        if (!(mesh instanceof InstancedMesh) || mesh.name !== 'Square trees') continue;
        for (let i = 0; i < mesh.count; i++) {
            mesh.getMatrixAt(i, matrix);
            const { x, z } = new Vector3().setFromMatrixPosition(matrix);
            if (x < -53 || x > 11) continue;
            if (Math.abs(z + 0.731 * x + 49.95) < 0.1) front.push(x);
            else {
                const distance = 85.8 + 0.9594 * z - 0.282 * x;
                if (Math.abs(distance - 4.2) < 0.01) houses++;
                else if (Math.abs(distance - 15.8) < 0.01) lawn++;
                else continue;
                const pit = must(
                    rims.find(({ centre }) => centre.x === x && centre.z === z),
                ).radius;
                assert.ok(pit > 0.78 && pit < 0.87);
                const clearance = pit + scene.player_radius_m;
                assert.ok(hitsFurniture(x + clearance - 0.01, z));
                assert.ok(!hitsFurniture(x + clearance + 0.01, z));
                for (const table of parasols) assert.ok(Math.hypot(x - table.x, z - table.z) > 2.4);
            }
            assert.ok(!outsideWalkable(x, z) && hitsFurniture(x, z));
        }
    }
    assert.equal(front.length, 5);
    assert.equal(houses, 10);
    assert.equal(lawn, 7);
});

test('the lawn stops five metres west of Bíró and leaves the column accessible', () => {
    assert.ok(!blocked(8.5, -68.21));
    assert.ok(outsideWalkable(8.5, -66.5));
    assert.ok(hitsFurniture(9.12, -65.5), 'bench against the rail');
    assert.ok(hitsFurniture(11.1, -65.5), 'city model in front of the bench');
    assert.ok(!blocked(11.1, -67), 'between the model and the column');
    for (let z = -74; z <= -59; z += 0.25) {
        assert.ok(!blocked(10, z), `blocked approach at 10, ${z}`);
    }
    assert.ok(!blocked(0, -77), 'visitor beside the northern rail');
});

test('the monuments and the mayor’s column have walkable paving around solid bases', () => {
    for (const [x, z, radius] of [
        [-78.24, -63.98, 3.65],
        [13.59, -68.21, 0.65],
        [11.7, -68.85, 0.54],
    ]) {
        assert.ok(!outsideWalkable(x, z));
        assert.ok(hitsFurniture(x, z));
        for (let i = 0; i < 32; i++) {
            const angle = (i * Math.PI) / 16;
            const dx = Math.cos(angle),
                dz = Math.sin(angle);
            assert.ok(hitsFurniture(x + radius * dx, z + radius * dz));
            const path = radius + scene.player_radius_m + 0.15;
            assert.ok(!blocked(x + path * dx, z + path * dz));
        }
    }
});

test('the gap between the mayor and his information column stays open', () => {
    for (let z = -70; z <= -67; z += 0.05) assert.ok(!blocked(12.6, z));
});

test('Blue Fountain seats face inward and leave both straight entrances clear', () => {
    const group = new Group();
    addStreetFurniture(group, scene);
    const seats = /** @type {InstancedMesh} */ (group.getObjectByName('Square benches'));
    const matrix = new Matrix4();
    const angle = (55 * Math.PI) / 180;
    const axis = new Vector3(Math.cos(angle), 0, Math.sin(angle));
    const across = new Vector3(-axis.z, 0, axis.x);
    const center = new Vector3(-40.82, 0, -58.8);
    const pairs = new Set();
    for (let i = 0; i < seats.count; i++) {
        seats.getMatrixAt(i, matrix);
        const pos = new Vector3().setFromMatrixPosition(matrix);
        const offset = pos.clone().sub(center);
        if (offset.length() > 20) continue;
        assert.ok(!outsideWalkable(pos.x, pos.z));
        const front = new Vector3(0, 0, 1).transformDirection(matrix);
        const side = offset.dot(across);
        if (Math.abs(offset.dot(axis)) > 17.5) {
            assert.ok(Math.abs(side) > 4 && front.dot(across) * Math.sign(side) < -0.99);
            pairs.add([Math.sign(offset.dot(axis)), Math.sign(side)].join(','));
        } else {
            assert.ok(front.dot(offset.normalize()) < -0.99);
        }
    }
    assert.equal(pairs.size, 4);
});

test('the west turn has no bollards and the park-side sidewalk stays clear', () => {
    for (const [x, z] of [
        [-93.24, -86.33],
        [-92.5, -89.33],
        [-99.98, -93.13],
    ]) {
        assert.ok(!blocked(x, z));
    }
    const player = { x: -115.8, z: -24.5 };
    movePlayer(player, 27.9, 25.1, blocked);
    assert.ok(Math.hypot(player.x + 87.9, player.z - 0.6) < 0.01);
    assert.ok(hitsFurniture(-102.71, -21.43));
    assert.ok(hitsFurniture(-98, -14));
});

test('walk between the garden bollards and around the library to the east boundary', () => {
    for (const [x, z] of [
        [103.21, 32],
        [103.61, 34.33],
        [89, 30],
        [132, 27],
        [142, -5],
        [149.8, 14.5],
    ]) {
        assert.ok(blocked(x, z), `missing obstacle at ${x}, ${z}`);
    }
    const route = [
        [91, 41],
        [96, 37.5],
        [103.4, 33.15],
        [117, 28],
        [129, 24],
        [130, 27],
        [140, 56],
        [130, 27],
        [130, 25],
        [144, 14],
        [149.6, 15],
    ];
    const player = { x: route[0][0], z: route[0][1] };
    for (const [x, z] of [...route, ...route.toReversed()]) {
        movePlayer(player, x - player.x, z - player.z, blocked);
        assert.ok(Math.hypot(player.x - x, player.z - z) < 0.01, `blocked near ${x}, ${z}`);
    }
});

test('New Fountain has one continuous bench and clear paved approaches', () => {
    const seat = must(scene.surfaces.find((surface) => surface.kind === 'seat'));
    assert.equal(seat.geometry.type, 'Polygon');
    assert.equal(seat.material, 'stone');
    assert.deepEqual(seat.sources, ['way/1088742032', 'way/1088742033', 'way/1088742034']);
    for (const [x, z] of [
        [92, -24],
        [98, -25],
        [104, -21],
        [96, -9],
        [79, -12],
        [81, -5],
        [85, 1],
        [92, 6],
        [103, 9],
        [115, 6],
    ]) {
        assert.ok(outsideWalkable(x, z), `solid at ${x}, ${z}`);
    }
    for (const [x, z] of [
        [82.76, -11.49],
        [87.32, -0.52],
        [103.91, 14.67],
        [107.38, 13.57],
    ]) {
        assert.ok(!outsideWalkable(x, z) && hitsFurniture(x, z), 'bench on paving');
    }
    for (let x = 86; x <= 106; x += 0.1) assert.ok(!blocked(x, -17));
    for (let z = -18; z <= -3; z += 0.1) assert.ok(!blocked(85, z));
    for (const [x, z] of [
        [84, -11.5],
        [88.3, -1.5],
        [104, 16],
        [108, 15],
    ]) {
        assert.ok(!blocked(x, z), 'clear in front of seat');
    }
});

test('the middle bench section has a dry floor below the stone rim', () => {
    const seat = must(scene.surfaces.find((surface) => surface.kind === 'seat'));
    const ring = seat.geometry.coordinates[0].slice(0, -1);
    const mesh = squareEdges('seat', [new Shape(ring.map(([x, z]) => new Vector2(x, -z)))]);
    const height = (x, z) => {
        const ray = new Raycaster(new Vector3(x, 1, z), new Vector3(0, -1, 0));
        return ray.intersectObject(mesh)[0].point.y;
    };
    assert.ok(Math.abs(height(98, -25) - 0.075) < 0.001);
    for (const z of [-26.86, -23.65]) {
        assert.ok(Math.abs(height(98, z) - 0.38) < 0.001);
    }
});

test('the snow map sees paving on the old grass and a single brick course under Bíró', () => {
    function covers(material, x, z) {
        return scene.surfaces.some(
            (s) =>
                s.kind === 'plaza' &&
                s.material === material &&
                !createCollisionCheck({ ...scene, walkable: s.geometry })(x, z),
        );
    }
    for (const x of [-44, -31, -11, 5]) {
        const at = (d) => (d - 85.8 + 0.282 * x) / 0.9594;
        assert.ok(covers('asphalt', x, at(17.5)));
        assert.ok(covers('pavers', x, at(15)));
        assert.ok(covers('band', x, at(13.7)));
        assert.ok(covers('band', x, at(3.8)));
    }
    assert.ok(covers('band', 13.59, -68.21));
    assert.ok(!covers('band', 13.59, -68));
});

test('the visitor remains visible from the marked viewpoint past the eastern lamp', () => {
    const solid = createFurnitureCollisionCheck({ ...scene, player_radius_m: 0 });
    for (let i = 0; i <= 100; i++) assert.ok(!solid((2 * i) / 100, -77 - (3 * i) / 100));
});
