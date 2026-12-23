import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { defineConfig } from 'vite';
import { stubCanvas } from './scripts/canvas-stub.mjs';

/** @import { Plugin } from 'vite' */

const site = import.meta.dirname;
const root = resolve(site, '..');

/**
 * Regenerates the scene when the survey data or the import scripts change and
 * tells open pages about the result. `make dev` passes the watched files in
 * SCENE_INPUTS; without it the dev server leaves the scene alone.
 *
 * @returns {Plugin}
 */
function watchScene() {
    const inputs = (process.env.SCENE_INPUTS ?? '')
        .split(/\s+/)
        .filter(Boolean)
        .map((path) => resolve(root, path));
    const readScene = () => readFile(resolve(root, 'site/public/scene.json'));
    const runImport = () =>
        new Promise((done) => {
            const make = spawn('make', ['site/public/scene.json'], { cwd: root, stdio: 'inherit' });
            make.on('error', () => done(false));
            make.on('close', (code) => done(code === 0));
        });
    return {
        name: 'watch-scene',
        apply: 'serve',
        async configureServer(server) {
            if (!inputs.length) return;
            // The scene open pages are taken to show.
            let shown = await readScene();
            let running = false;
            let pending = false;
            /** @type {ReturnType<typeof setTimeout> | undefined} */
            let timer;

            async function regenerate() {
                // A save during an import starts another one after it.
                pending = true;
                if (running) return;
                running = true;
                let ok = true;
                while (pending) {
                    pending = false;
                    ok = await runImport();
                }
                running = false;
                if (!ok) {
                    server.ws.send('scene:failed');
                    return;
                }
                const scene = await readScene();
                // An edit that leaves the scene the same needs no reload.
                server.ws.send(scene.equals(shown) ? 'scene:unchanged' : 'scene:updated');
                shown = scene;
            }

            server.watcher.add(inputs);
            server.watcher.on('all', (event, path) => {
                if (event === 'unlink' || !inputs.includes(resolve(path))) return;
                clearTimeout(timer);
                timer = setTimeout(regenerate, 200);
            });
        },
    };
}

/**
 * Serves `virtual:sky-volume`, the address of the file that the sky shading
 * reads (src/render/sky-shading.js). A build bakes it once from its own scene;
 * the dev server bakes it again after an edit to the scene or its code.
 *
 * @returns {Plugin}
 */
function bakeSkyVolume() {
    const id = 'virtual:sky-volume';
    const devPath = '/sky-volume.bin';
    let serving = false;
    async function bake(load) {
        stubCanvas();
        const data = JSON.parse(await readFile(resolve(site, 'public/scene.json'), 'utf8'));
        const [{ createWorld }, { bakeSky }] = await Promise.all([
            load('/src/world.js'),
            load('/scripts/bake-sky.mjs'),
        ]);
        return gzipSync(bakeSky(createWorld(data)), { level: 9 });
    }
    return {
        name: 'bake-sky-volume',
        configResolved(config) {
            serving = config.command === 'serve';
        },
        resolveId: (source) => (source === id ? `\0${id}` : undefined),
        async load(module) {
            if (module !== `\0${id}`) return undefined;
            if (serving) return `export default ${JSON.stringify(devPath)};`;
            const source = await bake(
                (path) => import(pathToFileURL(resolve(site, `.${path}`)).href),
            );
            const file = this.emitFile({ type: 'asset', name: 'sky-volume.bin', source });
            return `export default import.meta.ROLLUP_FILE_URL_${file};`;
        },
        configureServer(server) {
            /** @type {Buffer | null} */
            let baked = null;
            server.watcher.on('all', () => (baked = null));
            server.middlewares.use(devPath, async (_request, response, next) => {
                try {
                    baked ??= await bake((path) => server.ssrLoadModule(path));
                    response.setHeader('Content-Type', 'application/octet-stream');
                    response.end(baked);
                } catch (error) {
                    next(error);
                }
            });
        },
    };
}

/**
 * Drops the loading poster when an edit reloads the page at a kept
 * position (src/dev/keep-view.js): the poster shows the start of the walk.
 *
 * @returns {Plugin}
 */
function skipPosterForKeptView() {
    return {
        name: 'skip-poster-for-kept-view',
        apply: 'serve',
        transformIndexHtml: () => [
            {
                tag: 'script',
                injectTo: 'body-prepend',
                children: `if (sessionStorage.getItem('dev-kept-view'))
                    delete document.documentElement.dataset.poster;`,
            },
        ],
    };
}

export default defineConfig({
    base: './',
    plugins: [watchScene(), bakeSkyVolume(), skipPosterForKeptView()],
});
