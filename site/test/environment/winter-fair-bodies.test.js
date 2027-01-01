import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Color, Mesh, Raycaster, Vector3 } from 'three';
import { buildFairBody } from '../../src/environment/winter-fair-bodies.js';
import { detailGeometry, detailMaterial } from '../../src/kit/detail-mesh.js';
import { must } from '../must.js';

// Wall width, depth, ridge, display height, triangle ceiling (STALLS.md).
const dimensions = {
    log: [2.8, 2.4, 2.79, 0.93, 3200],
    plank: [2.45, 2.3, 2.7, 0.92, 3100],
    tent: [2.5, 2.5, 2.8, 0.9, 3000],
    nativity: [2.5, 2.5, 2.8, 0.09, 3000],
    grill: [3.6, 2.5, 2.65, 0.98, 3000],
    trailer: [5.2, 2.3, 2.85, 1.12, 3280],
    cake: [3.1, 2.85, 2.68, 0.98, 3360],
};

function close(actual, expected, tolerance = 0.001) {
    assert.ok(
        Math.abs(actual - expected) < tolerance,
        `${actual} should be within ${tolerance} of ${expected}`,
    );
}

for (const type of /** @type {(keyof typeof dimensions)[]} */ (Object.keys(dimensions))) {
    test(`winter fair ${type} faces +Z with a clear display, solid rear and pitched or flat cover`, () => {
        const [width, depth, height, sill, budget] = dimensions[type];
        const { parts, material, anchors } = buildFairBody({ type });
        assert.equal(material, detailMaterial);
        const geometry = detailGeometry(parts);
        const mesh = new Mesh(geometry, material);
        const triangles = geometry.getAttribute('position').count / 3;
        assert.ok(triangles <= budget, `${triangles} exceeds ${budget}`);
        assert.deepEqual(Object.keys(geometry.attributes).sort(), ['color', 'normal', 'position']);
        geometry.computeBoundingBox();
        const { min, max } = must(geometry.boundingBox);
        close(min.y, 0);
        close(max.y, height, 0.015);
        function hit(start, direction) {
            return must(
                new Raycaster(
                    new Vector3().fromArray(start),
                    new Vector3().fromArray(direction),
                ).intersectObject(mesh)[0],
            );
        }
        for (const side of [-1, 1]) {
            close(
                hit([side * 5, 1.36, -depth * 0.32], [-side, 0, 0]).point.x,
                (side * width) / 2,
                0.09,
            );
            assert.ok(must(hit([side * width * 0.32, 5, 0], [0, -1, 0]).face).normal.y > 0.8);
        }
        close(hit([0, 1.48, -5], [0, 0, 1]).point.z, -depth / 2, 0.06);
        assert.ok(hit([0, 1.48, 5], [0, 0, -1]).point.z < 0);
        const [x, y, z] = anchors.goods;
        close(y, sill);
        close(hit([x, 1.6, z], [0, -1, 0]).point.y, sill);
        if (type !== 'nativity') assert.ok(z >= depth / 2 - 0.17);
        assert.ok(anchors.sign[2] > 0);
        assert.ok(anchors.lights.length >= 2);
        for (const [, h, d] of anchors.lights) assert.ok(h >= 1.99 && d > 0);
    });
}

test('layout dimensions and roof variants survive merging into one coloured stretch', () => {
    const pink = buildFairBody({ type: 'log', variant: 'pink' });
    const grey = buildFairBody({ body: 'log', width: 3, depth: 2.6, variant: 'grey' });
    const custom = buildFairBody({
        type: 'tent',
        size: { width: 3, depth: 3 },
        colours: { roof: 0xab1234 },
    });
    close(grey.anchors.goods[2] - pink.anchors.goods[2], 0.1);
    close(custom.anchors.goods[2], 1.51);
    const geometry = detailGeometry([pink, grey, custom].flatMap((body) => body.parts));
    const colours = geometry.getAttribute('color');
    const palette = new Set();
    for (let i = 0; i < colours.count; i++)
        palette.add(new Color().fromBufferAttribute(colours, i).getHex());
    for (const shade of [0xb54e70, 0x979798, 0xab1234]) assert.ok(palette.has(shade));
});
