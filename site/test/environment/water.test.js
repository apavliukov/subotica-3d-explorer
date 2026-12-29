import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../../build/import/scene.json' with { type: 'json' };
import {
    CylinderGeometry,
    Frustum,
    InstancedMesh,
    Matrix4,
    Mesh,
    MeshBasicMaterial,
    PerspectiveCamera,
    QuadraticBezierCurve3,
    Scene,
    Shape,
    Sphere,
    TubeGeometry,
    Vector2,
    Vector3,
} from 'three';
import {
    SPLASH_SEGMENTS,
    WATER_VIEW_DISTANCE,
    createSplashes,
    jetGeometry,
    waterBounds,
    waterInView,
} from '../../src/environment/water.js';
import { addNorthwestGarden } from '../../src/environment/northwest-garden.js';
import { addFountains } from '../../src/environment/fountains.js';
import { createWalkCamera, OPENING_TARGET } from '../../src/render/walk-view.js';
import { EYE_HEIGHT, polygons } from '../../src/world.js';

function frustumOf(camera) {
    camera.updateMatrixWorld();
    return new Frustum().setFromProjectionMatrix(
        new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
}

const blue = [new Sphere(new Vector3(-40.82, 1, -58.8), 12)];

test('water animates only when near and in view', () => {
    const camera = new PerspectiveCamera(72, 16 / 9, 0.15, 620);
    camera.position.set(-30, 1.65, -61);
    camera.lookAt(-40.82, 1, -58.8);
    assert.ok(waterInView(camera, frustumOf(camera), blue), 'facing the fountain close by');

    camera.position.set(-15, 1.65, -61);
    camera.lookAt(0, 1.65, -61);
    assert.ok(!waterInView(camera, frustumOf(camera), blue), 'facing away');

    camera.position.set(-40.82, 1.65, -58.8 + 12 + WATER_VIEW_DISTANCE + 5);
    camera.lookAt(-40.82, 1, -58.8);
    assert.ok(!waterInView(camera, frustumOf(camera), blue), 'too far to see ripples');
});

test('the dry jug grille adds no animated water to the garden', () => {
    const garden = new Scene();
    const before = waterBounds.length;
    addNorthwestGarden(garden, scene);
    assert.equal(waterBounds.length, before);
    assert.deepEqual(
        garden.children.map((mesh) => mesh.name),
        ['Northwest garden'],
    );
});

test('streams flow from nozzle to landing', () => {
    const arc = new TubeGeometry(
        new QuadraticBezierCurve3(new Vector3(0, 0, 0), new Vector3(1, 2, 0), new Vector3(2, 0, 0)),
        8,
        0.03,
        5,
    );
    const column = new CylinderGeometry(0.01, 0.02, 1.5, 5).translate(4, 0.75, 0);
    const geometry = jetGeometry([
        [arc, '#a2c5cf'],
        [column, '#cfdedb'],
    ]);
    const position = geometry.getAttribute('position');
    const flow = geometry.getAttribute('flow');
    assert.ok(geometry.getAttribute('color'));
    assert.equal(geometry.getAttribute('uv'), undefined);
    for (let i = 0; i < position.count; i++) {
        const x = position.getX(i);
        const y = position.getY(i);
        if (x < 3) {
            // Along the arc, flow grows from the start (x = 0) to the end (x = 2).
            if (y < 0.05)
                assert.ok(Math.abs(flow.getX(i) - x / 2) < 0.15, `arc flow at x ${x.toFixed(2)}`);
        } else {
            // Upright jets rise: flow is 0 at the nozzle and 1 at the top.
            assert.ok(Math.abs(flow.getX(i) - y / 1.5) < 1e-6);
        }
    }
});

test('splash rings stay within the triangle budget', () => {
    const points = Array.from({ length: 120 }, (_, i) => [i, 0.03, 0]);
    const splashes = createSplashes(points);
    assert.equal(splashes.count, 120);
    const triangles = splashes.count * SPLASH_SEGMENTS * 2;
    assert.ok(triangles < 10000, `${triangles} triangles`);
});

// The ceramic draws its tiles on a canvas, which Node lacks. The geometry does
// not depend on it.
function withoutCanvas(build) {
    /** @type {any} */
    const nothing = new Proxy(() => {}, {
        get: (_, key) => (key === Symbol.toPrimitive ? () => 0 : nothing),
        apply: () => nothing,
        set: () => true,
    });
    const global = /** @type {any} */ (globalThis);
    const { document } = global;
    global.document = { createElement: () => ({ getContext: () => nothing }) };
    try {
        build();
    } finally {
        global.document = document;
    }
}

test('the registered bounds hold all fountain water, so none stands still in view', () => {
    const world = new Scene();
    withoutCanvas(() => {
        for (const surface of scene.surfaces.filter(({ kind }) => kind === 'fountain')) {
            const shapes = polygons(surface.geometry).map(
                ([outline]) => new Shape(outline.slice(0, -1).map(([x, z]) => new Vector2(x, -z))),
            );
            addFountains(world, surface, shapes, () => new MeshBasicMaterial());
        }
    });
    let checked = 0;
    const point = new Vector3();
    const place = new Matrix4();
    world.traverse((object) => {
        if (!(object instanceof Mesh) || !/ (water|jets|splashes)$/.test(object.name)) return;
        const position = object.geometry.getAttribute('position');
        const copies = object instanceof InstancedMesh ? object.count : 1;
        for (let copy = 0; copy < copies; copy++) {
            if (object instanceof InstancedMesh) object.getMatrixAt(copy, place);
            else place.identity();
            for (let i = 0; i < position.count; i++) {
                point.fromBufferAttribute(position, i).applyMatrix4(place);
                assert.ok(
                    waterBounds.some((sphere) => sphere.containsPoint(point)),
                    `${object.name} at ${point.toArray().map(Math.round)}`,
                );
                checked++;
            }
        }
    });
    assert.ok(checked > 10000);

    // The opening view shows the south bowl at the right edge, also in a
    // window narrower than 16:9.
    const camera = createWalkCamera();
    camera.aspect = 5 / 3;
    camera.updateProjectionMatrix();
    camera.position.set(scene.spawn[0], EYE_HEIGHT, scene.spawn[1]);
    camera.lookAt(...OPENING_TARGET);
    assert.ok(waterInView(camera, frustumOf(camera)));
});
