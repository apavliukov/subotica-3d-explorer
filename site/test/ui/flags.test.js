import assert from 'node:assert/strict';
import test from 'node:test';
import { flagIcon, SERBIA } from '../../src/ui/flags.js';

test('both Serbian scripts use the state flag on the button and in the list', () => {
    for (const round of [false, true]) {
        const icon = flagIcon('sr', { round });
        assert.ok(icon.includes(`src="${SERBIA}"`));
        assert.equal(flagIcon('sr-Latn', { round }), icon);
    }
});
