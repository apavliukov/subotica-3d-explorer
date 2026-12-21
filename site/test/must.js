import assert from 'node:assert/strict';

/**
 * `value`, or a failed test when it is null or undefined.
 * @template T
 * @param {T} value
 * @returns {NonNullable<T>}
 */
export function must(value) {
    assert.ok(value !== null && value !== undefined, 'expected a value');
    return value;
}
