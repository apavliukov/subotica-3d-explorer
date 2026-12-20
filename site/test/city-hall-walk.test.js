import assert from 'node:assert/strict';
import test from 'node:test';
import { Group, Matrix4, Vector3 } from 'three';
import scene from '../../build/import/scene.json' with { type: 'json' };
import { addStreetFurniture, createFurnitureCollisionCheck } from '../src/street-furniture.js';
import { createCollisionCheck, movePlayer } from '../src/world.js';

const outsideWalkable = createCollisionCheck(scene);
const hitsFurniture = createFurnitureCollisionCheck(scene);
const blocked = (x, z) => outsideWalkable(x, z) || hitsFurniture(x, z);

test('P0 walk reaches the north facade twice and can back away', () => {
  assert.deepEqual(scene.spawn, [-30, -61]);
  const [x, z] = scene.spawn;
  const player = { x, z };
  const bearing = 170 * Math.PI / 180;
  // Replay four 15-second legs at 4 m/s and 60 Hz.
  // Expected endpoints in metres, rounded from the retained scene.
  for (const [direction, east, south] of [
    [1, -22.9, -21.3], [-1, -33.4, -80.3],
    [1, -23, -21.2], [-1, -33.4, -80.3],
  ]) {
    const step = direction * 4 / 60;
    for (let frame = 0; frame < 900; frame++) {
      movePlayer(player, step * Math.sin(bearing), -step * Math.cos(bearing), blocked);
    }
    assert.ok(Math.hypot(player.x - east, player.z - south) < 0.3,
      `expected a stop near (${east}, ${south}), reached (${player.x}, ${player.z})`);
    assert.ok(!blocked(player.x, player.z));
    if (direction > 0) assert.ok(outsideWalkable(player.x, player.z + 0.1));
  }
});

test('a long southward step stops short of the mapped tower storefront', () => {
  const tower = scene.building_parts.find(part => part.osm_id === 21304031);
  const ring = tower.geometry.coordinates[0];
  const [ax, az] = ring[0], [bx, bz] = ring.at(-2);
  const player = { x: (ax + bx) / 2, z: -35 };
  assert.ok(!blocked(player.x, player.z));
  movePlayer(player, 0, 40, blocked);
  const clearance = ((az + bz) / 2 - player.z) * Math.abs(bx - ax) / Math.hypot(bx - ax, bz - az);
  // The last valid position can be up to one movement substep from the buffer.
  assert.ok(clearance >= scene.player_radius_m && clearance <= scene.player_radius_m + 0.15);
  assert.ok(!blocked(player.x, player.z));
  assert.ok(outsideWalkable(player.x, player.z + 0.15));
});

test('open ground and garden paths are traversable in both directions', () => {
  const paths = [
    // Cross between the mapped pairs of bollards.
    [[102, 33.16], [105, 33.16]],
    [[-94, -87.83], [-91, -87.83]],
    // Blue Fountain, Штросмајерова crossing, school and eastern lawns, west yard.
    [[-26, -73], [-54, -73], [-54, -44], [-28, -44]],
    [[-75, 49], [-60, 49]],
    [[0, 41], [0, 62]],
    [[51, 32], [51, 54]],
    [[-110, 135], [-90, 135]],
    [[-12, 76], [28.5, 44.6], [31.7, 42], [37, 39], [61, 37.5], [90, 34.5]],
    [[51, 68], [52, 61], [61, 37.5], [68, 19], [76, 3]],
    [[28.5, 44.6], [46.8, 69]],
  ];
  for (const path of paths) {
    for (const route of [path, path.slice().reverse()]) {
      const player = { x: route[0][0], z: route[0][1] };
      for (const [x, z] of route) {
        movePlayer(player, x - player.x, z - player.z, blocked);
        assert.ok(Math.hypot(player.x - x, player.z - z) < 0.01, `blocked approaching ${x}, ${z}`);
      }
    }
  }
});

test('the Blue Fountain and the study boundary remain solid', () => {
  assert.ok(blocked(-41, -59));
  assert.ok(blocked(-149.9, 0));
});

test('garden beds, benches, lamps and trunks stop the player', () => {
  for (const [x, z] of [[-8, 57], [78, 26], [48, 41.4], [42, 42], [31.96, 46.28]]) {
    assert.ok(hitsFurniture(x, z));
  }
});

test('the garden tree clears the planted toilet roof and the street viewpoint', () => {
  assert.equal(hitsFurniture(-14, 62), false);
  assert.ok(hitsFurniture(-13, 57));
  assert.equal(blocked(-20, 66), false);
});

test('mapped bollards stop movement at the footplate plus player clearance', () => {
  for (const [x, z] of [[103.21, 32], [103.61, 34.33], [-93.24, -86.33],
    [-92.5, -89.33], [-99.98, -93.13]]) {
    assert.ok(!outsideWalkable(x, z));
    assert.ok(hitsFurniture(x + scene.player_radius_m + 0.10, z));
    assert.ok(!hitsFurniture(x + scene.player_radius_m + 0.11, z));
  }
});

test('low vegetation and furniture stay inside their walking obstacles', () => {
  const group = new Group();
  addStreetFurniture(group, scene);
  // Allow 1 mm for floating-point transforms at the edges of the bases.
  const inside = createFurnitureCollisionCheck({ ...scene, player_radius_m: 0.001 });
  const matrix = new Matrix4();
  const point = new Vector3();
  for (const name of ['City Hall gardens', 'Jovan Nenad monument', 'Square trees',
    'Square lamps', 'Square benches', 'Street bollards']) {
    const meshes = group.children.filter(mesh => mesh.name === name);
    assert.ok(meshes.length, name);
    for (const mesh of meshes) {
      const positions = mesh.geometry.attributes.position;
      for (let i = 0; i < (mesh.count ?? 1); i++) {
        if (mesh.isInstancedMesh) mesh.getMatrixAt(i, matrix);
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
  const x = 70.77, z = -36.41;
  assert.ok(hitsFurniture(x, z));
  for (let i = 0; i < 120; i++) {
    const angle = i * Math.PI / 60;
    const dx = Math.cos(angle), dz = Math.sin(angle);
    assert.ok(hitsFurniture(x + 6.2 * dx, z + 6.2 * dz));
    assert.equal(blocked(x + 7 * dx, z + 7 * dz), false);
  }
});
