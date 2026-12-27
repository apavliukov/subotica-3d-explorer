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
import { period, radius, pose } from "./path.mjs";
stubCanvas();
const world = createWorld(scene);
world.updateMatrixWorld();
assert(waterBounds.length > 0);
const meshes = [];
world.traverseVisible((o) => {
    if (o.isMesh) meshes.push(o);
});
const camera = createWalkCamera();
const blocked = createCollisionCheck(scene),
    furniture = createFurnitureCollisionCheck(scene);
const ray = new Raycaster();
function hit(eye, p) {
    ray.set(eye, p.clone().sub(eye).normalize());
    ray.far = eye.distanceTo(p);
    const first = ray.intersectObjects(meshes, false)[0];
    return first ? first.object.name || "unnamed" : "clear";
}
const roads = scene.surfaces
    .filter((s) => s.kind === "road")
    .map((s) =>
        createCollisionCheck(
            { ...scene, walkable: s.geometry },
            { frontage: false },
        ),
    );
const speed = (2 * Math.PI * radius) / period;
console.log(scene.source_sha256, { period, radius, speed });
assert.deepEqual(pose(period), pose(0));
function point(t, along, side, y) {
    const { x, z, bearing } = pose(t);
    const c = Math.cos(bearing),
        s = Math.sin(bearing);
    return new Vector3(x + c * along - s * side, y, z + s * along + c * side);
}
for (let frame = 0; frame < period * 60; frame++) {
    const t = frame / 60;
    const step = point(t, 0, 0, 0).distanceTo(point(t + 1 / 60, 0, 0, 0));
    assert(Math.abs(step - speed / 60) < 1e-6);
    for (const along of [-1, -0.5, 0, 0.5, 1])
        for (const side of [-0.4, 0, 0.4]) {
            const { x, z } = point(t, along, side, 0);
            assert(
                !blocked(x, z) &&
                    !furniture(x, z) &&
                    roads.every((check) => check(x, z)),
                JSON.stringify({ t, x, z }),
            );
        }
}
for (const [x, z, pass] of [
    [68, -10, 12],
    [89, -21.5, 6],
]) {
    const eye = camera.position.set(x, EYE_HEIGHT, z);
    assert(!blocked(x, z) && !furniture(x, z));
    camera.lookAt(point(pass, 0, 0, 0.9));
    camera.updateMatrixWorld();
    console.log({ x, z, pass });
    for (const aspect of [1201 / 650, 1920 / 1080]) {
        camera.aspect = aspect;
        camera.updateProjectionMatrix();
        const view = new Frustum().setFromProjectionMatrix(
            new Matrix4().multiplyMatrices(
                camera.projectionMatrix,
                camera.matrixWorldInverse,
            ),
        );
        let peak = 0;
        for (let i = -60; i <= 60; i++) {
            for (const along of [-1, 1])
                for (const side of [-0.4, 0.4])
                    for (const y of [0, 1.8]) {
                        const p = point(pass + i / 60, along, side, y).project(
                            camera,
                        );
                        peak = Math.max(
                            peak,
                            Math.abs(p.x),
                            Math.abs(p.y),
                            Math.abs(p.z),
                        );
                    }
        }
        assert(!waterInView(camera, view));
        console.log({ aspect, peak, water: waterInView(camera, view) });
        assert(peak < 1);
    }
    for (const dt of [-1, -0.25, 0, 0.25, 1]) {
        const hits = [
            [-0.55, 0.34],
            [0, 1.2],
            [0, 1.65],
            [0.55, 0.34],
        ].map(([a, y]) => hit(eye, point(pass + dt, a, 0, y)));
        console.log(dt, hits);
        const expected =
            pass === 12 || Math.abs(dt) === 1 ? 0 : dt === -0.25 ? 3 : 4;
        assert.deepEqual(
            hits,
            Array(4 - expected)
                .fill("clear")
                .concat(Array(expected).fill("Square lamps")),
        );
    }
}

// Compare the two tyre bottoms (local y = 0) with the rendered surface.
ray.far = 0.5;
for (const offset of [-0.25, 0, 0.25]) {
    for (const hub of [-0.55, 0.55]) {
        ray.set(point(period + offset, hub, 0, 0.25), new Vector3(0, -1, 0));
        const surface = ray.intersectObjects(meshes, false)[0];
        assert(surface);
        assert(Math.abs(surface.point.y) < 1e-6);
        console.log("surface", offset, hub, surface.object.name, surface.point.y);
    }
}
