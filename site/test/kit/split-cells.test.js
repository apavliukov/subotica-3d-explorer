import assert from 'node:assert/strict';
import test from 'node:test';
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { splitIntoCells } from '../../src/kit/split-cells.js';

test('cells keep every triangle whole, in order and with its attributes', () => {
    const triangle = (x, z) => [x, 0, z, x + 1, 0, z, x, 3, z + 1];
    // The second triangle crosses x = 10, with its centre in the first cell.
    const corners = [triangle(1, 1), triangle(9.5, 1), triangle(-5, 1), triangle(2, 2)];
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(corners.flat(), 3));
    const ids = corners.flatMap((_, i) => [i, i, i, i, i, i]);
    geometry.setAttribute('uv', new Float32BufferAttribute(ids, 2));

    const cells = splitIntoCells(geometry, 10).map((cell) => ({
        position: [...cell.getAttribute('position').array],
        ids: [...cell.getAttribute('uv').array].filter((_, i) => i % 6 === 0),
    }));
    assert.deepEqual(
        cells.map((cell) => cell.ids),
        [[0, 1, 3], [2]],
    );
    for (const { position, ids } of cells) {
        assert.deepEqual(
            position,
            ids.flatMap((id) => corners[id]),
        );
    }
});
