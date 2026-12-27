import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createWalkCamera } from "../../../../site/src/render/walk-view.js";
import {
    Vector3,
    Matrix4,
} from "../../../../site/node_modules/three/build/three.module.js";

// Resolve the trial's bare import exactly as in the temporary site build.
const source = readFileSync(
    new URL("flock.mjs", import.meta.url),
    "utf8",
).replace(
    '"three"',
    JSON.stringify(
        import.meta
            .resolve("../../../../site/node_modules/three/build/three.module.js"),
    ),
);
const { makeFlock } = await import(
    "data:text/javascript," + encodeURIComponent(source)
);
let birds;
makeFlock({ add: (mesh) => (birds = mesh) }, { elapsed: { value: 0 } });
assert.equal(birds.count, 12);
const {
    index,
    attributes: { position },
} = birds.geometry;
const width = 1201,
    height = 650;
const camera = createWalkCamera();
camera.aspect = width / height;
camera.updateProjectionMatrix();
camera.position.set(78, 1.65, -18);

function project(id, time) {
    const matrix = new Matrix4();
    birds.getMatrixAt(id, matrix);
    const offset = new Vector3().setFromMatrixPosition(matrix);
    const angle = Math.atan2(offset.z, offset.x) + 1.7 * time;
    const radius = Math.hypot(offset.x, offset.z);
    const flap = 0.85 * Math.sin(29 * time + id * 2.4);
    return Array.from({ length: position.count }, (_, i) => {
        const p = new Vector3().fromBufferAttribute(position, i);
        if (Math.abs(p.x) > 0.1) {
            p.y = Math.abs(p.x) * Math.sin(flap);
            p.x *= Math.cos(flap);
        }
        const x = radius + p.x;
        p.set(
            x * Math.cos(angle) - p.z * Math.sin(angle),
            offset.y + p.y,
            x * Math.sin(angle) + p.z * Math.cos(angle),
        );
        p.add(birds.position).project(camera);
        assert(Math.abs(p.z) < 1);
        return [((1 + p.x) * width) / 2, ((1 - p.y) * height) / 2];
    });
}

function edge([x, y], [u, v], a, b) {
    return (u - x) * (b - y) - (v - y) * (a - x);
}
function mask(points) {
    const pixels = new Set();
    for (let i = 0; i < index.count; i += 3) {
        const tri = [0, 1, 2].map((j) => points[index.getX(i + j)]);
        const xs = tri.map((p) => p[0]),
            ys = tri.map((p) => p[1]);
        for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++)
            for (
                let x = Math.floor(Math.min(...xs));
                x < Math.max(...xs);
                x++
            ) {
                const sides = tri.map((p, j) =>
                    edge(p, tri[(j + 1) % 3], x + 0.5, y + 0.5),
                );
                if (Math.min(...sides) >= 0 || Math.max(...sides) <= 0)
                    pixels.add(y * width + x);
            }
    }
    return pixels;
}
function sample(time) {
    const vertices = Array.from({ length: birds.count }, (_, id) =>
        project(id, time),
    );
    const margin = Math.min(
        ...vertices
            .flat()
            .map(([x, y]) => Math.min(x, y, width - x, height - y)),
    );
    const masks = vertices.map(mask);
    const pairs = [];
    for (const [i, a] of masks.entries())
        for (let j = 0; j < i; j++) {
            const b = masks[j];
            const shared = [...a].filter((p) => b.has(p)).length;
            if (shared)
                pairs.push({
                    pair: [j, i],
                    shared,
                    fraction: shared / Math.min(a.size, b.size),
                });
        }
    return {
        points: vertices.flat(),
        margin,
        pairs,
        minArea: Math.min(...masks.map((m) => m.size)),
    };
}

for (const [name, bearing, pitch] of [
    ["theatre", -5, 15],
    ["sky", -60, 26],
]) {
    const a = (bearing * Math.PI) / 180;
    camera.lookAt(
        camera.position
            .clone()
            .add(
                new Vector3(
                    Math.cos(a),
                    Math.tan((pitch * Math.PI) / 180),
                    Math.sin(a),
                ),
            ),
    );
    camera.updateMatrixWorld();
    for (let step = 0; step < 4; step++) {
        const { points } = sample((step * Math.PI) / 58);
        const xs = points.map((p) => Math.floor(p[0])),
            ys = points.map((p) => Math.floor(p[1]));
        const box = [
            Math.min(...xs),
            Math.min(...ys),
            Math.max(...xs),
            Math.max(...ys),
        ];
        const ref = readFileSync(new URL("pixels.txt", import.meta.url), "utf8")
            .split("\n")
            .find((line) => line.startsWith(name + " " + step + " "))
            .split(" ")
            .map(Number);
        assert(box.every((v, i) => Math.abs(v - ref[i + 2]) <= 2));
        console.log(name, step, box, "vs observed", ref.slice(2, 6));
    }
    for (const hz of [60, 240]) {
        const frames = [];
        for (let i = 0; i / hz < (2 * Math.PI) / 1.7; i++)
            frames.push(sample(i / hz));
        for (const threshold of [0, 0.5]) {
            const runs = new Map();
            let affected = 0;
            let longest = 0,
                worst = { fraction: 0 };
            for (const [i, frame] of frames.entries()) {
                const hits = frame.pairs.filter((h) => h.fraction >= threshold);
                if (hits.length) affected++;
                for (const hit of hits) {
                    const key = hit.pair.join("-");
                    const prev = runs.get(key);
                    const length = prev?.end === i - 1 ? prev.length + 1 : 1;
                    runs.set(key, { end: i, length });
                    longest = Math.max(longest, length);
                    if (hit.fraction > worst.fraction) worst = { ...hit, i };
                }
            }
            console.log(
                JSON.stringify({
                    name,
                    hz,
                    frames: frames.length,
                    threshold,
                    affected,
                    distinctPairs: runs.size,
                    longest,
                    worst,
                    minArea: Math.min(...frames.map((f) => f.minArea)),
                    margin: Math.min(...frames.map((f) => f.margin)),
                }),
            );
        }
    }
}
