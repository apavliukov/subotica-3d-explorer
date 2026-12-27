import assert from "node:assert/strict";
import scene from "../../../../site/public/scene.json" with { type: "json" };
import { createCityHallRoof } from "../../../../site/src/buildings/city-hall-roof.js";
import { applyFinishes } from "../../../../site/src/kit/materials.js";
import {
    createTourPath,
    DETAIL_TOUR,
    TOUR,
} from "../../../../site/src/profile/tour.js";
import { FLIGHT_KEYS } from "../../../../site/src/render/camera-flight.js";
import { createWalkCamera } from "../../../../site/src/render/walk-view.js";
import { stubCanvas } from "../../../../site/scripts/canvas-stub.mjs";
import { Raycaster } from "../../../../site/node_modules/three/build/three.module.js";
import { createWorld, EYE_HEIGHT } from "../../../../site/src/world.js";

const part = scene.building_parts.find((p) => p.osm_id === 21304032);
assert.equal(part.osm_type, "relation");
const { geometry } = createCityHallRoof(part);
applyFinishes(geometry);
assert.equal(geometry.index, null);
assert.equal(geometry.groups.length, 0);
const p = geometry.attributes.position;
const camera = createWalkCamera();
camera.aspect = 1280 / 720;
camera.updateProjectionMatrix();
const point = (i) =>
    camera.position.clone().set(p.getX(i), p.getY(i), p.getZ(i));
// Four triangles per rib, in fan order, first hip (k = 0) on each course.
const faces = new Map();
function course(low, high) {
    const heights = [
        low + 0.065,
        low + 0.055,
        high + 0.055,
        low + 0.065,
        high + 0.055,
        high + 0.065,
        low + 0.065,
        high + 0.065,
        high + 0.055,
        low + 0.065,
        high + 0.055,
        low + 0.055,
    ];
    const starts = [];
    for (let i = 0; i + 12 <= p.count; i += 3) {
        if (heights.every((h, j) => Math.abs(p.getY(i + j) - h) < 1e-5))
            starts.push(i);
    }
    assert.equal(starts.length, 4);
    for (let j = 0; j < 4; j++) faces.set(starts[0] / 3 + j, low);
    return [0, 1, 11, 5, 2, 8].map((j) => point(starts[0] + j));
}
const lower = course(19.35, 20.5);
const upper = course(20.5, 26.5);
assert.deepEqual(lower.slice(3), upper.slice(0, 3));
const rib = [...lower, ...upper.slice(3)];
const bytes = Object.values(geometry.attributes).reduce(
    (n, a) => n + a.array.byteLength / p.count,
    0,
);
console.log("Roof triangles, rib bytes", p.count / 3, 24 * bytes);
const round = (n) => Number(n.toFixed(3));
console.log(
    "World metres",
    rib.map((v) => v.toArray().map(round)),
);
stubCanvas();
const world = createWorld(scene);
world.updateMatrixWorld();
const roof = world.getObjectByName("City Hall roof");
assert.deepEqual(roof.geometry.attributes.position.array, p.array);
const meshes = [];
world.traverseVisible((o) => {
    if (o.isMesh && o !== roof) meshes.push(o);
});
const ray = new Raycaster();
function visibility(pixels) {
    const xs = pixels.map(([x]) => x);
    const ys = pixels.map(([, y]) => y);
    const counts = { lower: 0, upper: 0, blocked: {} };
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
        for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
            ray.setFromCamera(
                { x: (x + 0.5) / 640 - 1, y: 1 - (y + 0.5) / 360 },
                camera,
            );
            const hits = ray.intersectObject(roof, false);
            const target = hits.find((hit) => faces.has(hit.faceIndex));
            if (!target) continue;
            const other = ray.intersectObjects(meshes, false)[0];
            const first =
                other && other.distance < hits[0].distance ? other : hits[0];
            if (first === target) {
                counts[
                    faces.get(target.faceIndex) === 19.35 ? "lower" : "upper"
                ]++;
            } else {
                const key = first.object.name || first.object.type;
                counts.blocked[key] = (counts.blocked[key] ?? 0) + 1;
            }
        }
    }
    console.log("Pixel centres", counts);
}
const views = [];
function measure(label) {
    camera.updateMatrixWorld();
    const points = rib.map((v) => v.clone().project(camera));
    if (points.every((v) => v.y > 1 && Math.abs(v.z) < 1))
        return console.log(label, "above");
    assert(
        points.every((v) => v.toArray().every((n) => Math.abs(n) <= 1)),
        label,
    );
    const pixels = points.map((v) => [(1 + v.x) * 640, (1 - v.y) * 360]);
    if (label === "Opening view, standing" || label === 17.5) {
        const direction = (x, y) => {
            ray.setFromCamera({ x, y }, camera);
            return ray.ray.direction.toArray();
        };
        views.push({
            label, pixels, eye: camera.position.toArray(),
            corners: [direction(-1, 1), direction(1, 1), direction(-1, -1)],
        });
    }
    function span(i, j) {
        const [x, y] = pixels[i],
            dx = pixels[j][0] - x,
            dy = pixels[j][1] - y;
        const length = Math.hypot(dx, dy);
        const widths = [i, j].map((k) => {
            const offsets = pixels
                .slice(k, k + 3)
                .map(([u, v]) => ((u - x) * dy - (v - y) * dx) / length);
            return Math.max(...offsets) - Math.min(...offsets);
        });
        return [length, ...widths].map(round);
    }
    console.log(label, pixels[3].map(round), span(0, 3), span(3, 6));
    visibility(pixels);
}
for (const [route, name, offset] of [
    [DETAIL_TOUR, "Portal approach", -0.001],
    [DETAIL_TOUR, "Along the facade", 1],
    [TOUR, "Opening view, standing", 2],
]) {
    const path = createTourPath(route);
    const stage = path.stages.find((s) => s.name === name);
    const pose = path.at((offset < 0 ? stage.end : stage.start) + offset);
    camera.position.set(pose.x, EYE_HEIGHT, pose.z);
    camera.rotation.set(pose.pitch ?? 0, pose.yaw, 0, "YXZ");
    measure(name);
    camera.lookAt(...rib[3].toArray());
    measure(name + " aimed");
}
for (const key of FLIGHT_KEYS.filter((k) => k.time >= 15.5)) {
    camera.position.fromArray(key.position);
    camera.lookAt(...key.target);
    measure(key.time);
}
if (process.argv.includes("--blender")) {
    console.log(JSON.stringify({
        views,
        rib: rib.map((v) => v.toArray()),
        roof: Array.from({ length: p.count }, (_, i) => point(i).toArray())
            .filter((_, i) => !faces.has(Math.floor(i / 3))),
    }));
}
