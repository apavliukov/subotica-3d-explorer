import assert from "node:assert/strict";
import scene from "../../../../site/public/scene.json" with { type: "json" };
import {
    gardenBusts,
    gardenBustGeometry,
    gardenObstacles,
} from "../../../../site/src/environment/city-hall-gardens.js";
import {
    addNorthwestGarden,
    northwestObstacles,
} from "../../../../site/src/environment/northwest-garden.js";
import { createFurnitureCollisionCheck } from "../../../../site/src/environment/street-furniture.js";
import { createWalkCamera } from "../../../../site/src/render/walk-view.js";
import {
    createCollisionCheck,
    EYE_HEIGHT,
} from "../../../../site/src/world.js";

const oblique = process.argv.includes("--oblique");
const fixedAngle = oblique || process.argv.includes("--profile");
const camera = createWalkCamera();
camera.aspect = 16 / 9;
camera.updateProjectionMatrix();
const outside = createCollisionCheck(scene),
    occupied = createFurnitureCollisionCheck(scene);
console.log(scene.source_sha256);
console.log(
    "id triangles view distance offsetDegrees eyeX eyeZ targetY widthPx heightPx fits",
);
function survey(id, [x, z, r2], geometry, start, count, front = 0) {
    assert(occupied(x, z));
    assert.equal(geometry.index, null);
    const p = geometry.attributes.position;
    const vertices = Array.from({ length: count * 3 }, (_, i) =>
        camera.position.clone().fromBufferAttribute(p, start * 3 + i),
    );
    assert(vertices.every((v) => Math.hypot(v.x - x, v.z - z) < Math.sqrt(r2)));
    let nearest = false;
    for (let cm = 0; cm <= 500; cm++) {
        const distance = Math.sqrt(r2) + 0.001 + cm / 100;
        for (let i = 0; i < (fixedAngle ? 1 : 360); i++) {
            const offset = (i % 2 ? 1 : -1) * Math.ceil(i / 2) || 0;
            const angle = front + (offset * Math.PI) / 180;
            const dx = Math.sin(angle),
                dz = Math.cos(angle);
            const px = Number((x + distance * dx).toFixed(5)),
                pz = Number((z + distance * dz).toFixed(5));
            if (outside(px, pz) || occupied(px, pz)) continue;
            camera.position.set(px, EYE_HEIGHT, pz);
            const angles = vertices.map((v) =>
                Math.atan2(v.y - EYE_HEIGHT, (px - v.x) * dx + (pz - v.z) * dz),
            );
            const target =
                EYE_HEIGHT +
                distance *
                    Math.tan((Math.min(...angles) + Math.max(...angles)) / 2);
            camera.lookAt(x, target, z);
            camera.updateMatrixWorld();
            const ndc = vertices.map((v) => v.clone().project(camera));
            const fits = ndc.every(
                (v) =>
                    Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)) <= 1,
            );
            if (nearest && !fits) continue;
            const span = (axis) => {
                const values = ndc.map((v) => v[axis]);
                return Math.max(...values) - Math.min(...values);
            };
            console.log(
                id,
                count,
                nearest ? "full" : "nearest",
                distance.toFixed(3),
                offset,
                ...[px, pz, target].map((n) => n.toFixed(5)),
                (640 * span("x")).toFixed(1),
                (360 * span("y")).toFixed(1),
                fits,
            );
            if (fits) return;
            nearest = true;
        }
    }
    throw Error(id);
}
const south = gardenObstacles(scene.player_radius_m).slice(-gardenBusts.length);
for (const [i, [x, z]] of gardenBusts.entries()) {
    if (fixedAngle) break;
    const angle = Math.atan2(60.84 - x, 37.49 - z);
    const g = gardenBustGeometry().rotateY(angle).translate(x, 0, z);
    // Skip foot, plinth and bronze mounting disc.
    survey(
        "S" + (i + 1),
        south[i],
        g,
        64,
        g.attributes.position.count / 3 - 64,
        angle,
    );
}
let garden;
addNorthwestGarden(
    {
        add(mesh) {
            if (mesh.name === "Northwest garden") garden = mesh.geometry;
        },
    },
    scene,
);
const obstacles = northwestObstacles(scene.player_radius_m);
// Basin floor, 36 pairs of coping blocks and centre drum precede the vessels.
let start = 48 * 4 + 36 * 2 * 12 + 48;
const parts = [
    ["vessels", 0, 3 * (20 + 2 * 48)],
    ["reaper", 48, 4 * 24 + 40],
    ["bust1", 48 + 2 * 16, 40],
    ["bust2", 48 + 2 * 16, 40],
    ["trinity", 48 + 2 * 32 + 2 * 48, 60],
    ["standing", 48, 4 * 24 + 40],
    ["Biro", 48, 4 * 24 + 40],
];
assert.equal(parts.length, obstacles.length);
for (const [i, [id, base, count]] of parts.entries()) {
    start += base;
    if (!fixedAngle) survey(id, obstacles[i], garden, start, count);
    else if (id === "Biro") survey(id, obstacles[i], garden, start, count, Math.PI / (oblique ? 4 : 2));
    start += count;
}
