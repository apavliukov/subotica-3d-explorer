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
    waterBounds,
    waterInView,
} from "../../../../site/src/environment/water.js";
import { createFurnitureCollisionCheck } from "../../../../site/src/environment/street-furniture.js";
stubCanvas();
const world = createWorld(scene);
world.updateMatrixWorld();
const meshes = [];
world.traverseVisible((o) => {
    if (o.isMesh) meshes.push(o);
});
const camera = createWalkCamera();
camera.aspect = 16 / 9;
camera.updateProjectionMatrix();
const eye = camera.position.set(78, EYE_HEIGHT, -18);
assert(!createCollisionCheck(scene)(eye.x, eye.z));
assert(!createFurnitureCollisionCheck(scene)(eye.x, eye.z));
console.log(
    scene.source_sha256,
    eye.toArray(),
    waterBounds.map((b) => b.center.toArray()),
);
const ray = new Raycaster();
const rad = Math.PI / 180;
function direction(a, p) {
    return new Vector3(
        Math.cos(a * rad),
        Math.tan(p * rad),
        Math.sin(a * rad),
    ).normalize();
}
const flock = new Sphere(
    eye.clone().addScaledVector(direction(-20, 26), 29),
    5,
);
const view = new Frustum();
function aim(a, p) {
    camera.lookAt(eye.clone().add(direction(a, p)));
    camera.updateMatrixWorld();
    view.setFromProjectionMatrix(
        new Matrix4().multiplyMatrices(
            camera.projectionMatrix,
            camera.matrixWorldInverse,
        ),
    );
}
assert.equal(waterBounds.length, 5);
const jets = world.getObjectByName("New Fountain jets");
const positions = jets.geometry.attributes.position;
let jet;
for (let i = 0; i < positions.count; i += 3) {
    const point = new Vector3();
    for (let j = 0; j < 3; j++)
        point.add(new Vector3().fromBufferAttribute(positions, i + j));
    point.divideScalar(3).applyMatrix4(jets.matrixWorld);
    if (point.y < 0.5) continue;
    ray.set(eye, point.clone().sub(eye).normalize());
    if (ray.intersectObjects(meshes, false)[0]?.object === jets) {
        jet = point;
        break;
    }
}
assert(jet);
console.log(
    "Jet sample",
    jet.toArray(),
    "Flock centre",
    flock.center.toArray(),
);
for (const p of [22, 26, 32]) {
    ray.set(eye, direction(-20, p));
    const hit = ray.intersectObjects(meshes, false)[0];
    if (p === 32) assert(!hit);
    else {
        assert.equal(hit.object.name, "National Theatre");
        assert(hit.distance > 34);
    }
    console.log(
        "Elevation",
        p,
        hit?.object.name ?? "sky",
        hit?.distance.toFixed(2) ?? "-",
    );
}
console.log("bearing pitch water flock minimumPlaneMetres");
for (const [a, p, wet, inside] of [
    [-5, 15, true, true],
    [-60, 26, false, true],
    [72, 15, true, false],
    [160, 15, false, false],
]) {
    aim(a, p);
    assert.equal(waterInView(camera, view), wet);
    assert.equal(view.containsPoint(jet), wet);
    assert.equal(view.intersectsSphere(flock), inside);
    const margin = Math.min(
        ...view.planes.map((plane) => plane.distanceToPoint(flock.center)),
    );
    assert(inside ? margin > flock.radius : margin < -flock.radius);
    console.log(a, p, wet, inside, margin.toFixed(2));
}
