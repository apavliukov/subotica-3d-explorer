import { readFileSync } from "node:fs";
import { WebGLObjects } from "./node_modules/three/src/renderers/webgl/WebGLObjects.js";
import { WebGLAttributes } from "./node_modules/three/src/renderers/webgl/WebGLAttributes.js";
import { WebGLGeometries } from "./node_modules/three/src/renderers/webgl/WebGLGeometries.js";
import { applyFinishes } from "./src/kit/materials.js";
import { createCityHallFacade as base } from "./src/buildings/control.js";
import { createCityHallFacade as trial } from "./src/buildings/city-hall-facade.js";
const part = JSON.parse(readFileSync("public/scene.json")).building_parts.find(
    (p) => p.osm_id === 21304032 && p.osm_type === "relation",
);
const live = new Map();
let bound;
const gl = {
    createBuffer: () => ({}),
    bindBuffer(t, b) {
        bound = b;
    },
    bufferData(t, a) {
        live.set(bound, a.byteLength);
        console.log(
            Object.keys(mesh.geometry.attributes).find(
                (k) => mesh.geometry.attributes[k].array === a,
            ),
            a.byteLength,
        );
    },
    deleteBuffer(b) {
        live.delete(b);
    },
};
const info = { render: { frame: 0 }, memory: { geometries: 0 } },
    states = { releaseStatesOfGeometry() {} },
    attrs = WebGLAttributes(gl);
const objects = WebGLObjects(
    gl,
    WebGLGeometries(gl, attrs, info, states),
    attrs,
    states,
    info,
);
const mesh = base(part),
    old = mesh.geometry,
    next = trial(part).geometry;
for (const g of [old, next]) {
    applyFinishes(g);
    console.log(g.index, g.groups.length, g.attributes.position.count / 3);
}
for (const g of [old, old, next, next, null]) {
    if (g) {
        mesh.geometry = g;
        info.render.frame++;
        objects.update(mesh);
    } else old.dispose();
    console.log(
        info.render.frame,
        live.size,
        [...live.values()].reduce((a, b) => a + b, 0),
    );
}
