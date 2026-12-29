import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installMonitor } from '../src/monitor.js';
import worker from '../worker.js';

const origin = 'https://example.org';
const filename = origin + '/assets/index-abc_1234.js';

test('runtime errors reach the Worker once without exception text', async (t) => {
    const log = t.mock.method(console, 'error', () => {});
    const browser = /** @type {EventTarget & { fetch: typeof fetch }} */ (new EventTarget());
    const send = t.mock.fn(
        /** @type {(path: string, options: RequestInit) => Promise<Response>} */
        (() => Promise.reject(new Error('offline'))),
    );
    browser.fetch = /** @type {typeof fetch} */ (/** @type {unknown} */ (send));
    installMonitor(browser, filename);
    for (const source of ['https://other.example/script.js', filename, filename]) {
        browser.dispatchEvent(
            Object.assign(new Event('error'), {
                filename: source,
                lineno: 2,
                colno: 42,
                message: 'private',
            }),
        );
    }
    browser.dispatchEvent(new Event('unhandledrejection'));
    assert.equal(send.mock.callCount(), 2);
    const [path, options] = send.mock.calls[0].arguments;
    assert.equal(options.credentials, 'omit');
    assert.equal(JSON.stringify(options).includes('private'), false);
    const request = new Request(origin + path, options);
    request.headers.set('Origin', origin);
    assert.equal((await worker.fetch(request)).status, 204);
    assert.deepEqual(log.mock.calls[0].arguments, [
        {
            event: 'walk-client-error',
            kind: 'runtime',
            bundle: 'index-abc_1234.js',
            location: '2:42',
        },
    ]);
});

test('the retired pages lead to their layers of the map and keep the language', async () => {
    const registry = readFileSync(new URL('../src/map/layers.js', import.meta.url), 'utf8');
    for (const [from, to] of [
        ['/sound', '/map?layer=sounds'],
        ['/places', '/map?layer=places'],
        ['/finds', '/map?layer=scenes'],
        ['/sound/', '/map?layer=sounds'],
        ['/finds.html?lang=hu', '/map?lang=hu&layer=scenes'],
    ]) {
        const response = await worker.fetch(new Request(origin + from));
        assert.equal(response.status, 301, from);
        assert.equal(response.headers.get('Location'), to);
        // Vite globs keep Node from importing the registry of layers.
        const layer = new URL(to, origin).searchParams.get('layer');
        assert.ok(registry.includes(`id: '${layer}'`), `No layer ${layer}`);
    }
});

test('unknown routes, cross-origin and invalid reports do not log', async (t) => {
    const log = t.mock.method(console, 'error', () => {});
    const url = origin + '/client-error';
    const headers = {
        Origin: origin,
        'X-Walk-Bundle': 'index-abc_1234.js',
        'X-Walk-Location': '0:0',
        'X-Walk-Error': 'private',
    };
    for (const [request, status] of [
        [new Request(origin), 404],
        [new Request(url), 405],
        [new Request(url, { method: 'POST' }), 403],
        [new Request(url, { method: 'POST', headers }), 400],
    ])
        assert.equal((await worker.fetch(request)).status, status);
    assert.equal(log.mock.callCount(), 0);
});
