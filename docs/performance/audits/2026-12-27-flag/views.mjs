import assert from "node:assert/strict";
import scene from "../../../../site/public/scene.json" with { type: "json" };
import { createWalkCamera } from "../../../../site/src/render/walk-view.js";
import { stubCanvas } from "../../../../site/scripts/canvas-stub.mjs";
import {
    Frustum,
    Matrix4,
    Raycaster,
    Sphere,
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
const lamps = meshes.find((m) => m.name === "Square lamps" && m.count === 3);
const matrix = new Matrix4();
lamps.getMatrixAt(1, matrix);
const anchor = new Vector3().setFromMatrixPosition(
    matrix.premultiply(lamps.matrixWorld),
);
assert.deepEqual(anchor.toArray(), [42, 0, 42]);
assert(!meshes.some((m) => /flag|banner/i.test(m.name)));
console.log(scene.source_sha256, anchor.toArray());
const blocked = createCollisionCheck(scene);
const furniture = createFurnitureCollisionCheck(scene);
// Synthetic cloth extends east from the post. Allow 12 cm of lateral travel.
const center = anchor.clone().add(new Vector3(0.68, 2.6, 0));
const bounds = new Sphere(center, Math.hypot(0.6, 0.35, 0.12));
const ray = new Raycaster();
for (const [x, z] of [
    [45, 38],
    [48, 12],
]) {
    const eye = camera.position.set(x, EYE_HEIGHT, z);
    assert(!blocked(x, z) && !furniture(x, z));
    const samples = [];
    for (const dz of [-0.12, 0, 0.12]) {
        for (const dx of [-0.6, 0, 0.6]) {
            for (const dy of [-0.35, 0, 0.35]) {
                const p = center.clone().add(new Vector3(dx, dy, dz));
                ray.set(eye, p.clone().sub(eye).normalize());
                ray.far = eye.distanceTo(p);
                assert.equal(ray.intersectObjects(meshes, false).length, 0);
                if (!dz) samples.push(p);
            }
        }
    }
    for (const [w, h] of [
        [1201, 650],
        [1920, 1080],
    ]) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        for (const exit of [false, true]) {
            camera.lookAt(exit ? new Vector3(x + 10, 2.6, z + 8) : center);
            camera.updateMatrixWorld();
            const view = new Frustum().setFromProjectionMatrix(
                new Matrix4().multiplyMatrices(
                    camera.projectionMatrix,
                    camera.matrixWorldInverse,
                ),
            );
            console.log({
                x,
                z,
                w,
                h,
                exit,
                water: waterInView(camera, view),
                flag: view.intersectsSphere(bounds),
            });
            assert(!waterInView(camera, view));
            assert.equal(view.intersectsSphere(bounds), !exit);
            if (exit) continue;
            assert(
                view.planes.every(
                    (p) => p.distanceToPoint(center) > bounds.radius,
                ),
            );
            const projected = samples.map((p) => p.clone().project(camera));
            const span = (axis, size) => {
                const a = projected.map((p) => p[axis]);
                return (((Math.max(...a) - Math.min(...a)) * size) / 2).toFixed(
                    1,
                );
            };
            console.log("Rest span", span("x", w), span("y", h));
        }
    }
}
