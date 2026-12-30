// @ts-nocheck: browser script; the Playwright it loads by path is untyped.
// The walk on a dev server in local Chrome, for the scripts that photograph it.
//
// Options: PLAYWRIGHT_PACKAGE, the path of a Playwright package (default: the
// one in the global @playwright/cli), CHROME (/usr/bin/google-chrome) and
// CHROME_ARGS (--ignore-gpu-blocklist).
import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { Euler, Quaternion } from 'three';
import { createServer } from 'vite';
import { EYE_HEIGHT } from '../src/world.js';

const require = createRequire(import.meta.url);
const globalModules = () => execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim();
const { chromium } = require(
    process.env.PLAYWRIGHT_PACKAGE ?? `${globalModules()}/@playwright/cli/node_modules/playwright`,
);

export async function openStudio() {
    // A production build in the same process leaves this set, and the dev server
    // then drops the code that places the camera.
    process.env.NODE_ENV = 'development';
    const server = await createServer({
        root: fileURLToPath(new URL('../', import.meta.url)),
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
    return {
        base: `http://127.0.0.1:${server.httpServer.address().port}/`,
        browser,
        async close() {
            await browser.close();
            await server.close();
        },
    };
}

// Starts the walk at `position`, facing `target`, through src/dev/keep-view.js.
// A place the visitor cannot stand on falls back to the start.
export async function standAt(context, position, target) {
    const [east, south] = [target.x - position.x, target.z - position.z];
    const pitch = Math.atan2(target.y - EYE_HEIGHT, Math.hypot(east, south));
    const angles = new Euler(pitch, Math.atan2(-east, -south), 0, 'YXZ');
    const look = new Quaternion().setFromEuler(angles).toArray();
    await context.addInitScript(
        (view) => sessionStorage.setItem('dev-kept-view', view),
        JSON.stringify({ x: position.x, z: position.z, look }),
    );
}

// Re-encodes a PNG in the page, which needs no image library here.
export const encode = (page, png, type, quality) =>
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

export async function save(url, base64) {
    const bytes = Buffer.from(base64, 'base64');
    await writeFile(url, bytes);
    console.log(`${url.pathname.split('/').at(-1)}: ${Math.round(bytes.length / 1024)} KB`);
}

// Opens the walk and photographs only the 3D view, over the whole window.
export async function photograph(context, address) {
    const page = await context.newPage();
    const url = new URL(address);
    url.searchParams.set('npc', 'fixed');
    await page.goto(url.href);
    await page.addStyleTag({
        content: `.viewport { position: fixed !important; inset: 0; height: auto !important;
            border: 0 !important; border-radius: 0 !important; }
            .viewport > :not(#world), .credits, .poster { display: none !important; }`,
    });
    // Set after the first frame, once the lazy models have arrived or failed.
    await page.waitForSelector('#world.complete', { timeout: 120000 });
    // The full-resolution frame follows, and the canvas finishes fading in.
    await page.waitForTimeout(2000);
    return { page, png: (await page.screenshot({ type: 'png' })).toString('base64') };
}
