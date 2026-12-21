import assert from 'node:assert/strict';
import test from 'node:test';
import {
    CylinderGeometry,
    Frustum,
    Matrix4,
    PerspectiveCamera,
    QuadraticBezierCurve3,
    Sphere,
    TubeGeometry,
    Vector3,
} from 'three';
import {
    SPLASH_SEGMENTS,
    WATER_VIEW_DISTANCE,
    createSplashes,
    jetGeometry,
    waterInView,
} from '../../src/environment/water.js';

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
    assert.ok(waterInView(camera, frustumOf(camera), blue), 'facing the fountain from the spawn');

    camera.position.set(-15, 1.65, -61);
    camera.lookAt(0, 1.65, -61);
    assert.ok(!waterInView(camera, frustumOf(camera), blue), 'facing away');

    camera.position.set(-40.82, 1.65, -58.8 + 12 + WATER_VIEW_DISTANCE + 5);
    camera.lookAt(-40.82, 1, -58.8);
    assert.ok(!waterInView(camera, frustumOf(camera), blue), 'too far to see ripples');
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
