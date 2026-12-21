import assert from 'node:assert/strict';
import test from 'node:test';
import { reliefGeometry } from '../../src/kit/facade-relief.js';

test('opaque layers draw from the street inward, preserving ties and winding', () => {
    const { position, color, normal } = reliefGeometry([
        [
            [0, 0],
            [4, 0],
            (_, rectangle) => {
                rectangle(0, 0, 4, 2, '#0000ff', 0.125);
                rectangle(0, 0, 2, 2, '#ff0000', 0.25);
                rectangle(1, 0, 2, 2, '#00ff00', 0.25);
            },
        ],
    ]).attributes;
    assert.equal(position.count, 18);
    for (let i = 0; i < position.count; i++) {
        assert.equal(position.getZ(i), i < 12 ? 0.25 : 0.125);
        assert.equal(normal.getZ(i), 1);
        assert.equal(color.array[3 * i + Math.floor(i / 6)], 1);
    }
});

test('a bevel retains the authored sequence only on its own frontage', () => {
    const { position } = reliefGeometry([
        [
            [0, 0],
            [4, 0],
            (_, rectangle, polygon) => {
                rectangle(0, 0, 4, 2, '#ffffff', 0);
                polygon(
                    [
                        [0, 0],
                        [4, 0],
                        [4, 2, 0.5],
                    ],
                    '#ffffff',
                    0.25,
                );
            },
        ],
        [
            [4, 0],
            [4, 4],
            (_, rectangle) => {
                rectangle(0, 0, 4, 2, '#ffffff', 0);
                rectangle(0, 0, 4, 2, '#ffffff', 0.25);
            },
        ],
    ]).attributes;
    assert.equal(position.getZ(0), 0);
    assert.equal(position.getZ(8), 0.5);
    assert.equal(position.getX(9), 3.75);
    assert.equal(position.getX(15), 4);
});

test('reusing a reversed outline for a back face preserves both normals', () => {
    const { normal } = reliefGeometry([
        [
            [0, 0],
            [4, 0],
            (_, rectangle, polygon) => {
                const outline = [
                    [0, 0],
                    [4, 0],
                    [4, 2],
                ];
                polygon(outline, '#ffffff', 0.25);
                polygon(outline.reverse(), '#ffffff', 0);
            },
        ],
    ]).attributes;
    assert.equal(normal.getZ(0), 1);
    assert.equal(normal.getZ(3), -1);
});
