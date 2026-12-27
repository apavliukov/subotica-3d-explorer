// Same envelope and edge samples as transition.mjs, including pitched views.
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
import { createCityHallFacade } from "../../../../site/src/buildings/city-hall-facade.js";

const part = scene.building_parts.find(
    (p) => p.osm_type === "relation" && p.osm_id === 21304032,
);
const { position } = createCityHallFacade(part).geometry.attributes;
const rows = [
    { width: 0.07, height: 1.87, bottoms: [4.88, 5.83], bars: [], tops: [] },
    { width: 0.06, height: 2.17, bottoms: [9.54], bars: [], tops: [] },
];
const close = (a, b) => Math.abs(a - b) < 1e-5;
// Match the two short edges of each rectangle in the production mesh.
for (let i = 0; i < position.count; i += 3) {
    const points = Array.from({ length: 3 }, (_, j) =>
        camera.position.clone().fromBufferAttribute(position, i + j),
    ).sort((a, b) => a.y - b.y);
    const [a, b, c] = points;
    for (const row of rows) {
        if (
            !row.bottoms.some((y) => close(y, a.y)) ||
            !close(c.y - a.y, row.height)
        )
            continue;
        const edge = a.y === b.y ? [a, b] : [b, c];
        if (!close(edge[0].distanceTo(edge[1]), row.width)) continue;
        (a.y === b.y ? row.bars : row.tops).push(edge);
    }
}
for (const row of rows) {
    assert.equal(row.bars.length, 41);
    assert.equal(row.tops.length, 41);
    for (const edge of row.bars) {
        const top = row.tops.find((pair) =>
            edge.every((p) =>
                pair.some(
                    (q) =>
                        p.x === q.x &&
                        p.z === q.z &&
                        close(q.y - p.y, row.height),
                ),
            ),
        );
        assert(top);
        edge.push(
            ...edge.map((p) => top.find((q) => p.x === q.x && p.z === q.z)),
        );
    }
}

function measure() {
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const m = camera.projectionMatrix.elements;
    return rows.map(({ bars }) => {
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
            // Bound the entire bar, including partially visible ends.
            // The cross-multiplied numerator is affine along the vertical.
            const [a, b, c, d] = corners;
            const numerator = (u, v) =>
                Math.hypot(u.x * v.z - v.x * u.z, u.y * v.z - v.y * u.z);
            if (corners.some((p) => -p.z <= camera.near)) return Infinity;
            const bound =
                (360 * m[5] * Math.max(numerator(a, b), numerator(c, d))) /
                (Math.max(a.z, c.z) * Math.max(b.z, d.z));
            for (const [u, v] of [
                [a, b],
                [c, d],
            ]) {
                const start = u.clone().applyMatrix4(camera.projectionMatrix);
                const end = v.clone().applyMatrix4(camera.projectionMatrix);
                assert(
                    Math.hypot(
                        640 * (start.x - end.x),
                        360 * (start.y - end.y),
                    ) <=
                        bound + 1e-9,
                );
            }
            max = Math.max(max, bound);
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
