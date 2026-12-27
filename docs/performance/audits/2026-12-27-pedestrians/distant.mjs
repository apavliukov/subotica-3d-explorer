import scene from "../../../../site/public/scene.json" with { type: "json" };
import { stubCanvas } from "../../../../site/scripts/canvas-stub.mjs";
import { createWorld } from "../../../../site/src/world.js";
import { Raycaster } from "../../../../site/node_modules/three/build/three.module.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
    Matrix4,
    Vector3,
    Quaternion,
} from "../../../../site/node_modules/three/build/three.module.js";
import { createWalkCamera } from "../../../../site/src/render/walk-view.js";
import { EYE_HEIGHT } from "../../../../site/src/world.js";
import "./crowd.mjs";
import { centres, pose } from "./paths.mjs";
import { duration, pose as walk } from "./walk.mjs";

const source = readFileSync(new URL("walkers.mjs", import.meta.url), "utf8")
    .replace(
        '"three"',
        JSON.stringify(
            import.meta
                .resolve("../../../../site/node_modules/three/build/three.module.js"),
        ),
    )
    .replace(
        '"./paths.mjs"',
        JSON.stringify(import.meta.resolve("./paths.mjs")),
    );
const { walkers } = await import(
    "data:text/javascript," + encodeURIComponent(source)
);
function createTrial() {
    let people, update;
    const gate = walkers(
        { add: (m) => (people = m) },
        {
            elapsed: { value: 0 },
            add: (clip) => {
                update = clip.update;
                return () => {};
            },
        },
    );
    return { people, gate, update: (...args) => update(...args) };
}
const { people, gate, update } = createTrial();
gate({ intersectsSphere: () => true }, true);
assert.equal(people.count, 132);
const camera = createWalkCamera();
const up = new Vector3(0, 1, 0);
const {
    index,
    attributes: { position },
} = people.geometry;

// Replace each pair of segments with one box spanning the same endpoints.
// The original limb boxes extend 12.5 mm beyond each joint.
function endpoint(m, sign) {
    const axis = new Vector3().setFromMatrixColumn(m, 1);
    return new Vector3()
        .setFromMatrixPosition(m)
        .addScaledVector(axis, sign * (0.5 - 0.0125 / axis.length()));
}
function straight(thigh, shin) {
    const hip = endpoint(thigh, -1),
        ankle = endpoint(shin, 1);
    const axis = ankle.clone().sub(hip);
    const scale = new Vector3(0.13, axis.length() + 0.025, 0.13);
    return new Matrix4().compose(
        hip.lerp(ankle, 0.5),
        new Quaternion().setFromUnitVectors(up, axis.normalize()),
        scale,
    );
}

