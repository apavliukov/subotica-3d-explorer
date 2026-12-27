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
import { waterInView } from "../../../../site/src/environment/water.js";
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
const group = meshes.find((m) => m.name === "Square trees" && m.count === 18);
const {
    attributes: { position },
} = group.geometry;
const trees = [];
for (let i = 4; i < 10; i++) {
    const m = new Matrix4();
    group.getMatrixAt(i, m);
    m.premultiply(group.matrixWorld);
    const points = Array.from({ length: position.count }, (_, j) =>
        new Vector3().fromBufferAttribute(position, j).applyMatrix4(m),
    );
    const bounds = new Sphere().setFromPoints(points);
    bounds.radius += 0.04;
    trees.push({ points, bounds });
}
const eye = camera.position.set(29, EYE_HEIGHT, 42);
assert(!createCollisionCheck(scene)(eye.x, eye.z));
assert(!createFurnitureCollisionCheck(scene)(eye.x, eye.z));
console.log(scene.source_sha256, eye.toArray());
function aim(sign) {
    camera.lookAt(29 + sign * 10, 6, 42 + sign * 14);
    camera.updateMatrixWorld();
    const view = new Frustum().setFromProjectionMatrix(
        new Matrix4().multiplyMatrices(
            camera.projectionMatrix,
            camera.matrixWorldInverse,
        ),
    );
    const visible = trees.filter((t) => view.intersectsSphere(t.bounds)).length;
    assert(!waterInView(camera, view));
    assert.equal(visible, sign > 0 ? 6 : 0);
    console.log("Dry view", sign, "visible bounds", visible);
}
// Bend in world X above the lower trunk. All instances start at rest.
function bend(point, frame) {
    const p = point.clone();
    p.x +=
        0.04 *
        Math.sin((2 * Math.PI * frame) / 120) *
        Math.min(1, Math.max(0, (p.y - 2) / 5.5)) ** 2;
    return p;
}
function mask(frame, w, h) {
    const pixels = new Set();
    for (const { points } of trees) {
        const v = points.map((point) => {
            const p = bend(point, frame);
            p.project(camera);
            assert(Math.abs(p.z) < 1);
            return [((1 + p.x) * w) / 2, ((1 - p.y) * h) / 2];
        });
        for (let i = 0; i < v.length; i += 3) {
            const tri = v.slice(i, i + 3);
            const ys = tri.map((p) => p[1]);
            for (
                let y = Math.max(0, Math.ceil(Math.min(...ys) - 0.5));
                y < h && y + 0.5 < Math.max(...ys);
                y++
            ) {
                const xs = [];
                tri.forEach(([a, b], j) => {
                    const [c, d] = tri[(j + 1) % 3];
                    if (b > y + 0.5 !== d > y + 0.5)
                        xs.push(a + ((c - a) * (y + 0.5 - b)) / (d - b));
                });
                for (
                    let x = Math.max(0, Math.ceil(Math.min(...xs) - 0.5));
                    x < w && x + 0.5 < Math.max(...xs);
                    x++
                )
                    pixels.add(y * w + x);
            }
        }
    }
    return pixels;
}
for (const [w, h] of [
    [1201, 650],
    [1920, 1080],
]) {
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    aim(-1);
    aim(1);
    const rest = mask(0, w, h);
    assert.deepEqual(mask(120, w, h), rest);
    let a = mask(119, w, h),
        b = rest,
        peak = 0,
        flashes = 0,
        changes = 0;
    const probes = [];
    for (let frame = 0; frame < 120; frame++) {
        const c = mask(frame + 1, w, h);
        const delta = b.symmetricDifference(c);
        changes += delta.size;
        peak = Math.max(peak, delta.size);
        for (const pixel of delta) {
            if (a.has(pixel) === c.has(pixel)) {
                flashes++;
                probes.push([pixel, b.has(pixel) ? frame : frame + 1]);
            }
        }
        a = b;
        b = c;
    }
    // Test the occupied phase against everything except the six rest poses.
    const ray = new Raycaster();
    let confirmed = 0;
    for (const [pixel, frame] of probes) {
        ray.setFromCamera(
            {
                x: (2 * ((pixel % w) + 0.5)) / w - 1,
                y: 1 - (2 * (Math.floor(pixel / w) + 0.5)) / h,
            },
            camera,
        );
        const hit = ray
            .intersectObjects(meshes, false)
            .find(
                (h) =>
                    h.object !== group ||
                    h.instanceId < 4 ||
                    h.instanceId >= 10,
            );
        const point = new Vector3();
        if (
            trees.some(({ points }) => {
                const v = points.map((p) => bend(p, frame));
                for (let i = 0; i < v.length; i += 3) {
                    if (
                        ray.ray.intersectTriangle(
                            v[i],
                            v[i + 1],
                            v[i + 2],
                            true,
                            point,
                        ) &&
                        (!hit || eye.distanceTo(point) < hit.distance)
                    )
                        return true;
                }
                return false;
            })
        )
            confirmed++;
    }
    console.log({
        w,
        h,
        rest: rest.size,
        changes,
        peak,
        flashes,

        confirmed,
    });
}
