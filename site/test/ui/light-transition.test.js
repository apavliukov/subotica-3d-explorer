import assert from 'node:assert/strict';
import test from 'node:test';
import { createLightTransition } from '../../src/ui/light-transition.js';

test('a season fade copies a fresh walk frame directly and redraws a discarded frame', (t) => {
    const calls = [];
    const canvas = { width: 1280, height: 720 };
    const copy = {
        style: {},
        getContext: () => ({
            drawImage(source) {
                assert.equal(source, canvas);
                calls.push('copy');
            },
        }),
        setAttribute() {},
        remove() {},
    };
    const browser = /** @type {any} */ (globalThis);
    const { document, matchMedia } = browser;
    t.after(() => {
        Object.assign(browser, { document, matchMedia });
    });
    browser.document = { createElement: () => copy };
    browser.matchMedia = () => ({ matches: false });
    const transition = createLightTransition({ append() {} }, canvas, () => calls.push('draw'));
    transition.capture(true);
    transition.capture();
    assert.deepEqual(calls, ['copy', 'draw', 'copy']);
});
