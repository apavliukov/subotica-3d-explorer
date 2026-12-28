import assert from 'node:assert/strict';
import test from 'node:test';
import { zoomView } from '../../src/ui/plan-map.js';

const plan = { x: -150, y: -150, size: 300 };

test('zooming keeps the focus in place and the view inside the plan', () => {
    const focus = { x: 45, z: -70 };
    const share = (view) => [(focus.x - view.x) / view.size, (focus.z - view.y) / view.size];
    const near = zoomView(plan, 100, plan, focus);
    assert.equal(near.size, 100);
    share(near).forEach((value, i) => assert.ok(Math.abs(value - share(plan)[i]) < 1e-9));

    const corner = { x: 50, y: 50, size: 100 };
    assert.deepEqual(zoomView(corner, 200, plan), { x: -50, y: -50, size: 200 });
    assert.deepEqual(zoomView(corner, 300, plan, focus), plan);
});
