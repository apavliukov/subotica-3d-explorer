import assert from "node:assert/strict";
import scene from "../../../../site/public/scene.json" with { type: "json" };
import {
    addMonument,
    monumentObstacle,
} from "../../../../site/src/environment/jovan-nenad.js";
import { createFurnitureCollisionCheck } from "../../../../site/src/environment/street-furniture.js";
import {
    createFlightPath,
    FLIGHT_FAR,
} from "../../../../site/src/render/camera-flight.js";
import {
    createWalkCamera,
    OPENING_TARGET,
} from "../../../../site/src/render/walk-view.js";
import {
    createCollisionCheck,
    EYE_HEIGHT,
} from "../../../../site/src/world.js";

const camera = createWalkCamera();
camera.aspect = 16 / 9;
const [x, z, radiusSquared] = monumentObstacle(scene.player_radius_m);
const outside = createCollisionCheck(scene);
const occupied = createFurnitureCollisionCheck(scene);
assert(occupied(x, z));
console.log(scene.source_sha256);
console.log(
    "centre, player radius, exclusion radius",
    x,
    z,
    scene.player_radius_m,
    Math.sqrt(radiusSquared),
);

const meshes = [];
addMonument({ add: (mesh) => meshes.push(mesh) });
assert.equal(meshes.length, 1);
const { geometry, material } = meshes[0];
assert(!Array.isArray(material));
assert.equal(geometry.index, null);
assert.equal(geometry.groups.length, 0);
assert.deepEqual(geometry.drawRange, { start: 0, count: Infinity });
const p = geometry.attributes.position;
// Eight slabs, four capped discs, 120 boards, 44 shrubs and two ledges.
// Each ledge immediately precedes its attendant. The ruler comes last.
const base = 8 * 12 + 4 * 64 * 4 + 120 * 12 + 44 * 20;
const points = [];
let ruler = 0;
for (let i = base * 3; i < p.count; i += 3) {
    const tri = [i, i + 1, i + 2].map((j) =>
        camera.position.clone().set(p.getX(j), p.getY(j), p.getZ(j)),
    );
    if (tri.every((v) => v.y <= 2.845)) continue;
    if (tri.every((v) => v.y > 5.6)) ruler++;
    points.push(...tri);
}
assert.equal(p.count / 3 - points.length / 3, base + 24);
console.log(
    "triangles total, base including ledges, attendants, ruler",
    p.count / 3,
    base + 24,
    points.length / 3 - ruler,
    ruler,
);
console.log(
    "pose, eye xyz (m), figure bounds left top right bottom (720p), width height (px)",
);
function measure(name) {
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const projected = points.map((v) => v.clone().project(camera));
    if (
        projected.some(
            (v) => Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)) > 1,
        )
    )
        return;
    const xs = projected.map((v) => 640 * (1 + v.x));
    const ys = projected.map((v) => 360 * (1 - v.y));
    const l = Math.min(...xs),
        r = Math.max(...xs),
        t = Math.min(...ys),
        b = Math.max(...ys);
    console.log(
        name,
        ...[...camera.position.toArray(), l, t, r, b, r - l, b - t].map((v) =>
            v.toFixed(2),
        ),
    );
    return true;
}
for (const angle of [0, 45, 90, 180]) {
    const bearing = Math.atan2(-0.61, -0.79) + (angle * Math.PI) / 180;
    const px = x + 7 * Math.sin(bearing),
        pz = z + 7 * Math.cos(bearing);
    assert(!outside(px, pz) && !occupied(px, pz));
    camera.position.set(px, EYE_HEIGHT, pz);
    camera.lookAt(x, 5, z);
    assert(measure("walk-" + angle));
}
const [sx, sz] = scene.spawn;
const flight = createFlightPath([sx, EYE_HEIGHT, sz], OPENING_TARGET);
const { near, far } = camera;
for (let t = 0; t <= flight.duration; t += 0.5) {
    const { position, target } = flight.at(t);
    camera.position.copy(position);
    camera.lookAt(target);
    camera.near =
        t === flight.duration
            ? near
            : Math.min(Math.max(position.y * 0.02, near), 2);
    camera.far = t === flight.duration ? far : FLIGHT_FAR;
    measure("flight-" + t);
}
