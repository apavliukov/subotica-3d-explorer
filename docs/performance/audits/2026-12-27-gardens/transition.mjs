import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene from "../../../../site/public/scene.json" with { type: "json" };
import {
    addNorthwestGarden,
    northwestObstacles,
} from "../../../../site/src/environment/northwest-garden.js";
import { createFurnitureCollisionCheck } from "../../../../site/src/environment/street-furniture.js";
import { createWalkCamera } from "../../../../site/src/render/walk-view.js";
import {
    createCollisionCheck,
    EYE_HEIGHT,
} from "../../../../site/src/world.js";

const source = new URL(
    "../../../../site/src/environment/northwest-garden.js",
    import.meta.url,
);
const head = "        oval(x, 1.8, z, 0.14, 0.19, 0.16, color);";
const trial = readFileSync(source, "utf8")
    .replace(
        "import { BoxGeometry,",
        "import { Float32BufferAttribute, BoxGeometry,",
    )
    .replace(
        head,
        readFileSync(new URL("shoulders.js", import.meta.url), "utf8") + head,
    )
    .replace(
        "from 'three'",
        "from '" +
            new URL("../../node_modules/three/build/three.module.js", source) +
            "'",
    )
    .replaceAll("from '.", "from '" + new URL(".", source) + ".");
const candidate = await import(
    "data:text/javascript;base64," + Buffer.from(trial).toString("base64")
);
const camera = createWalkCamera();
camera.aspect = 16 / 9;
camera.updateProjectionMatrix();
const [x, z, r2] = northwestObstacles(scene.player_radius_m).at(-1);
const outside = createCollisionCheck(scene),
    occupied = createFurnitureCollisionCheck(scene);
function figure(build, count) {
    let p;
    build(
        {
            add(mesh) {
                if (mesh.name === "Northwest garden")
                    p = mesh.geometry.attributes.position;
            },
        },
        scene,
    );
    // Skip the fountain, five figures and the plinth counted in control.mjs.
    const vertices = Array.from({ length: count * 3 }, (_, i) =>
        camera.position.clone().fromBufferAttribute(p, 2376 * 3 + i),
    );
    assert(
        vertices.every(
            (v) => Math.hypot(v.x - x, v.z - z) < 0.65 && v.y > 0.09,
        ),
    );
    return vertices;
}
const models = [
    figure(addNorthwestGarden, 136),
    figure(candidate.addNorthwestGarden, 138),
];
// Highest intersection with any projected edge, including the unchanged head.
function envelope(vertices) {
    const top = new Float64Array(2049).fill(-Infinity);
    const points = vertices.map((v) => v.clone().project(camera));
    for (let i = 0; i < points.length; i++) {
        const a = points[i],
            b = points[i % 3 === 2 ? i - 2 : i + 1];
        const column = (v) => 1024 + (1024 * v.x * 640) / halfWidth;
        const l = column(a),
            r = column(b);
        if (l === r) continue;
        for (let j = Math.ceil(Math.min(l, r)); j <= Math.max(l, r); j++) {
            top[j] = Math.max(
                top[j],
                360 * (a.y + ((b.y - a.y) * (j - l)) / (r - l)),
            );
        }
    }
    return top;
}
let halfWidth;
console.log(scene.source_sha256);
console.log(
    "degrees height samples first_m last_m min_px max_px first_below_1px_m",
);
for (const degrees of [0, 45, 90]) {
    const angle = (degrees * Math.PI) / 180;
    const rows = [];
    for (let step = 0; step <= 1200; step++) {
        const d = Math.sqrt(r2) + 0.001 + step / 20;
        const px = x + d * Math.sin(angle),
            pz = z + d * Math.cos(angle);
        if (outside(px, pz) || occupied(px, pz)) break;
        camera.position.set(px, EYE_HEIGHT, pz);
        camera.lookAt(x, 1.65, z);
        camera.updateMatrixWorld();
        halfWidth = (0.65 * camera.projectionMatrix.elements[0] * 640) / d;
        const [a, b] = models.map(envelope);
        const differences = Array.from(a, (y, j) =>
            y === b[j] ? 0 : Math.abs(y - b[j]),
        );
        const delta = Math.max(...differences);
        assert(Number.isFinite(delta) && delta > 0);
        rows.push({ d, delta });
    }
    assert(rows.length);
    for (const height of [720, 1080]) {
        const values = rows.map((row) => (row.delta * height) / 720);
        console.log(
            degrees,
            height,
            rows.length,
            rows[0].d.toFixed(3),
            rows.at(-1).d.toFixed(3),
            Math.min(...values).toFixed(3),
            Math.max(...values).toFixed(3),
            rows[values.findIndex((v) => v < 1)]?.d.toFixed(3) ?? "-",
        );
    }
}
