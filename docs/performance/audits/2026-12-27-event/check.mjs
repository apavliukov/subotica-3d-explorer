import { count, duration, leaf } from "./leaves.mjs";
import assert from "node:assert/strict";
import scene from "../../../../site/public/scene.json" with { type: "json" };
import { createWalkCamera } from "../../../../site/src/render/walk-view.js";
import { stubCanvas } from "../../../../site/scripts/canvas-stub.mjs";
import {
    Frustum,
    Matrix4,
    Raycaster,
    Vector3,
} from "../../../../site/node_modules/three/build/three.module.js";
import {
    createWorld,
    EYE_HEIGHT,
    createCollisionCheck,
} from "../../../../site/src/world.js";
import {
    waterInView,
    waterBounds,
} from "../../../../site/src/environment/water.js";
import { createFurnitureCollisionCheck } from "../../../../site/src/environment/street-furniture.js";
stubCanvas();
const world = createWorld(scene);
world.updateMatrixWorld();
assert(waterBounds.length > 0);
const meshes = [];
world.traverseVisible((o) => {
    if (o.isMesh) meshes.push(o);
});
const camera = createWalkCamera();
const eye = camera.position.set(45, EYE_HEIGHT, 38);
assert(!createCollisionCheck(scene)(eye.x, eye.z));
assert(!createFurnitureCollisionCheck(scene)(eye.x, eye.z));
const ray = new Raycaster();
const samples = [];
let rays = 0;
console.log(scene.source_sha256, eye.toArray(), duration);
for (let i = 0; i < count; i++) {
    assert.equal(leaf(i, -0.01), null);
    assert.equal(leaf(i, duration), null);
    for (let frame = 0; frame < duration * 60; frame++) {
        const pose = leaf(i, frame / 60);
        if (!pose?.scale) continue;
        const p = new Vector3(pose.x, pose.y, pose.z);
        samples.push(p);
        if (frame % 10) continue;
        rays++;
        ray.set(eye, p.clone().sub(eye).normalize());
        ray.far = eye.distanceTo(p);
        assert.equal(ray.intersectObjects(meshes, false).length, 0);
    }
}
console.log("Centers", samples.length, "rays", rays);
for (const [w, h] of [[1201, 650], [1920, 1080]]) {
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    for (const exit of [false, true]) {
        camera.lookAt(exit ? new Vector3(55, 2.6, 46) : new Vector3(43, 1.5, 41.8));
        camera.updateMatrixWorld();
        const view = new Frustum().setFromProjectionMatrix(
            new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
        );
        assert(!waterInView(camera, view));
        const margins = samples.map(p => Math.min(...view.planes.map(q => q.distanceToPoint(p))));
        const clearance = exit ? -Math.max(...margins) : Math.min(...margins);
        console.log({ w, h, exit, clearance });
        assert(clearance > 0.08);
    }
}
