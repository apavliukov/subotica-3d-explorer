import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { firstFrameFingerprint } from '../scripts/first-frame.mjs';
import { READY_TIMES } from '../src/ui/presets.js';

const posters = new URL('../src/assets/posters/', import.meta.url);

// Posters are retaken once per release, so CI allows stale ones on release branches.
const skip = process.env.ALLOW_STALE_POSTERS === '1' && 'stale posters are allowed here';

test('the loading posters show the current first frame', { skip }, async () => {
    const saved = JSON.parse(readFileSync(new URL('fingerprint.json', posters), 'utf8'));
    const current = await firstFrameFingerprint(
        new URL('../../build/import/scene.json', import.meta.url),
    );
    assert.ok(
        saved.firstFrame === current,
        'The scene or its rendering changed: run make posters and commit site/src/assets/posters/',
    );
});

test('every ready time of day has a poster on the page', () => {
    const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    for (const time of READY_TIMES) {
        assert.ok(existsSync(new URL(`${time}.webp`, posters)), `${time}.webp`);
        assert.ok(page.includes(`/src/assets/posters/${time}.webp`), `${time} in index.html`);
    }
});
