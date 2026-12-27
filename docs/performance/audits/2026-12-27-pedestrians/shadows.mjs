import assert from "node:assert/strict";
import data from "../../../../site/public/scene.json" with { type: "json" };
import { createWorld } from "../../../../site/src/world.js";
import { stubCanvas } from "../../../../site/scripts/canvas-stub.mjs";
import { addDaylight } from "../../../../site/src/render/daylight.js";
import { createAnimationClock } from "../../../../site/src/render/animation-clock.js";
import { createWalkCamera } from "../../../../site/src/render/walk-view.js";
import { WebGLShadowMap } from "../../../../site/node_modules/three/src/renderers/webgl/WebGLShadowMap.js";
import {
    PCFShadowMap,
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
const sun = scene.children.find((o) => o.isDirectionalLight);
const clock = createAnimationClock();
const gate = walkers(scene, clock);
const batch = scene.children.at(-1);
assert.equal(batch.count, 44);
const camera = createWalkCamera();
camera.aspect = 1201 / 650;
camera.updateProjectionMatrix();
// Keep Three's traversal and cache logic. Record draw submissions instead of rasterizing.
const noop = () => {};
let clears = 0,
    cached = [];
const renderer = {
    getRenderTarget: () => null,
    getActiveCubeFace: () => 0,
    getActiveMipmapLevel: () => 0,
    setRenderTarget: noop,
    state: {
        setBlending: noop,
        setScissorTest: noop,
        viewport: noop,
        buffers: {
            color: { setClear: noop },
            depth: { getReversed: () => false, setTest: noop },
        },
    },
    clear() {
        clears++;
        cached = [];
    },
    renderBufferDirect(cam, _, geometry, material, object) {
        assert.equal(cam, sun.shadow.camera);
        cached.push(object);
    },
};
const shadows = new WebGLShadowMap(
    renderer,
    { update: (o) => o.geometry },
    { maxTextureSize: 4096 },
);
shadows.enabled = true;
shadows.type = PCFShadowMap;
function frame(time, east, refresh, expected) {
    light(time);
    camera.position.set(...(east ? [78, 1.65, -18] : [66, 1.65, -11]));
    camera.rotation.set(
        ((east ? 26 : -12) * Math.PI) / 180,
        ((east ? -90 : -15) * Math.PI) / 180,
        0,
        "YXZ",
    );
    camera.updateMatrixWorld();
    gate(
        new Frustum().setFromProjectionMatrix(
            new Matrix4().multiplyMatrices(
                camera.projectionMatrix,
                camera.matrixWorldInverse,
            ),
        ),
        true,
    );
    assert.equal(batch.visible, !east);
    assert.equal(clock.active, !east);
    scene.updateMatrixWorld();
    const before = clears;
    shadows.render(sun.castShadow ? [sun] : [], scene, camera);
    assert.equal(clears - before, Number(refresh));
    assert.equal(sun.shadow.map.width, 4096);
    assert.equal(sun.shadow.map.height, 4096);
    assert(cached.some((o) => o !== batch));
    assert.equal(cached.includes(batch), expected);
    console.log(
        time,
        east ? "exit" : "visible",
        refresh ? "refresh" : "reuse",
        cached.length,
        "cached walker draws",
        cached.filter((o) => o === batch).length,
    );
}
console.log(data.source_sha256);
assert.equal(batch.castShadow, false);
for (const force of [false, true]) {
    console.log(force ? "forced caster" : "trial");
    if (force) batch.castShadow = true;
    frame("noon", false, true, force);
    const start = batch.instanceMatrix.array.slice();
    for (let i = 0; i < 20; i++) clock.advance(0.1);
    assert.notDeepEqual(batch.instanceMatrix.array, start);
    frame("noon", false, false, force);
    frame("noon", true, false, force);
    frame("golden", true, true, false);
    frame("golden", false, false, false);
    frame("noon", false, true, force);
    frame("golden", false, true, force);
    frame("golden", true, false, force);
    frame("dusk", true, false, force);
    assert.equal(sun.castShadow, false);
}
