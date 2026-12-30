import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, Scene, Vector3 } from 'three';
import data from '../../../build/import/scene.json' with { type: 'json' };
import { createSeason } from '../../src/environment/season.js';
import { createSeasonalObstacles, stepAside } from '../../src/environment/seasonal-obstacles.js';
import { bicyclePose, population, pose } from '../../src/environment/square-paths.js';
import { addWinterDecorations } from '../../src/environment/winter-decorations.js';
import { definitions } from '../../src/finds/index.js';
import { places } from '../../src/ui/places.js';
import { createCollisionCheck } from '../../src/world.js';

const season = createSeason('autumn');
const obstacles = createSeasonalObstacles();
const scene = new Scene();
addWinterDecorations(scene, season, obstacles);
const outside = createCollisionCheck(data);
const blocked = (x, z) => outside(x, z) || obstacles.hits(x, z, data.player_radius_m);

test('the fir moves a visitor clear and leaves a passage to the theatre', () => {
    const visitor = { x: 91, z: -54.6 };
    for (const name of ['autumn', 'winter', 'autumn', 'winter']) {
        season.set(name);
        assert.equal(scene.children.length, 4);
        assert.ok(scene.children.every((mesh) => mesh.visible === (name === 'winter')));
        assert.equal(blocked(visitor.x, visitor.z), name === 'winter');
        assert.equal(obstacles.hits(94.7, -54.6, 0.2), name === 'winter');
    }
    assert.ok(stepAside(visitor, blocked));
    assert.ok(!blocked(visitor.x, visitor.z));
    for (let x = 80; x <= 97; x += 0.1) assert.ok(!blocked(x, -49), String(x));
});

test('the sleigh and Santa stay inside the closed lawn', () => {
    const point = new Vector3();
    for (const mesh of scene.children) {
        if (!(mesh instanceof Mesh) || mesh.name.startsWith('Theatre')) continue;
        const positions = mesh.geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            point.fromBufferAttribute(positions, i);
            assert.ok(outside(point.x, point.z), point.toArray().join(','));
        }
    }
});

test('the fence leaves fixed routes and points of interest clear', () => {
    season.set('winter');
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
});
