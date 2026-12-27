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
import { duration, pose } from "./walk.mjs";
import { centres, period, radius, pose as person } from "./paths.mjs";
const source = readFileSync(new URL("walkers.mjs", import.meta.url), "utf8")
    .replace(
        '"three"',
        JSON.stringify(
            import.meta
                .resolve("../../../../site/node_modules/three/build/three.module.js"),
        ),
    )
    .replace(
        '"./paths.mjs"',
        JSON.stringify(import.meta.resolve("./paths.mjs")),
    );
const { walkers } = await import(
    "data:text/javascript," + encodeURIComponent(source)
);
let people, update;
const gate = walkers(
    { add: (m) => (people = m) },
    {
        elapsed: { value: 0 },
        add: (clip) => {
            update = clip.update;
            return () => {};
        },
    },
);
assert.equal(duration, period);
const events = [];
for (const [i, [x, z]] of centres.entries()) {
    for (let j = 0; j < i; j++) {
        const [a, b] = centres[j],
            d = Math.hypot(a - x, b - z);
        if (d >= 2 * radius) continue;
        const offset = Math.sqrt(radius ** 2 - d ** 2 / 4) / d;
        for (const sign of [-1, 1]) {
            const u = (x + a) / 2 - sign * (b - z) * offset,
                v = (z + b) / 2 + sign * (a - x) * offset;
            for (const id of [j, i]) {
                const start = person(id, 0),
                    [cx, cz] = centres[id];
                const angle =
                    Math.atan2(v - cz, u - cx) -
                    Math.atan2(start.z - cz, start.x - cx);
                const t = (period + (period * angle) / (2 * Math.PI)) % period;
                const p = person(id, t);
                assert(Math.hypot(p.x - u, p.z - v) < 1e-8);
                events.push({ t, id, crossing: [j, i, sign].join("/") });
            }
        }
    }
}
assert.equal(events.length, 16);
events.sort((a, b) => a.t - b.t);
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
    let near = Infinity,
        bound = Infinity,
        peak = 0;
    function station(t) {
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
        assert(people.visible);
    }
    for (let frame = 0; frame <= 60 * duration; frame++) {
        const t = frame / 60;
        station(t);
        const wet = waterInView(camera, view);
        if (wet !== changes.at(-1)) {
            changes.push(wet);
            console.log(t, "water", wet);
        }
        const { x, z } = pose(t);
        for (const [id, [cx, cz]] of centres.entries()) {
            bound = Math.min(bound, Math.hypot(x - cx, z - cz) - radius);
            const p = person(id, t);
            near = Math.min(near, Math.hypot(x - p.x, z - p.z));
        }
    }
    console.log({ near, bound });
    assert(bound >= 3.5 && near >= bound);
    assert.deepEqual(changes, [false, true]);
    for (const { t, id, crossing } of events) {
        station(t);
        update(t);
        people.computeBoundingSphere();
        const p = person(id, t);
        for (const y of [0, 1.85]) {
            const ndc = new Vector3(p.x, y, p.z).project(camera);
            assert(Math.abs(ndc.z) < 1);
            peak = Math.max(peak, Math.abs(ndc.x), Math.abs(ndc.y));
        }
        const eye = camera.position;
        ray.set(eye, new Vector3(p.x, 1.2, p.z).sub(eye).normalize());
        const hit = ray.intersectObjects([...meshes, people], false)[0];
        assert.equal(hit?.object === people, true);
        assert.equal(Math.floor(hit.instanceId / 11), id);
        console.log(
            t.toFixed(3),
            crossing,
            id,
            "first hit",
            hit?.object === people
                ? Math.floor(hit.instanceId / 11)
                : hit?.object.name,
        );
    }
    console.log({ peak });
    assert(peak < 1);
}
