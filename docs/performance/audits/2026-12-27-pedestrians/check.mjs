import assert from "node:assert/strict";
import scene from "../../../../site/public/scene.json" with { type: "json" };
import {
    createCollisionCheck,
    polygons,
    EYE_HEIGHT,
} from "../../../../site/src/world.js";
import { createFurnitureCollisionCheck } from "../../../../site/src/environment/street-furniture.js";
import { createWalkCamera } from "../../../../site/src/render/walk-view.js";
import { Vector3 } from "../../../../site/node_modules/three/build/three.module.js";
import { centres, control, period, radius, pose } from "./paths.mjs";
const outside = createCollisionCheck(scene),
    furniture = createFurnitureCollisionCheck(scene);
const roads = scene.surfaces
    .filter((s) => s.kind === "road")
    .map((s) =>
        createCollisionCheck(
            { ...scene, walkable: s.geometry },
            { frontage: false },
        ),
    );
const speed = (2 * Math.PI * radius) / period;
console.log(scene.source_sha256, { speed, degreesPerSecond: 360 / period });
const edges = polygons(scene.walkable).flat();
function clearance(x, z) {
    let min = Infinity;
    for (const ring of edges) {
        let [a, b] = ring.at(-1);
        for (const [u, v] of ring) {
            const dx = u - a,
                dz = v - b;
            const t = Math.max(
                0,
                Math.min(
                    1,
                    ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1),
                ),
            );
            min = Math.min(min, (x - a - t * dx) ** 2 + (z - b - t * dz) ** 2);
            a = u;
            b = v;
        }
    }
    return Math.sqrt(min);
}
const camera = createWalkCamera();
camera.position.set(control.x, EYE_HEIGHT, control.z);
const rad = Math.PI / 180;
camera.lookAt(
    camera.position
        .clone()
        .add(
            new Vector3(
                Math.cos(control.bearing * rad),
                Math.tan(control.pitch * rad),
                Math.sin(control.bearing * rad),
            ),
        ),
);
camera.updateMatrixWorld();
assert(!outside(control.x, control.z) && !furniture(control.x, control.z));
for (const [i, [x, z]] of centres.entries()) {
    const margin = clearance(x, z) - radius;
    console.log(i, "walkable boundary lower bound", margin);
    assert(margin > 0.5);
    for (let j = 0; j < i; j++) {
        const [a, b] = centres[j];
        const d = Math.hypot(x - a, z - b);
        // Relative offset rotates through a full circle once per cycle.
        const closest = Math.abs(d - 2 * radius * Math.sin((i - j) * 0.25));
        console.log(
            j,
            i,
            "crossings",
            d < 2 * radius ? 2 : 0,
            "minimum separation",
            closest,
        );
        assert(closest > 1);
    }
    let peak = 0,
        near = Infinity;
    for (let frame = 0; frame <= period * 60; frame++) {
        const p = pose(i, frame / 60);
        near = Math.min(near, Math.hypot(p.x - control.x, p.z - control.z));
        for (const dx of [-0.25, 0, 0.25])
            for (const dz of [-0.25, 0, 0.25]) {
                assert(
                    roads.every((offRoad) => offRoad(p.x + dx, p.z + dz)),
                    JSON.stringify({ i, frame, p }),
                );
                assert(
                    !outside(p.x + dx, p.z + dz) &&
                        !furniture(p.x + dx, p.z + dz),
                    JSON.stringify({ i, frame, p, dx, dz }),
                );
            }
        for (const aspect of [16 / 9, 1201 / 650]) {
            camera.aspect = aspect;
            camera.updateProjectionMatrix();
            for (const y of [0, 1.85]) {
                const v = new Vector3(p.x, y, p.z).project(camera);
                assert(Math.abs(v.z) < 1);
                peak = Math.max(peak, Math.abs(v.x), Math.abs(v.y));
            }
        }
    }
    console.log(i, { near, peak });
    assert(peak < 1);
}
