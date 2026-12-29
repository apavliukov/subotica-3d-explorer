import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('the content security policy allows exactly the inline scripts of the pages', () => {
    const policy = read('public/_headers').match(/Content-Security-Policy: (.*)/)?.[1] ?? '';
    const scripts = policy.match(/script-src ([^;]*)/)?.[1] ?? '';
    const inline = ['index.html', 'map.html'].flatMap((page) =>
        [...read(page).matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
            ([, code]) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`,
        ),
    );
    assert.deepEqual(scripts.match(/'sha256-[^']*'/g), inline);
});
