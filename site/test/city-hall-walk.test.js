import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../build/import/scene.json' with { type: 'json' };
import { createFurnitureCollisionCheck } from '../src/street-furniture.js';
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
    [1, -22.9, -21.3], [-1, -33.3, -73.1],
    [1, -24, -20.5], [-1, -34.4, -73.9],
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
