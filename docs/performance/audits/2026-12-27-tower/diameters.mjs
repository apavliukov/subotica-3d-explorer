// Use the window probe route samples, including pitched views.
import assert from "node:assert/strict";
import scene from "../../../../site/public/scene.json" with { type: "json" };
import {
    createTourPath,
    DETAIL_TOUR,
} from "../../../../site/src/profile/tour.js";
import {
    createFlightPath,
    FLIGHT_FAR,
} from "../../../../site/src/render/camera-flight.js";
import {
    createWalkCamera,
    OPENING_TARGET,
} from "../../../../site/src/render/walk-view.js";
import { EYE_HEIGHT } from "../../../../site/src/world.js";

const camera = createWalkCamera();
camera.aspect = 1280 / 720;
const { near, far } = camera;
const [x, z] = scene.spawn;
const flight = createFlightPath([x, EYE_HEIGHT, z], OPENING_TARGET);
import { createTowerGeometry } from "../../../../site/src/buildings/city-hall-facade.js";
const part = scene.building_parts.find(
    (p) => p.osm_type === "relation" && p.osm_id === 21304031,
);
import { applyFinishes } from "../../../../site/src/kit/materials.js";
const geometry = createTowerGeometry(part);
applyFinishes(geometry);
assert.equal(geometry.index, null);
assert.equal(geometry.groups.length, 0);
const p = geometry.attributes.position;
const point = (i) =>
    camera.position.clone().set(p.getX(i), p.getY(i), p.getZ(i));

// Each minor hour mark is two right triangles on a 0.11 by 0.23 m rectangle.
const marks = [];
const diagonal = Math.hypot(0.11, 0.23);
function matches(points, expected) {
    const lengths = points
        .flatMap((a, i) => points.slice(i + 1).map((b) => a.distanceTo(b)))
        .sort((a, b) => a - b);
    return lengths.every((v, i) => Math.abs(v - expected[i]) < 1e-5);
}
for (let i = 0; i < p.count; i += 3) {
    if (Math.abs(p.getY(i) - 51) > 1.5) continue;
    const tri = [i, i + 1, i + 2].map(point);
    if (!matches(tri, [0.11, 0.23, diagonal])) continue;
    const other = [i + 3, i + 4, i + 5].map(point);
    assert(matches(other, [0.11, 0.23, diagonal]));
    const corners = tri.concat(
        other.filter((a) => !tri.some((b) => a.equals(b))),
    );
    assert.equal(corners.length, 4);
    assert(matches(corners, [0.11, 0.11, 0.23, 0.23, diagonal, diagonal]));
    marks.push(corners);
    i += 3;
}
assert.equal(marks.length, 32);
console.log(
    "Tower triangles, removable, remaining",
    p.count / 3,
    2 * marks.length,
    p.count / 3 - 2 * marks.length,
);
function measure() {
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const m = camera.projectionMatrix.elements;

    let max = 0,
        width = 0;
    for (const edge of marks) {
        const corners = edge.map((p) =>
            p.clone().applyMatrix4(camera.matrixWorldInverse),
        );
        if (
            [
                (p) => p.z + camera.near,
                (p) => -p.z - camera.far,
                (p) => p.z + m[0] * p.x,
                (p) => p.z - m[0] * p.x,
                (p) => p.z + m[5] * p.y,
                (p) => p.z - m[5] * p.y,
            ].some((plane) => corners.every((p) => plane(p) > 0))
        )
            continue;

        assert(corners.every((p) => -p.z > camera.near));
        // With positive depth the projected triangles lie in their corners' convex hull.
        const pixels = corners.map((p) =>
            p.applyMatrix4(camera.projectionMatrix),
        );
        for (const [i, a] of pixels.entries())
            for (const [j, b] of pixels.entries()) {
                const length = Math.hypot(640 * (a.x - b.x), 360 * (a.y - b.y));
                max = Math.max(max, length);
                if (i !== j && edge[i].distanceTo(edge[j]) < 0.12)
                    width = Math.max(width, length);
            }
    }
    return [max, width];
}
function scan(name, start, end, pose) {
    const samples = [];
    function sample(t) {
        pose(t);
        samples.push([t, ...measure()]);
    }
    for (let i = 0; start + i / 60 < end; i++) sample(start + i / 60);
    sample(end);
    console.log(name);
    for (const scale of [1, 1.5]) {
        console.log(scale * 720 + "p");
        let run;
        for (const [t, diameter, width] of samples) {
            const peak = diameter * scale;
            const state = !peak ? "outside" : peak < 0.9 ? "eligible" : "hold";
            if (run?.state !== state) {
                if (run) print(run);
                run = {
                    state,
                    start: t,
                    count: 0,
                    maximum: 0,
                    minDiameter: Infinity,
                    minWidth: Infinity,
                };
            }
            run.end = t;
            run.count++;
            run.minDiameter = Math.min(run.minDiameter, peak);
            run.minWidth = Math.min(run.minWidth, width * scale);
            run.maximum = Math.max(peak, run.maximum);
        }
        print(run);
    }
}
function print(run) {
    console.log(
        run.state,
        run.start.toFixed(4),
        run.end.toFixed(4),
        run.count,
        run.minDiameter.toFixed(4),
        run.maximum.toFixed(4),
        run.minWidth.toFixed(4),
    );
}

console.log(
    "state first_s last_s count min_diameter_px max_diameter_px min_peak_short_edge_px",
);
for (const route of [undefined, DETAIL_TOUR]) {
    const tour = createTourPath(route);
    for (const stage of tour.stages) {
        scan(stage.name, stage.start, stage.end - 0.001, (t) => {
            const pose = tour.at(t);
            assert.equal(pose.stage, stage.name);
            camera.position.set(pose.x, EYE_HEIGHT, pose.z);
            camera.rotation.set(pose.pitch ?? 0, pose.yaw, 0, "YXZ");
        });
    }
}
scan("Flight", 0, flight.duration, (t) => {
    const { position, target } = flight.at(t);
    camera.position.copy(position);
    camera.lookAt(target);
    camera.near =
        t === flight.duration
            ? near
            : Math.min(Math.max(position.y * 0.02, near), 2);
    camera.far = t === flight.duration ? far : FLIGHT_FAR;
});
