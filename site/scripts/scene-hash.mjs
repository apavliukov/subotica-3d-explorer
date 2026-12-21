// Hash every mesh the client builds from build/import/scene.json, to prove a
// refactor leaves the walk unchanged. Run from site/ before and after a change:
//
//   pnpm scene-hash > /tmp/before.txt
//   pnpm scene-hash | diff /tmp/before.txt -
//
// The first line holds the mesh count and the SHA-256 of their names, vertex
// attributes, indices and instance matrices; the rest lists the mesh names.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { InstancedMesh, Mesh } from 'three';

const scene = JSON.parse(
    readFileSync(new URL('../../build/import/scene.json', import.meta.url), 'utf8'),
);

// Canvas textures draw into a context that records nothing: the hash covers
// geometry only, so texture changes need a look in the browser.
const context = new Proxy(
    {},
    {
        get: (target, key) => (key in target ? target[key] : () => ({ addColorStop() {} })),
        set: (target, key, value) => ((target[key] = value), true),
    },
);
globalThis.document = /** @type {Document} */ (
    /** @type {unknown} */ ({
        createElement: () => ({ getContext: () => context, width: 0, height: 0 }),
    })
);

const { createWorld } = await import('../src/world.js');
const root = createWorld(scene);

const bytes = (array) => Buffer.from(array.buffer, array.byteOffset, array.byteLength);
const hash = createHash('sha256');
const names = [];
root.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    names.push(object.name);
    hash.update(`${object.name}|${object.count ?? ''}`);
    for (const [name, attribute] of Object.entries(object.geometry.attributes)) {
        hash.update(name);
        hash.update(bytes(attribute.array));
    }
    if (object.geometry.index) hash.update(bytes(object.geometry.index.array));
    if (object instanceof InstancedMesh) hash.update(bytes(object.instanceMatrix.array));
});

console.log(names.length, hash.digest('hex'));
console.log(names.filter(Boolean).sort().join('\n'));
