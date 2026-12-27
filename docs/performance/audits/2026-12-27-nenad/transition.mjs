import assert from "node:assert/strict";
import scene from "../../../../site/public/scene.json" with { type: "json" };
import {
    addMonument,
    monumentObstacle,
} from "../../../../site/src/environment/jovan-nenad.js";
import { createFurnitureCollisionCheck } from "../../../../site/src/environment/street-furniture.js";
import { readFileSync } from "node:fs";
import { createWalkCamera } from "../../../../site/src/render/walk-view.js";
import {
    createCollisionCheck,
    EYE_HEIGHT,
} from "../../../../site/src/world.js";

const camera = createWalkCamera();
camera.aspect = 16 / 9;
const [x, z, radiusSquared] = monumentObstacle(scene.player_radius_m);
const outside = createCollisionCheck(scene);
const occupied = createFurnitureCollisionCheck(scene);
assert(occupied(x, z));
console.log(scene.source_sha256);
console.log(
    "centre, player radius, exclusion radius",
    x,
    z,
    scene.player_radius_m,
    Math.sqrt(radiusSquared),
);

const source = new URL(
    "../../../../site/src/environment/jovan-nenad.js",
    import.meta.url,
);
const original = readFileSync(source, "utf8");
const start = original.indexOf("        for (let i = -2;");
const end = original.indexOf("    }\n    for (const side", start);
assert(start > 0 && end > start);
const hem = readFileSync(new URL("hem.js", import.meta.url), "utf8").replace(
    "TINTED",
    "true",
);
const trial = (original.slice(0, start) + hem + original.slice(end))
    .replace("BoxGeometry,", "BoxGeometry, BufferGeometry,")
    .replace(
        "from 'three'",
        "from '" +
            new URL("../../node_modules/three/build/three.module.js", source) +
            "'",
    )
    .replaceAll("from '../kit/", "from '" + new URL("../kit/", source));
const tinted = await import(
    "data:text/javascript;base64," + Buffer.from(trial).toString("base64")
);
// Skip the base, ledges and attendants counted in control.mjs.
const prefix = 3464 + 1128;
function ruler(build, total) {
    let geometry;
    build({
        add(mesh) {
            geometry = mesh.geometry;
        },
    });
    const { position: p, color } = geometry.attributes;
    assert.equal(p.count, 3 * total);
    return Array.from({ length: (total - prefix) * 3 }, (_, k) => {
        const i = prefix * 3 + k;
        return {
            v: camera.position.clone().set(p.getX(i), p.getY(i), p.getZ(i)),
            shade: color.getX(i),
        };
    });
}
const models = [ruler(addMonument, 5468), ruler(tinted.addMonument, 5412)];
const bearing = Math.atan2(0.61, 0.79);
camera.updateProjectionMatrix();
// Intersect projected triangles with a horizontal line through the lower cloak.
// Resolve nearest surface at each pixel centre using interpolated NDC depth.
function scan(model, width, y) {
    const depth = new Float64Array(width).fill(Infinity);
    const pixels = new Float32Array(width);
    const points = model.map(({ v }) => v.clone().project(camera));
    for (let i = 0; i < points.length; i += 3) {
        const cuts = [];
        for (let j = 0; j < 3; j++) {
            const a = points[i + j],
                b = points[i + ((j + 1) % 3)];
            if (a.y > y === b.y > y) continue;
            const t = (y - a.y) / (b.y - a.y);
            cuts.push([
                ((1 + a.x + t * (b.x - a.x)) * width) / 2,
                a.z + t * (b.z - a.z),
            ]);
        }
        if (!cuts.length) continue;
        const [[l, near], [r, far]] = cuts.sort((a, b) => a[0] - b[0]);
        for (let col = Math.ceil(l - 0.5); col + 0.5 < r; col++) {
            const d = near + ((far - near) * (col + 0.5 - l)) / (r - l);
            if (d < depth[col]) {
                depth[col] = d;
                pixels[col] = model[i].shade;
            }
        }
    }
    return pixels;
}
function delta(a, b) {
    let edge = 0,
        shade = 0;
    for (let i = 0; i < a.length; i++) {
        if (!a[i] !== !b[i]) edge++;
        else if (a[i] !== b[i]) shade++;
    }
    return [edge, shade];
}
console.log(
    "width, distance m, same pose edge/shade, approach switch vs production, retreat switch vs tinted",
);
for (const width of [1280, 1920]) {
    const path = new Map();
    for (let cm = 700; cm <= 1775; cm += 5) {
        const px = x + (cm / 100) * Math.sin(bearing),
            pz = z + (cm / 100) * Math.cos(bearing);
        assert(!outside(px, pz) && !occupied(px, pz));
        camera.position.set(px, EYE_HEIGHT, pz);
        camera.lookAt(x, 5, z);
        camera.updateMatrixWorld();
        const y = camera.position.clone().set(x, 6.55, z).project(camera).y;
        path.set(
            cm,
            models.map((m) => scan(m, width, y)),
        );
    }
    const excess = [[], []];
    for (let cm = 705; cm <= 1770; cm += 5) {
        const [a, b] = path.get(cm);
        const approach = path.get(cm + 5)[0],
            retreat = path.get(cm - 5)[1];
        for (const [index, previous, next, fixed] of [
            [0, approach, b, a],
            [1, retreat, a, b],
        ]) {
            const change = delta(previous, next),
                motion = delta(previous, fixed);
            excess[index].push(change.map((n, j) => n - motion[j]));
        }
    }
    for (const [i, values] of excess.entries()) {
        console.log(
            width,
            i ? "retreat" : "approach",
            values.length,
            "minimum excess edge/shade",
            ...[0, 1].map((j) => Math.min(...values.map((pair) => pair[j]))),
        );
    }
    for (const cm of [800, 1000, 1200, 1400, 1600, 1770]) {
        const [a, b] = path.get(cm);
        const approach = path.get(cm + 5)[0],
            retreat = path.get(cm - 5)[1];
        console.log(
            width,
            cm / 100,
            ...[
                delta(a, b),
                delta(approach, b),
                delta(approach, a),
                delta(retreat, a),
                delta(retreat, b),
            ].map((pair) => pair.join("/")),
        );
    }
}
