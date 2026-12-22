// @ts-nocheck: browser script; the Playwright it loads by path is untyped.
// Photographs the first frame of the walk at each time of day, and the map,
// for the page to show while the scene loads. Run `make posters` from the
// repository root and commit src/assets/posters/.
//
// Options: PLAYWRIGHT_PACKAGE, the path of a Playwright package (default: the
// one in the global @playwright/cli), CHROME (/usr/bin/google-chrome) and
// CHROME_ARGS (--ignore-gpu-blocklist).
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { READY_TIMES } from '../src/ui/presets.js';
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

// Re-encodes a PNG as WebP in the page, which needs no image library here.
const toWebp = (page, png, quality) =>
    page.evaluate(
        async ([png, quality]) => {
            const image = new Image();
            image.src = `data:image/png;base64,${png}`;
            await image.decode();
            const canvas = document.createElement('canvas');
            canvas.width = image.width;
            canvas.height = image.height;
            canvas.getContext('2d').drawImage(image, 0, 0);
            return canvas.toDataURL('image/webp', quality).split(',')[1];
        },
        [png, quality],
    );

async function save(name, base64) {
    const bytes = Buffer.from(base64, 'base64');
    await writeFile(new URL(name, posters), bytes);
    console.log(`${name}: ${Math.round(bytes.length / 1024)} KB`);
}

await mkdir(posters, { recursive: true });
// Taken first: an edit during the run must not pass for a photographed one.
const fingerprint = await firstFrameFingerprint(new URL('public/scene.json', site));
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
        const page = await context.newPage();
        await page.goto(`${base}?time=${time}&mute=1`);
        // Only the 3D view, over the whole window.
        await page.addStyleTag({
            content: `.viewport { position: fixed !important; inset: 0; height: auto !important;
                border: 0 !important; border-radius: 0 !important; }
                .viewport > :not(#world), .credits, .poster { display: none !important; }`,
        });
        await page.waitForSelector('#world.drawn', { timeout: 120000 });
        // The full-resolution frame follows, and the canvas finishes fading in.
        await page.waitForTimeout(2000);
        const png = (await page.screenshot({ type: 'png' })).toString('base64');
        await save(`${time}.webp`, await toWebp(page, png, QUALITY));
        if (time === READY_TIMES[0]) {
            const map = await page.evaluate(
                () => document.querySelector('#map').toDataURL('image/png').split(',')[1],
            );
            await save('map.webp', await toWebp(page, map, 0.85));
        }
        await context.close();
    }
} finally {
    await browser.close();
    await server.close();
}
await writeFile(
    new URL('fingerprint.json', posters),
    `${JSON.stringify({ firstFrame: fingerprint }, null, 4)}\n`,
);
