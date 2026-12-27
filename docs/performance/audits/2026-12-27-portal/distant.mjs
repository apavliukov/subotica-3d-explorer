// Same envelope and edge samples as transition.mjs, including pitched views.
import assert from "node:assert/strict";
import scene from "../../../../site/public/scene.json" with { type: "json" };
import { createTourPath, DETAIL_TOUR } from "../../../../site/src/profile/tour.js";
import { createFlightPath, FLIGHT_FAR } from "../../../../site/src/render/camera-flight.js";
import { createWalkCamera, OPENING_TARGET } from "../../../../site/src/render/walk-view.js";
import { EYE_HEIGHT } from "../../../../site/src/world.js";

const camera = createWalkCamera();
camera.aspect = 1280 / 720;
const { near, far } = camera;
const bounds = process.argv.includes("--bounds");
const [x, z] = scene.spawn;
const flight = createFlightPath([x, EYE_HEIGHT, z], OPENING_TARGET);
const length = Math.hypot(17.79, 12.98);

function world(u, y, depth) {
    return camera.position.clone().set(
        -18.505 - (17.79 * u + 12.98 * depth) / length,
        y,
        -24.06 + (12.98 * u - 17.79 * depth) / length,
    );
}

const box = [-8.2, 8.2].flatMap(u => [0.03, 5.27].flatMap(y =>
    [0.02, 0.49].map(d => world(u, y, d))));
const rim = [-2.29, 2.29].map(u => [world(u, 2.59, 0.07), world(u, 2.59, 0.39)]);
const lip = Array.from({length: 165}, (_, i) =>
    [0.13, 0.49].map(d => world((i - 82) / 10, 4.38, d)));

// For a fixed translation the cross-multiplied screen difference
// is affine along the edge. Bound its norm and both depths separately.
function edgeBound(pairs) {
    const ends = [pairs[0], pairs.at(-1)].map(pair =>
        pair.map(p => p.clone().applyMatrix4(camera.matrixWorldInverse)));
    const focal = camera.projectionMatrix.elements[5] * 360;
    const numerator = Math.max(...ends.map(([a, b]) =>
        Math.hypot(a.x * b.z - b.x * a.z, a.y * b.z - b.y * a.z)));
    const nearest = i => Math.min(...ends.map(pair => -pair[i].z));
    return focal * numerator / (nearest(0) * nearest(1));
}

function measure() {
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const corners = box.map(p => p.clone().applyMatrix4(camera.matrixWorldInverse));
    const matrix = camera.projectionMatrix.elements;
    for (const plane of [
        p => p.z + camera.near, p => -p.z - camera.far,
        p => p.z + matrix[0] * p.x, p => p.z - matrix[0] * p.x,
        p => p.z + matrix[5] * p.y, p => p.z - matrix[5] * p.y,
    ]) {
        if (corners.every(p => plane(p) > 0)) return ["outside"];
    }
    if (corners.some(p => -p.z <= camera.near || -p.z >= camera.far)) return ["partial"];
    function displacement([a, b]) {
        const start = a.clone().project(camera);
        const end = b.clone().project(camera);
        if ([start, end].some(p => Math.abs(p.x) >= 1 || Math.abs(p.y) >= 1))
            return null;
        return Math.hypot(640 * (start.x - end.x), 360 * (start.y - end.y));
    }
    const shifts = [rim.map(displacement), lip.map(displacement)];
    const maxima = shifts.map(values => Math.max(...values.filter(v => v !== null)));
    if (shifts.some(values => values.includes(null))) {
        return [Math.max(...maxima) >= 1 ? "partial-above" : "partial"];
    }
    if (bounds) {
        const limit = Math.max(edgeBound(rim), edgeBound(lip));
        const observed = Math.max(...maxima);
        assert(limit + 1e-9 >= observed);
        return ["complete", limit, observed];
    }
    const left = lip[0][1].clone().project(camera);
    const right = lip.at(-1)[1].clone().project(camera);
    const width = Math.hypot(640 * (left.x - right.x), 360 * (left.y - right.y));
    return [Math.max(...maxima) < 1 ? "below" : "above", ...maxima, width];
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
    for (const scale of bounds ? [1, 1.5] : [1]) {
        if (bounds) console.log(scale * 720 + "p");
        report(samples, scale);
    }
}

function report(samples, scale) {
    const runs = [];
    for (const [t, kind, ...raw] of samples) {
        const values = raw.map(v => v * scale);
        let state = kind;
        if (kind.startsWith("partial") && bounds) state = "partial";
        if (kind === "complete") {
            state = values[0] < 0.9 ? "eligible" : "hold";
            if (state === "eligible") assert(values[1] < 1);
        }
        if (runs.at(-1)?.state !== state) runs.push({state, start: t, rows: []});
        runs.at(-1).rows.push(values);
        runs.at(-1).end = t;
    }
    for (const run of runs) {
        const ranges = run.rows[0].flatMap((_, i) => {
            const values = run.rows.map(row => row[i]);
            return [Math.min(...values), Math.max(...values)].map(v => v.toFixed(4));
        });
        console.log(run.state, run.start.toFixed(4), run.end.toFixed(4), run.rows.length, ...ranges);
    }
}

if (bounds) console.log("state first_s last_s count [bound_min bound_max observed_min observed_max] (px)");
else console.log("state first_s last_s count [rim_min rim_max lip_min lip_max span_min span_max] (px)");
for (const route of bounds ? [undefined, DETAIL_TOUR] : [undefined]) {
    const tour = createTourPath(route);
        for (const stage of tour.stages) {
            scan(stage.name, stage.start, stage.end - 0.001, t => {
                const pose = tour.at(t);
                assert.equal(pose.stage, stage.name);
                camera.position.set(pose.x, EYE_HEIGHT, pose.z);
                camera.rotation.set(pose.pitch ?? 0, pose.yaw, 0, "YXZ");
            });
        }
}
scan("Flight", 0, flight.duration, t => {
    const {position, target} = flight.at(t);
    camera.position.copy(position);
    camera.lookAt(target);
    camera.near = t === flight.duration ? near : Math.min(Math.max(position.y * 0.02, near), 2);
    camera.far = t === flight.duration ? far : FLIGHT_FAR;
});
