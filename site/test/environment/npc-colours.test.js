import assert from 'node:assert/strict';
import test from 'node:test';
import { palette } from '../../src/environment/npc-colours.js';

test('each load can vary colours while repeated parts keep the same shade', () => {
    const shades = [0x59372b, 0xeac09f, 0xad704c];
    const first = palette(shades, () => 0);
    const next = palette(shades, () => 0.99);
    const original = 0xba7751;
    assert.notEqual(first(original), next(original));
    assert.equal(first(original), shades[0]);
    assert.equal(first(original), shades[0]);
    assert.equal(first(0xefbd95), shades[1]);
    assert.equal(first(0x724233), shades[2]);
    assert.equal(first(0x694131), shades[0]);
    assert.equal(first(0xefbd95), shades[1]);
});
