import assert from 'node:assert/strict';
import test from 'node:test';
import { InstancedMesh, Matrix4, Mesh, Scene, Triangle, Vector3 } from 'three';
import data from '../../../build/import/scene.json' with { type: 'json' };
import { promenadePoint } from '../../src/environment/promenade.js';
import { addStreetFurniture } from '../../src/environment/street-furniture.js';
import { buildFairBody } from '../../src/environment/winter-fair-bodies.js';
import { fairGarlands, spans } from '../../src/environment/winter-fair-garlands.js';
import { stalls } from '../../src/environment/winter-fair-layout.js';
import { lampStars } from '../../src/environment/winter-tubes.js';
import { starLamps } from '../../src/environment/winter-lights.js';
import { glowMaterial } from '../../src/kit/glow.js';
import { createFlightPath } from '../../src/render/camera-flight.js';
import { OPENING_TARGET } from '../../src/render/walk-view.js';
import { EYE_HEIGHT } from '../../src/world.js';
import { must } from '../must.js';

const scene = new Scene();
addStreetFurniture(scene, data);
const trees = scene.children
    .filter((mesh) => mesh instanceof InstancedMesh)
    .filter((mesh) => mesh.name === 'Square trees');

/** The garlands of some stalls, none for the overhead strings alone. */
function build(dressed = stalls) {
    const garlands = fairGarlands(scene);
    for (const stall of dressed) garlands.dress(stall, buildFairBody(stall).anchors);
    garlands.hang();
    const mesh = must(scene.getObjectByName('Winter fair garlands'));
    assert.ok(mesh instanceof Mesh);
    garlands.remove();
    assert.equal(scene.getObjectByName('Winter fair garlands'), undefined);
    return mesh;
}
function points(mesh) {
    const { position } = mesh.geometry.attributes;
    return Array.from({ length: position.count }, (_, i) =>
        new Vector3().fromBufferAttribute(position, i),
    );
}
const whole = build(),
    overhead = points(build([]));

test('one batch within the budget shares the prepared material and glows steadily', () => {
    assert.equal(whole.material, glowMaterial);
    const { position, nightLight, color } = whole.geometry.attributes;
    assert.ok(position.count / 3 <= 8000, `${position.count / 3} triangles`);
    assert.ok(nightLight.array.some((value) => value > 200));
    // Unlit glass stays pale by day, so the strings show without the glow.
    assert.ok(color.array.some((value) => value > 0.8));
    assert.ok(position.array.every(Number.isFinite));
});

test('everything overhead hangs above 3.7 m, and nothing is near the Holy Trinity', () => {
    for (const { y } of overhead) assert.ok(y > 3.7, `hangs at ${y.toFixed(2)}`);
    for (const { x, z } of points(whole)) assert.ok(Math.hypot(x + 80, z + 56) > 25);
});

test('every string between crowns ends inside a branch of its own trees', () => {
    const pose = new Matrix4(),
        face = new Triangle(),
        near = new Vector3();
    /** Distance from a point to the surface of one tree. */
    function gap(mesh, index, point) {
        mesh.getMatrixAt(index, pose);
        const { position } = mesh.geometry.attributes;
        let least = Infinity;
        for (let i = 0; i < position.count; i += 3) {
            for (const [j, corner] of [face.a, face.b, face.c].entries())
                corner.fromBufferAttribute(position, i + j).applyMatrix4(pose);
            least = Math.min(least, face.closestPointToPoint(point, near).distanceTo(point));
        }
        return least;
    }
    for (const [from, to] of spans) {
        for (const [x, row] of [from, to]) {
            const [px, pz] = promenadePoint(x, row);
            let reached = Infinity;
            for (const mesh of trees) {
                for (let i = 0; i < mesh.count; i++) {
                    mesh.getMatrixAt(i, pose);
                    const { elements: e } = pose;
                    if (Math.hypot(e[12] - px, e[14] - pz) > 0.1) continue;
                    for (const point of overhead)
                        if (Math.hypot(point.x - px, point.z - pz) < 3.5)
                            reached = Math.min(reached, gap(mesh, i, point));
                }
            }
            assert.ok(reached < 0.03, `${x}, ${row} is ${reached} m from a branch`);
        }
    }
});

test('strings clear the lamps, their stars and the opening flight', () => {
    const stars = starLamps
        .flatMap(lampStars)
        .flatMap(([geometry]) => points(new Mesh(geometry)).filter((_, i) => i % 9 === 0));
    // One vertex in nine is within 20 cm of the others.
    const sparse = overhead.filter((_, i) => i % 9 === 0);
    for (const point of sparse) assert.ok(stars.every((star) => star.distanceTo(point) > 0.5));
    const [x, z] = data.spawn;
    const path = createFlightPath([x, EYE_HEIGHT, z], OPENING_TARGET);
    for (let t = 0; t <= path.duration; t += 0.1) {
        const at = new Vector3().copy(path.at(t).position);
        assert.ok(sparse.every((point) => point.distanceTo(at) > 1.2));
    }
});

test('some fronts stay dark', () => {
    const count = (mesh) => mesh.geometry.attributes.position.count;
    const dark = stalls.filter((stall) => count(build([stall])) === overhead.length);
    assert.deepEqual(
        dark.map(({ number }) => number),
        [13, 14],
    );
});
