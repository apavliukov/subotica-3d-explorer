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
import { createCityHallRoof } from "../../../../site/src/buildings/city-hall-roof.js";
import { applyFinishes } from "../../../../site/src/kit/materials.js";
const part = scene.building_parts.find((p) => p.osm_id === 21304032);
assert.equal(part.osm_type, "relation");
const { geometry } = createCityHallRoof(part);
applyFinishes(geometry);
assert.equal(geometry.index, null);
assert.equal(geometry.groups.length, 0);
const p = geometry.attributes.position;
const point = (i) =>
    camera.position.clone().set(p.getX(i), p.getY(i), p.getZ(i));
// Four triangles per rib, in fan order, all hips on each course.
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

    return starts.map((i) => {
        const points = [0, 1, 11, 5, 2, 8].map((j) => point(i + j));
        for (const j of [0, 3]) {
            for (const k of [1, 2]) {
                const a = points[j],
                    b = points[j + k];
                assert(
                    Math.abs(Math.hypot(a.x - b.x, a.z - b.z) - 0.09) < 1e-5,
                );
            }
        }
        return points;
    });
}
const lower = course(19.35, 20.5);
const upper = course(20.5, 26.5);
for (const [i, edge] of lower.entries())
    assert.deepEqual(edge.slice(3), upper[i].slice(0, 3));
console.log(
    "Roof triangles, rib triangles removable, remaining",
    p.count / 3,
    4 * (lower.length + upper.length),
    p.count / 3 - 4 * (lower.length + upper.length),
);
function measure() {
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const m = camera.projectionMatrix.elements;
    return [lower, upper].map((bars) => {
        let max = 0;
        for (const edge of bars) {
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
            // Sum both folded halves, including partially visible ends.
            // Bound the two triangles separately at their shared diagonal.
            let width = 0;
            for (const i of [1, 2]) {
                const [a, b, c, d] = [
                    corners[0],
                    corners[i],
                    corners[3],
                    corners[i + 3],
                ];
                const numerator = (u, v) =>
                    Math.hypot(u.x * v.z - v.x * u.z, u.y * v.z - v.y * u.z);
                if (corners.some((p) => -p.z <= camera.near)) return Infinity;
                // At fraction t up the course, the diagonal a-d splits
                // the section into lengths weighted by t and 1-t
                // before perspective division. Bound each depth below.
                const projected = (offset) =>
                    Math.max(
                        numerator(a, offset) / -a.z,
                        numerator(d, offset) / -d.z,
                    );
                const bound =
                    360 *
                    m[5] *
                    Math.max(
                        projected(b.clone().sub(a)) / -Math.max(b.z, d.z),
                        projected(d.clone().sub(c)) / -Math.max(a.z, c.z),
                    );
                for (const [u, v] of [
                    [a, b],
                    [c, d],
                    [a.clone().lerp(c, 0.5), b.clone().lerp(d, 0.5)],
                ]) {
                    const start = u
                        .clone()
                        .applyMatrix4(camera.projectionMatrix);
                    const end = v.clone().applyMatrix4(camera.projectionMatrix);
                    assert(
                        Math.hypot(
                            640 * (start.x - end.x),
                            360 * (start.y - end.y),
                        ) <=
                            bound + 1e-9,
                    );
                }
                width += bound;
            }
            max = Math.max(max, width);
        }
        return max;
    });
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
        for (const [t, lower, upper] of samples) {
            const values = [lower * scale, upper * scale];
            const peak = Math.max(...values);
            const state = !peak ? "outside" : peak < 0.9 ? "eligible" : "hold";
            if (run?.state !== state) {
                if (run) print(run);
                run = { state, start: t, count: 0, maxima: [0, 0] };
            }
            run.end = t;
            run.count++;
            run.maxima = values.map((v, i) => Math.max(v, run.maxima[i]));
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
        ...run.maxima.map((v) => v.toFixed(4)),
    );
}

console.log("state first_s last_s count lower_max_px upper_max_px");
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
