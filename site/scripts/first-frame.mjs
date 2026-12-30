// The fingerprint of everything that draws the first frame of the walk and
// its map: the scene data and the client code that turns it into pixels. The
// code is bundled and minified first, so imports are followed by themselves
// and comments, formatting and unrelated interface code do not count.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

/** @import { Rolldown } from 'vite' */

const ENTRY = 'virtual:first-frame';
const site = fileURLToPath(new URL('..', import.meta.url));

// The parts main.js puts together for the first frame.
const CODE = `
export { createWorld, EYE_HEIGHT } from '/src/world.js';
export { addLivingSquare } from '/src/environment/living-square.js';
export { addWinterLights } from '/src/environment/winter-lights.js';
export { addSnow } from '/src/render/snow.js';
export { addDaylight } from '/src/render/daylight.js';
export { fogAt } from '/src/render/camera-flight.js';
export { createWalkComposer } from '/src/render/postprocessing.js';
export * from '/src/render/walk-view.js';
export { createFinds } from '/src/finds/index.js';
export { createPlaceSigns } from '/src/environment/place-sign.js';
export { createMinimap } from '/src/ui/minimap.js';
export { defaultBloom } from '/src/ui/presets.js';
`;

/** @param {string | URL} scenePath */
export async function firstFrameFingerprint(scenePath) {
    const result = /** @type {Rolldown.RolldownOutput} */ (
        await build({
            root: site,
            configFile: false,
            publicDir: false,
            logLevel: 'silent',
            mode: 'production',
            plugins: [
                {
                    name: 'first-frame',
                    resolveId: (id) => (id === ENTRY ? `\0${ENTRY}` : undefined),
                    load: (id) => (id === `\0${ENTRY}` ? CODE : undefined),
                },
            ],
            build: {
                write: false,
                minify: true,
                rolldownOptions: { input: ENTRY, preserveEntrySignatures: 'strict' },
            },
        })
    );
    const hash = createHash('sha256').update(await readFile(scenePath));
    // The welcome image also supplies the shield on the entrance gable.
    hash.update(
        await readFile(new URL('../src/assets/subotica-coat-of-arms.webp', import.meta.url)),
    );
    hash.update(await readFile(new URL('../src/assets/serbia.webp', import.meta.url)));
    for (const chunk of result.output) {
        hash.update(chunk.type === 'chunk' ? chunk.code : chunk.source);
    }
    return hash.digest('hex');
}
