import assert from "node:assert/strict";
import {
    mkdtempSync,
    readFileSync,
    symlinkSync,
    writeFileSync,
    rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { WebGLObjects } from "../../../../site/node_modules/three/src/renderers/webgl/WebGLObjects.js";
import { WebGLAttributes } from "../../../../site/node_modules/three/src/renderers/webgl/WebGLAttributes.js";
import { WebGLGeometries } from "../../../../site/node_modules/three/src/renderers/webgl/WebGLGeometries.js";
import { applyFinishes } from "../../../../site/src/kit/materials.js";
import { createCityHallFacade } from "../../../../site/src/buildings/city-hall-facade.js";
import scene from "../../../../site/public/scene.json" with { type: "json" };

const part = scene.building_parts.find(
    (p) => p.osm_type === "relation" && p.osm_id === 21304032,
);
const full = applyFinishes(createCityHallFacade(part).geometry);
const dir = mkdtempSync(tmpdir() + "/window-range-");
const site = new URL("../../../../site/", import.meta.url);
let stripped, mesh;
try {
    for (const path of ["node_modules", "src/kit"])
        symlinkSync(new URL(path, site), dir + "/" + path.split("/").at(-1));
    const source = readFileSync(
        new URL("src/buildings/city-hall-facade.js", site),
        "utf8",
    ).replaceAll("../kit/", "./kit/");
    const bars = [
        "rectangle(x - 0.035, sill + 0.18, 0.07, 1.87, masonry.wood, 0.07);",
        "rectangle(x - 0.03, 9.54, 0.06, 2.17, masonry.wood, 0.08);",
    ];
    for (const bar of bars) assert.equal(source.split(bar).length, 2);
    async function build(name, code) {
        const path = dir + "/" + name + ".mjs";
        writeFileSync(path, code);
        const result = (await import(path)).createCityHallFacade(part);
        applyFinishes(result.geometry);
        return result;
    }
    stripped = (
        await build(
            "stripped",
            bars.reduce((s, bar) => s.replace(bar, ""), source),
        )
    ).geometry;
    // Collect rectangle arguments per frontage, then emit them after all elevations.
    const trial = bars
        .reduce(
            (s, bar) =>
                s.replace(bar, bar.replace("rectangle(", "rectangle.enqueue(")),
            source,
        )
        .replace(
            "const north = frontage.map",
            `const panels = frontage.map(() => []);
            const tail = frontage.map(([a, b], i) => [
                a, b, (_, draw) => panels[i].forEach(args => draw(...args)),
            ]);
            const north = frontage.map`,
        )
        .replace(
            "([start, end, bays, entrance]) =>",
            "([start, end, bays, entrance], i) =>",
        )
        .replace(
            "=> drawFrontage(length, rectangle, polygon, bays, entrance),",
            `=> {
                rectangle.enqueue = (...args) => panels[i].push(args);
                drawFrontage(length, rectangle, polygon, bays, entrance);
            },`,
        )
        .replace(
            "[...north, ...elevations]",
            "[...north, ...elevations, ...tail]",
        );
    mesh = await build("trial", trial);
} finally {
    rmSync(dir, { recursive: true });
}

const g = mesh.geometry;
const names = Object.keys(full.attributes).sort();
const count = (geometry) => geometry.attributes.position.count;
assert.equal(count(stripped), 6822 * 3);
assert.equal(count(g), 6986 * 3);
for (const geometry of [full, stripped, g]) {
    assert.equal(geometry.index, null);
    assert.deepEqual(geometry.groups, []);
    assert.deepEqual(Object.keys(geometry.attributes).sort(), names);
    for (const name of names) {
        const a = geometry.attributes[name];
        assert.equal(a.count, count(geometry));
        assert.equal(a.itemSize, full.attributes[name].itemSize);
        assert.equal(a.normalized, full.attributes[name].normalized);
        assert.ok(a.array instanceof Float32Array);
    }
}
// Compare complete oriented triangles with multiplicity and exact float bits.
function triangles(geometry) {
    const rows = [];
    for (let i = 0; i < count(geometry); i += 3) {
        rows.push(
            names
                .map((name) => {
                    const { array, itemSize } = geometry.attributes[name];
                    return Buffer.from(
                        array.buffer,
                        array.byteOffset + i * itemSize * 4,
                        12 * itemSize,
                    ).toString("hex");
                })
                .join(""),
        );
    }
    return rows;
}
const rows = triangles(g);
assert.deepEqual(rows.slice(0, count(stripped) / 3), triangles(stripped));
assert.deepEqual(rows.sort(), triangles(full).sort());
console.log(names.join(" "), "exact prefix and full triangle multiset");

let bound,
    bytes = 0;
const live = new Set();
const gl = {
    createBuffer() {
        const b = {};
        live.add(b);
        return b;
    },
    bindBuffer(_, b) {
        bound = b;
    },
    bufferData(_, a) {
        assert.ok(live.has(bound));
        bytes += a.byteLength;
    },
    bufferSubData() {
        assert.fail("unexpected partial upload");
    },
    deleteBuffer(b) {
        assert.ok(live.delete(b));
    },
};
const info = { render: { frame: 0 }, memory: { geometries: 0 } };
const states = { releaseStatesOfGeometry() {} };
const attrs = WebGLAttributes(gl);
const objects = WebGLObjects(
    gl,
    WebGLGeometries(gl, attrs, info, states),
    attrs,
    states,
    info,
);
console.log("phase triangles buffers uploaded_bytes");
for (const [phase, reference] of [
    ["warm-up", stripped],
    ["repeat", stripped],
    ["extend", full],
    ["return", stripped],
    ["extend-again", full],
]) {
    bytes = 0;
    g.setDrawRange(0, count(reference));
    info.render.frame++;
    objects.update(mesh);
    assert.equal(live.size, names.length);
    assert.equal(
        bytes,
        phase === "warm-up"
            ? Object.values(full.attributes).reduce(
                  (n, a) => n + a.array.byteLength,
                  0,
              )
            : 0,
    );
    console.log(phase, g.drawRange.count / 3, live.size, bytes);
}
g.dispose();
assert.equal(live.size, 0);
