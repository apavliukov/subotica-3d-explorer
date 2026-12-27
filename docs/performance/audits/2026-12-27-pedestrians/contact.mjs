import assert from "node:assert/strict";
import data from "../../../../site/public/scene.json" with { type: "json" };
import { createWorld } from "../../../../site/src/world.js";
import { stubCanvas } from "../../../../site/scripts/canvas-stub.mjs";
import { addDaylight } from "../../../../site/src/render/daylight.js";
import { createAnimationClock } from "../../../../site/src/render/animation-clock.js";
import { createWalkCamera } from "../../../../site/src/render/walk-view.js";
import {
    Raycaster,
    Vector3,
    Frustum,
    Matrix4,
} from "../../../../site/node_modules/three/build/three.module.js";
import { readFileSync } from "node:fs";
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
stubCanvas();
const scene = createWorld(data);
const light = addDaylight(scene);
const clock = createAnimationClock();
const gate = walkers(scene, clock);
const batch = scene.children.at(-1);
assert.equal(batch.count, 44);
const camera = createWalkCamera();
camera.aspect = 1201 / 650;
camera.updateProjectionMatrix();
camera.position.set(66, 1.65, -11);
camera.rotation.set((-12 * Math.PI) / 180, (-15 * Math.PI) / 180, 0, "YXZ");
camera.updateMatrixWorld();
const view = new Frustum().setFromProjectionMatrix(
    new Matrix4().multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
    ),
);
gate(view, true);
scene.updateMatrixWorld();
const paving = scene.children.filter(
    (o) => o.isMesh && !o.castShadow && o !== batch,
);
const down = new Vector3(0, -1, 0);
const ray = new Raycaster();
const shoe = new Matrix4();
console.log(data.source_sha256);
// A 34 by 20 cm ellipse, 1 mm above world zero. Sample its centre
// and two rings. Only planted shoes receive a contact patch.
function sample() {
    // The moving instances invalidate the raycaster's cached bound.
    batch.computeBoundingSphere();
    let planted = 0,
        exposed = 0,
        covered = 0,
        unsupported = 0;
    const heights = new Set();
    const clearByShoe = {};
    for (let i = 0; i < 44; i += 11)
        for (const index of [i + 3, i + 7]) {
            batch.getMatrixAt(index, shoe);
            if (shoe.elements[13] > 0.048001) continue;
            planted++;
            let clear = 0;
            for (let j = 0; j <= 32; j++) {
                const r = j === 0 ? 0 : j <= 16 ? 0.55 : 0.9;
                const a = (j * Math.PI) / 8;
                const p = new Vector3(
                    (r * 0.17 * Math.cos(a)) / 0.255,
                    0,
                    (r * 0.1 * Math.sin(a)) / 0.123,
                ).applyMatrix4(shoe);
                p.y = 0.25;
                ray.set(p, down);
                const hit = ray.intersectObjects(paving, false)[0];
                assert.ok(hit);
                heights.add(Math.round(hit.point.y * 1000));
                if (Math.abs(hit.point.y) > 1e-5) unsupported++;
                p.y = 0.001;
                ray.set(
                    camera.position,
                    p.clone().sub(camera.position).normalize(),
                );
                if (
                    !ray
                        .intersectObject(batch, false)
                        .some((h) => h.distance < camera.position.distanceTo(p))
                )
                    clear++;
            }
            clearByShoe[index] = clear;
            exposed += clear;
            if (!clear) covered++;
        }
    return {
        clearByShoe,
        planted,
        exposed,
        covered,
        unsupported,
        heights: [...heights],
    };
}
for (let k = 0; k < 8; k++) {
    if (k) {
        clock.advance(0.0625);
        clock.advance(0.0625);
    }
    const before = batch.instanceMatrix.array.slice();
    const baseline = sample();
    for (const time of ["golden", "dusk", "noon"]) {
        light(time);
        assert.deepEqual(batch.instanceMatrix.array, before);
        assert.deepEqual(sample(), baseline);
    }
    console.log(
        k / 8,
        "noon -> golden -> dusk -> noon",
        JSON.stringify(baseline),
    );
}
// First walker, shoe 3. Cross the stance boundary in the next cycle.
for (const t of [1.559, 1.561]) {
    while (t - clock.elapsed.value > 0.1) clock.advance(0.1);
    clock.advance(t - clock.elapsed.value);
    batch.getMatrixAt(3, shoe);
    const sole = shoe.elements[13] - 0.045;
    const lift = Math.max(0, sole - 0.003);
    const weight = Math.max(0, 1 - lift / 0.04) ** 2;
    if (t < 1.56) assert.ok(sample().clearByShoe[3] > 0);
    else assert.equal(sample().clearByShoe[3], undefined);
    assert.ok(weight > 0.999);
    console.log(
        t,
        "fade weight",
        weight,
        "sole mm",
        sole * 1000,
        "exposed samples",
        sample().clearByShoe[3] ?? "off",
    );
}
