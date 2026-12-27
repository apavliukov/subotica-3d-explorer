// Offline framing check. Run from the checkout with site dependencies installed.
import assert from "node:assert/strict";
import {
    createTourPath,
    DETAIL_TOUR,
    TOUR,
} from "../../../../site/src/profile/tour.js";
import { FLIGHT_KEYS } from "../../../../site/src/render/camera-flight.js";
import { createWalkCamera } from "../../../../site/src/render/walk-view.js";
import { READY_TIMES } from "../../../../site/src/ui/presets.js";
import { EYE_HEIGHT } from "../../../../site/src/world.js";

const camera = createWalkCamera();
camera.aspect = 1280 / 720;
camera.updateProjectionMatrix();
assert.deepEqual(READY_TIMES, ["noon", "golden", "dusk"]);

function bounds(name, seconds) {
    camera.updateMatrixWorld();
    const corners = [];
    // Conservative rectangle around the central arch on the wall plane.
    const length = Math.hypot(-17.79, 12.98);
    for (const u of [-2.69, 2.69]) {
        for (const y of [0, 4.34]) {
            const point = camera.position
                .clone()
                .set(
                    -18.505 - (17.79 * u) / length,
                    y,
                    -24.06 + (12.98 * u) / length,
                );
            point.project(camera);
            assert.ok(
                point.toArray().every((v) => Math.abs(v) < 1),
                name,
            );
            corners.push([(1 + point.x) * 640, (1 - point.y) * 360]);
        }
    }
    const x = corners.map((p) => p[0]);
    const y = corners.map((p) => p[1]);
    console.log(
        name,
        seconds.toFixed(6),
        [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)].map(
            Math.round,
        ),
    );
}

function street(route, name, offset) {
    const path = createTourPath(route);
    const stage = path.stages.find((s) => s.name === name);
    const seconds = offset < 0 ? stage.end + offset : stage.start + offset;
    const pose = path.at(seconds);
    assert.equal(pose.stage, name);
    camera.position.set(pose.x, EYE_HEIGHT, pose.z);
    camera.rotation.set(pose.pitch ?? 0, pose.yaw, 0, "YXZ");
    bounds(name, seconds);
}

street(DETAIL_TOUR, "Portal approach", -0.001);
street(TOUR, "Opening view, standing", 2);
street(DETAIL_TOUR, "Along the facade", 1);
const glide = FLIGHT_KEYS.find((key) => key.time === 17.5);
camera.position.fromArray(glide.position);
camera.lookAt(...glide.target);
bounds("Glide", glide.time);
