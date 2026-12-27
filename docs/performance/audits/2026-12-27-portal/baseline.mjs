// Inspect the production mesh without splitting its draw or changing its order.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
    createCityHallFacade,
    CITY_HALL_MAIN_BLOCK,
} from "../../../../site/src/buildings/city-hall-facade.js";
import { applyFinishes } from "../../../../site/src/kit/materials.js";

const scene = JSON.parse(
    readFileSync(
        new URL("../../../../site/public/scene.json", import.meta.url),
    ),
);
const part = scene.building_parts.find(
    (p) => p.osm_id === CITY_HALL_MAIN_BLOCK,
);
const { geometry, material } = createCityHallFacade(part);
applyFinishes(geometry);
assert.equal(geometry.index, null);
assert.equal(geometry.groups.length, 0);
const { position: p } = geometry.attributes;
const stride = Object.values(geometry.attributes).reduce(
    (sum, a) => sum + a.array.byteLength / p.count,
    0,
);
console.log(
    material.type,
    stride,
    "bytes/vertex",
    p.count / 3,
    "facade triangles",
);
assert(
    material.vertexColors &&
        !material.map &&
        material.normalMap &&
        material.roughnessMap === material.metalnessMap,
);

const length = Math.hypot(-17.79, 12.98);
function local(i) {
    const x = p.getX(i) + 18.505,
        z = p.getZ(i) + 24.06;
    return [
        (-17.79 * x + 12.98 * z) / length,
        p.getY(i),
        (-12.98 * x - 17.79 * z) / length,
    ];
}

// Sample a wall-normal projection at 2 mm cell centres, nearest layer first.
// Include projecting balcony brackets in the mask but exclude them from cost.
const mask = new Uint8Array(2690 * 2170);
const layers = new Map();
let previous = Infinity;
for (let i = 0; i < p.count; i += 3) {
    const points = [local(i), local(i + 1), local(i + 2)];
    if (
        !points.every(
            ([u, y, d]) =>
                Math.abs(u) < 2.691 && y < 4.42 && d > 0.049 && d < 0.141,
        )
    )
        continue;
    const depth = Math.round(points[0][2] * 100);
    assert(points.every(([, , d]) => Math.abs(d - depth / 100) < 0.00001));
    assert(depth <= previous);
    previous = depth;
    const layer = layers.get(depth) ?? {
        triangles: 0,
        samples: 0,
        exposed: 0,
        hiddenTriangles: 0,
    };
    layers.set(depth, layer);
    layer.triangles++;
    const before = layer.exposed;
    const vertices = points.map(([u, y]) => [(u + 2.69) * 500, y * 500]);
    const ys = vertices.map((v) => v[1]);
    for (
        let row = Math.max(0, Math.ceil(Math.min(...ys) - 0.5));
        row < Math.min(2170, Math.max(...ys) - 0.5);
        row++
    ) {
        const y = row + 0.5;
        const cuts = [];
        for (let j = 0; j < 3; j++) {
            const [x0, y0] = vertices[j],
                [x1, y1] = vertices[(j + 1) % 3];
            if (y0 > y !== y1 > y)
                cuts.push(x0 + ((x1 - x0) * (y - y0)) / (y1 - y0));
        }
        assert.equal(cuts.length, 2);
        for (
            let col = Math.max(0, Math.ceil(Math.min(...cuts) - 0.5));
            col < Math.min(2690, Math.max(...cuts) - 0.5);
            col++
        ) {
            const cell = row * 2690 + col;
            layer.samples++;
            if (!mask[cell]) layer.exposed++;
            mask[cell] = 1;
        }
    }
    if (layer.exposed === before) layer.hiddenTriangles++;
}
for (const [cm, layer] of layers) {
    assert.equal(layer.hiddenTriangles, 0);
    console.log(
        cm,
        layer.triangles,
        layer.samples / 250000,
        layer.exposed / 250000,
        layer.hiddenTriangles,
    );
}
assert.deepEqual(
    [...layers].map(([cm, l]) => [cm, l.triangles]),
    [
        [14, 6],
        [11, 30],
        [9, 11],
        [7, 11],
        [5, 11],
    ],
);
