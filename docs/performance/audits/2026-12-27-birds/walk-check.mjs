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
import { waterInView } from "../../../../site/src/environment/water.js";
import { createFurnitureCollisionCheck } from "../../../../site/src/environment/street-furniture.js";
import { readFileSync } from "node:fs";
// Resolve the trial's bare import exactly as in the temporary site build.
const source = readFileSync(
    new URL("flock.mjs", import.meta.url),
    "utf8",
).replace(
    '"three"',
    JSON.stringify(
        import.meta
            .resolve("../../../../site/node_modules/three/build/three.module.js"),
    ),
);
const { makeFlock } = await import(
    "data:text/javascript," + encodeURIComponent(source)
);
let birds;
import { duration, pose } from "./walk.mjs";
const gate = makeFlock(
    { add: (mesh) => (birds = mesh) },
    {
        elapsed: { value: 0 },
        add: () => () => {},
    },
);
stubCanvas();
const world = createWorld(scene);
world.updateMatrixWorld();
const meshes = [];
world.traverseVisible((o) => {
    if (o.isMesh) meshes.push(o);
});
const outside = createCollisionCheck(scene);
const furniture = createFurnitureCollisionCheck(scene);
const camera = createWalkCamera();
const view = new Frustum();
const ray = new Raycaster();
const rad = Math.PI / 180;
console.log(scene.source_sha256);
for (const aspect of [1201 / 650, 16 / 9]) {
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    console.log("aspect", aspect);
    const changes = [];
    const backgrounds = new Map();
    const crossed = new Set();
    let previous;
    for (let i = 0; i <= duration * 60; i++) {
        const t = i / 60;
        const { x, z, bearing, pitch } = pose(t);
        for (const dz of [-0.5, 0, 0.5])
            assert(
                !outside(x, z + dz) && !furniture(x, z + dz),
                JSON.stringify({ x, z, dz }),
            );
        const eye = camera.position.set(x, EYE_HEIGHT, z);
        camera.lookAt(
            eye
                .clone()
                .add(
                    new Vector3(
                        Math.cos(bearing * rad),
                        Math.tan(pitch * rad),
                        Math.sin(bearing * rad),
                    ),
                ),
        );
        camera.updateMatrixWorld();
        view.setFromProjectionMatrix(
            new Matrix4().multiplyMatrices(
                camera.projectionMatrix,
                camera.matrixWorldInverse,
            ),
        );
        gate(view, true);
        const state = [birds.visible, waterInView(camera, view)].join(" ");
        if (state !== previous) {
            changes.push(state);
            console.log(t.toFixed(3), "flock water", state);
        }
        previous = state;
        if (i % 30) continue;
        const hits = {};
        for (let id = 0; id < birds.count; id++) {
            const matrix = new Matrix4();
            birds.getMatrixAt(id, matrix);
            const point = new Vector3()
                .setFromMatrixPosition(matrix)
                .applyAxisAngle(new Vector3(0, 1, 0), -1.7 * t)
                .add(birds.position);
            if (!view.containsPoint(point)) continue;
            assert(birds.visible);
            ray.set(eye, point.clone().sub(eye).normalize());
            const hit = ray.intersectObjects(meshes, false)[0];
            const key = !hit
                ? "sky"
                : hit.distance < eye.distanceTo(point)
                  ? "blocked"
                  : hit.object.name;
            assert(["sky", "National Theatre"].includes(key));
            if (backgrounds.has(id) && backgrounds.get(id) !== key)
                crossed.add(id);
            backgrounds.set(id, key);
            hits[key] = (hits[key] ?? 0) + 1;
        }
        if (birds.visible) console.log(t, hits);
        if (t === 5)
            assert(
                hits.sky && hits["National Theatre"] && backgrounds.size === 12,
            );
    }
    assert.deepEqual(changes, [
        "false false",
        "true false",
        "true true",
        "false true",
    ]);
    assert(crossed.size > 0);
    console.log("Crossing IDs", [...crossed].sort((a, b) => a - b).join(", "));
}
