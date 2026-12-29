import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { BufferAttribute, BufferGeometry } from 'three';
import { SCULPTURES, strokesFingerprint } from '../../scripts/bake-sculptures.mjs';
import { addSculptures } from '../../src/buildings/library-sculptures.js';

test('the baked sculptures match their strokes', async () => {
    assert.ok(
        (await readFile(SCULPTURES, 'utf8')).includes(strokesFingerprint()),
        'The strokes changed: run pnpm bake-sculptures and commit the result',
    );
});

test('the figures face the square, fit under the balcony slab and are no mirror pair', () => {
    const geometry = new BufferGeometry();
    for (const name of ['position', 'normal', 'color']) {
        geometry.setAttribute(name, new BufferAttribute(new Float32Array(9), 3));
    }
    // Along this frontage x runs across, and z out from the wall.
    addSculptures(geometry, [-8, 0], [8, 0]);
    const { position, normal } = geometry.attributes;
    const faces = /** @type {BufferAttribute} */ (geometry.index).array;
    let outward = 0;
    const count = { left: 0, right: 0 };
    for (let i = 3; i < position.count; i++) {
        const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
        assert.ok(Math.abs(x) < 2.8 && y > 1.6 && y < 4.7 && z > 0 && z < 1.25);
        if (Math.abs(x) > 1) count[x < 0 ? 'left' : 'right']++;
    }
    for (let i = 3; i < faces.length; i += 3) {
        const [a, b, c] = faces.slice(i, i + 3);
        const [ax, ay] = [position.getX(a), position.getY(a)];
        const facing =
            (position.getX(b) - ax) * (position.getY(c) - ay) -
            (position.getY(b) - ay) * (position.getX(c) - ax);
        if (facing * (normal.getZ(a) + normal.getZ(b) + normal.getZ(c)) >= 0) outward++;
    }
    assert.ok(outward / (faces.length / 3) > 0.9, 'the winding follows the normals');
    assert.ok(count.left > 3000 && count.right > 3000);
    assert.notEqual(count.left, count.right);
});
