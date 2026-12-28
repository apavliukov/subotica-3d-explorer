// @ts-nocheck: browser script; the Playwright it loads by path is untyped.
// Photographs the first frame of the walk at each time of day, and the map,
// for the page to show while the scene loads, and the picture that a shared
// link shows. Run `make posters` from the repository root and commit
// src/assets/posters/ and public/social-preview.jpg.
//
// Options: PLAYWRIGHT_PACKAGE, the path of a Playwright package (default: the
// one in the global @playwright/cli), CHROME (/usr/bin/google-chrome) and
// CHROME_ARGS (--ignore-gpu-blocklist).
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { Euler, Quaternion } from 'three';
import { createServer } from 'vite';
import { READY_TIMES } from '../src/ui/presets.js';
import { EYE_HEIGHT } from '../src/world.js';
import { firstFrameFingerprint } from './first-frame.mjs';

const require = createRequire(import.meta.url);
const globalModules = () => execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim();
const { chromium } = require(
    process.env.PLAYWRIGHT_PACKAGE ?? `${globalModules()}/@playwright/cli/node_modules/playwright`,
);

const site = new URL('../', import.meta.url);
const posters = new URL('src/assets/posters/', site);
// The vertical field of view is fixed, so a narrower window sees the middle
// of this frame. The width covers windows up to 2.4:1.
const viewport = { width: 2160, height: 900 };
const QUALITY = 0.6;

// The shared picture: from the lawn by the Blue Fountain, where the whole
// tower fits. A place the visitor cannot stand on would fall back to the start.
const PREVIEW = {
    viewport: { width: 1200, height: 630 },
    time: 'golden',
    position: { x: -40, z: -70 },
    target: { x: 0, y: 18.5, z: -24 },
};

// Re-encodes a PNG in the page, which needs no image library here.
const encode = (page, png, type, quality) =>
    page.evaluate(
        async ([png, type, quality]) => {
            const image = new Image();
            image.src = `data:image/png;base64,${png}`;
            await image.decode();
            const canvas = document.createElement('canvas');
            canvas.width = image.width;
            canvas.height = image.height;
            canvas.getContext('2d').drawImage(image, 0, 0);
            return canvas.toDataURL(type, quality).split(',')[1];
        },
        [png, type, quality],
    );

async function save(url, base64) {
    const bytes = Buffer.from(base64, 'base64');
    await writeFile(url, bytes);
    console.log(`${url.pathname.split('/').at(-1)}: ${Math.round(bytes.length / 1024)} KB`);
}

// Opens the walk and photographs only the 3D view, over the whole window.
async function photograph(context, address) {
    const page = await context.newPage();
    await page.goto(address);
    await page.addStyleTag({
        content: `.viewport { position: fixed !important; inset: 0; height: auto !important;
            border: 0 !important; border-radius: 0 !important; }
            .viewport > :not(#world), .credits, .poster { display: none !important; }`,
    });
    await page.waitForSelector('#world.drawn', { timeout: 120000 });
    // The full-resolution frame follows, and the canvas finishes fading in.
    await page.waitForTimeout(2000);
    return { page, png: (await page.screenshot({ type: 'png' })).toString('base64') };
}

await mkdir(posters, { recursive: true });
// Taken first: an edit during the run must not pass for a photographed one.
const fingerprint = await firstFrameFingerprint(new URL('public/scene.json', site));
// The fingerprint's production build leaves this set, and the dev server then
// drops the code that places the camera for the shared picture.
process.env.NODE_ENV = 'development';
const server = await createServer({
    root: fileURLToPath(site),
    logLevel: 'warn',
    server: { host: '127.0.0.1', port: 0, hmr: false },
});
await server.listen();
const browser = await chromium.launch({
    executablePath: process.env.CHROME ?? '/usr/bin/google-chrome',
    args: [
        '--mute-audio',
        ...(process.env.CHROME_ARGS ?? '--ignore-gpu-blocklist').split(' ').filter(Boolean),
    ],
});
try {
    const base = `http://127.0.0.1:${server.httpServer.address().port}/`;
    for (const time of READY_TIMES) {
        const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
        const { page, png } = await photograph(context, `${base}?time=${time}&mute=1&clouds=mixed`);
        await save(
            new URL(`${time}.webp`, posters),
            await encode(page, png, 'image/webp', QUALITY),
        );
        if (time === READY_TIMES[0]) {
            const map = await page.evaluate(
                () => document.querySelector('#map').toDataURL('image/png').split(',')[1],
            );
            await save(new URL('map.webp', posters), await encode(page, map, 'image/webp', 0.85));
        }
        await context.close();
    }

    const { position, target } = PREVIEW;
    const [east, south] = [target.x - position.x, target.z - position.z];
    const pitch = Math.atan2(target.y - EYE_HEIGHT, Math.hypot(east, south));
    const angles = new Euler(pitch, Math.atan2(-east, -south), 0, 'YXZ');
    const look = new Quaternion().setFromEuler(angles).toArray();
    const context = await browser.newContext({ viewport: PREVIEW.viewport, deviceScaleFactor: 1 });
    // src/dev/keep-view.js starts the walk from here on the dev server.
    await context.addInitScript(
        (view) => sessionStorage.setItem('dev-kept-view', view),
        JSON.stringify({ ...position, look }),
    );
    const { page, png } = await photograph(
        context,
        `${base}?time=${PREVIEW.time}&mute=1&clouds=mixed`,
    );
    if (await page.evaluate(() => sessionStorage.getItem('dev-kept-view')))
        throw new Error('The walk ignored the viewpoint of the shared picture');
    await save(
        new URL('public/social-preview.jpg', site),
        await encode(page, png, 'image/jpeg', 0.85),
    );
} finally {
    await browser.close();
    await server.close();
}
await writeFile(
    new URL('fingerprint.json', posters),
    `${JSON.stringify({ firstFrame: fingerprint }, null, 4)}\n`,
);