// Union of projected boxes at pixel centres. Include all other walkers so
// that a leg hidden behind another person cannot change the outside mask.
function mask(parts, w, h) {
    const pixels = new Set();
    for (const m of parts) {
        const v = Array.from({ length: position.count }, (_, i) => {
            const p = new Vector3()
                .fromBufferAttribute(position, i)
                .applyMatrix4(m)
                .project(camera);
            assert(Math.abs(p.z) < 1);
            return [((1 + p.x) * w) / 2, ((1 - p.y) * h) / 2];
        });
        for (let i = 0; i < index.count; i += 3) {
            const tri = [0, 1, 2].map((j) => v[index.getX(i + j)]);
            const ys = tri.map((p) => p[1]);
            for (
                let y = Math.max(0, Math.ceil(Math.min(...ys) - 0.5));
                y < h && y + 0.5 < Math.max(...ys);
                y++
            ) {
                const xs = [];
                tri.forEach(([a, b], j) => {
                    const [c, d] = tri[(j + 1) % 3];
                    if (b > y + 0.5 !== d > y + 0.5)
                        xs.push(a + ((c - a) * (y + 0.5 - b)) / (d - b));
                });
                for (
                    let x = Math.max(0, Math.ceil(Math.min(...xs) - 0.5));
                    x < w && x + 0.5 < Math.max(...xs);
                    x++
                )
                    pixels.add(y * w + x);
            }
        }
    }
    return pixels;
}
// At frame 128 only walker 4 switches. Its whole body lies within 13 m.
function checkWorld(a, b, w, h) {
    stubCanvas();
    const world = createWorld(scene);
    world.updateMatrixWorld();
    const meshes = [];
    world.traverseVisible((o) => {
        if (o.isMesh) meshes.push(o);
    });
    const ray = new Raycaster();
    ray.far = 13;
    let clear = 0;
    for (const pixel of new Set([...a, ...b])) {
        if (a.has(pixel) === b.has(pixel)) continue;
        ray.setFromCamera(
            {
                x: (2 * ((pixel % w) + 0.5)) / w - 1,
                y: 1 - (2 * (Math.floor(pixel / w) + 0.5)) / h,
            },
            camera,
        );
        if (!ray.intersectObjects(meshes, false).length) clear++;
    }
    console.log(scene.source_sha256, "frame 128 clear through 13 m", clear);
}
function difference(a, b) {
    let changed = 0;
    for (const p of a) if (!b.has(p)) changed++;
    for (const p of b) if (!a.has(p)) changed++;
    return changed;
}
for (const [w, h] of [
    [1201, 650],
    [1920, 1080],
]) {
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    let prev,
        total = 0,
        peak = 0;
    const gait = [],
        switches = [];
    for (let frame = 0; frame <= duration * 60; frame++) {
        const t = frame / 60;
        const { x, z, bearing, pitch } = walk(t),
            rad = Math.PI / 180;
        camera.position.set(x, EYE_HEIGHT, z);
        camera.lookAt(
            x + Math.cos(bearing * rad),
            EYE_HEIGHT + Math.tan(pitch * rad),
            z + Math.sin(bearing * rad),
        );
        camera.updateMatrixWorld();
        const far = centres.map((_, i) => {
            const p = pose(i, t);
            return Math.hypot(p.x - x, p.z - z) >= 12;
        });
        const count = far.filter(Boolean).length;
        total += count;
        peak = Math.max(peak, count);
        const crossing = prev && far.some((f, i) => f !== prev[i]);
        if (crossing || frame % 6 === 0) {
            update(t);
            const full = Array.from({ length: 132 }, (_, i) => {
                const m = new Matrix4();
                people.getMatrixAt(i, m);
                return m;
            });
            function simplify(flags) {
                return full.flatMap((m, i) => {
                    if (!flags[Math.floor(i / 11)]) return [m];
                    switch (i % 11) {
                        case 4:
                        case 8:
                            return [straight(m, full[i + 1])];
                        case 5:
                        case 9:
                            return [];
                        default:
                            return [m];
                    }
                });
            }
            const trial = simplify(far);
            assert.equal(trial.length, 132 - count * 2);
            const pixels = mask(trial, w, h);
            if (frame % 6 === 0)
                gait.push(difference(pixels, mask(full, w, h)));
            if (frame === 128 && w === 1201)
                checkWorld(pixels, mask(simplify(prev), w, h), w, h);
            if (crossing)
                switches.push([
                    frame,
                    far.flatMap((f, i) =>
                        f !== prev[i] ? [i, f ? "out" : "in"] : [],
                    ),
                    difference(pixels, mask(simplify(prev), w, h)),
                ]);
        }
        prev = far;
    }
    gait.sort((a, b) => a - b);
    console.log(
        w,
        h,
        "mean far",
        total / (duration * 60 + 1),
        "peak",
        peak,
        "gait samples",
        gait.length,
        "nonzero",
        gait.filter(Boolean).length,
        "median",
        gait[Math.floor(gait.length / 2)],
        "max",
        gait.at(-1),
    );
    console.log("frame, [walker, direction], changed pixels");
    switches.forEach((row) => console.log(...row));
}
