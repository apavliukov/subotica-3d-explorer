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
import { stubCanvas } from './canvas-stub.mjs';

const scene = JSON.parse(
    readFileSync(new URL('../../build/import/scene.json', import.meta.url), 'utf8'),
);

// The hash covers geometry only, so texture changes need a look in the browser.
stubCanvas();
const { createWorld } = await import('../src/world.js');
const { addWinterLights } = await import('../src/environment/winter-lights.js');
const { createLazyModels } = await import('../src/render/lazy-models.js');
const { createSeason } = await import('../src/environment/season.js');
const { addWinterDecorations } = await import('../src/environment/winter-decorations.js');
const winter = createSeason();
const root = createWorld(scene, undefined, undefined, winter, undefined, addWinterDecorations);
addWinterLights(root, winter);
await createLazyModels(root).start();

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
