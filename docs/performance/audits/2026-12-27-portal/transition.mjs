// Offline projection of the balcony trial. Distances in CSS pixels at DPR 1.
import assert from "node:assert/strict";
import { createTourPath, DETAIL_TOUR } from "../../../../site/src/profile/tour.js";
import { createWalkCamera } from "../../../../site/src/render/walk-view.js";
import { EYE_HEIGHT } from "../../../../site/src/world.js";

const camera = createWalkCamera();
camera.aspect = 1280 / 720;
camera.updateProjectionMatrix();
const path = createTourPath(DETAIL_TOUR);
const length = Math.hypot(17.79, 12.98);

function world(u, y, depth) {
    return camera.position.clone().set(
        -18.505 - (17.79 * u + 12.98 * depth) / length,
        y,
        -24.06 + (12.98 * u - 17.79 * depth) / length,
    );
}

function project(u, y, depth) {
    const point = world(u, y, depth).project(camera);
    assert(Math.abs(point.z) < 1);
    return [(1 + point.x) * 640, (1 - point.y) * 360];
}

function measure(stage, seconds) {
    const pose = path.at(seconds);
    assert.equal(pose.stage, stage.name);
    camera.position.set(pose.x, EYE_HEIGHT, pose.z);
    camera.rotation.set(pose.pitch ?? 0, pose.yaw, 0, "YXZ");
    camera.updateMatrixWorld();

    // Test the entire trial envelope against both horizontal frustum planes.
    assert.equal(pose.pitch ?? 0, 0);
    const corners = [-8.2, 8.2].flatMap((u) => [0.02, 0.49].map((d) =>
        world(u, EYE_HEIGHT, d).applyMatrix4(camera.matrixWorldInverse)));
    const scale = camera.projectionMatrix.elements[0];
    if ([-1, 1].some((sign) => corners.every((p) => sign * scale * p.x > -p.z)))
        return null;
    if (stage.name === "Portal approach" && seconds < stage.start + 1) return [];
    function span(half, y, depth) {
        return Math.abs(project(half, y, depth)[0] - project(-half, y, depth)[0]);
    }
    function shift(offsets, y, from, to) {
        let maximum = 0;
        for (const u of offsets) {
            const a = project(u, y, from);
            const b = project(u, y, to);
            if ([a, b].every(([x, v]) => x >= 0 && x < 1280 && v >= 0 && v < 720))
                maximum = Math.max(maximum, Math.hypot(a[0] - b[0], a[1] - b[1]));
        }
        return maximum;
    }
    return [
        span(2.69, 2.64, 0.37),
        span(8.2, 4.38, 0.49),
        shift([-2.29, 2.29], 2.59, 0.07, 0.39),
        shift(Array.from({ length: 165 }, (_, i) => (i - 82) / 10), 4.38, 0.13, 0.49),
    ];
}

for (const name of ["Portal approach", "Along the facade"]) {
    const stage = path.stages.find((s) => s.name === name);
    const times = [];
    for (let i = 0; stage.start + i / 60 < stage.end - 0.001; i++)
        times.push(stage.start + i / 60);
    times.push(stage.end - 0.001);
    const samples = times.map((time) => measure(stage, time));
    const first = samples.findIndex(Boolean);
    assert(first >= 0 && samples.slice(first).every(Boolean));
    console.log(name, "outside", first, "first possible", times[first].toFixed(3));
    const settled = name === "Portal approach" ? 60 : 0;
    const rows = samples.slice(settled);
    times.splice(0, settled);
    console.log(name, rows.length, "poses");
    console.log("metric min minTime max maxTime start end");
    ["archWidth", "lipWidth", "rimShift", "lipShift"].forEach((key, i) => {
        const values = rows.map((row) => row[i]);
        const min = Math.min(...values), max = Math.max(...values);
        console.log(key, ...[min, times[values.indexOf(min)], max,
            times[values.indexOf(max)], values[0], values.at(-1)].map((v) => v.toFixed(3)));
    });
}
