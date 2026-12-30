import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';

/** @import { Rolldown } from 'vite' */

// Everything here downloads before the walk can start. Load a heavy model
// through src/render/lazy-models.js instead of raising the limit for it.
const LIMIT_KB = 275;

test(`the code that the start waits for stays under ${LIMIT_KB} KB`, async () => {
    const result = /** @type {Rolldown.RolldownOutput} */ (
        await build({
            root: fileURLToPath(new URL('..', import.meta.url)),
            configFile: false,
            publicDir: false,
            logLevel: 'silent',
            mode: 'production',
            plugins: [
                {
                    // vite.config.js bakes the sky here, which takes long and adds one address.
                    name: 'no-sky-volume',
                    resolveId: (id) => (id === 'virtual:sky-volume' ? `\0${id}` : undefined),
                    load: (id) => (id === '\0virtual:sky-volume' ? 'export default ""' : undefined),
                },
            ],
            build: { write: false },
        })
    );
    const chunks = result.output.filter((file) => file.type === 'chunk');
    const start = new Set(chunks.filter((chunk) => chunk.isEntry));
    // A set also visits what is added on the way.
    for (const chunk of start) {
        for (const other of chunks) if (chunk.imports.includes(other.fileName)) start.add(other);
    }
    let size = 0;
    for (const { code } of start) size += gzipSync(code, { level: 9 }).length;
    assert.ok(size > 0 && size <= LIMIT_KB * 1000, `${(size / 1000).toFixed(1)} KB gzip`);
});
