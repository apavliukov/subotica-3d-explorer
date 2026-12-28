// @ts-nocheck: uses the untyped Playwright from photo-studio.mjs.
// Photographs each local find in the walk for finds.html. Run it in site/,
// with find ids as arguments to retake only those, and commit
// src/assets/finds/. photo-studio.mjs lists the options.
import { mkdir } from 'node:fs/promises';
import { definitions } from '../src/finds/index.js';
import { encode, openStudio, photograph, save, standAt } from './photo-studio.mjs';

const pictures = new URL('../src/assets/finds/', import.meta.url);
const viewport = { width: 1920, height: 1440 };
const FIELD = 2 * Math.tan((72 / 2) * (Math.PI / 180));

// Metres from the find: where to stand, what to aim at, and the height of the
// picture there. The walk has one lens, so the frame is cropped to that height.
const SHOTS = {
    busker: { from: [0.9, -2.7], aim: [0.1, 1.02, 0], height: 2.3 },
    cat: { from: [2.2, 2.9], aim: [0.4, 0.45, 0.55], height: 2.1 },
    glove: { from: [0.9, 1.3], aim: [0, 0.38, 0], height: 0.75 },
    balloon: { from: [2.6, -3.2], aim: [0, 1, 0], height: 3 },
    wedding: { from: [-6.4, -4.6], aim: [-2.15, 1, 0.6], height: 5.7 },
    restorer: { from: [3.2, -2], aim: [0, 1.65, 0], height: 3.7 },
    visitor: { from: [1.6, -2.6], aim: [0, 1.1, 0], height: 2.4 },
    guide: { from: [-4.6, 3], aim: [0, 1.4, 0], height: 4.3 },
};

await mkdir(pictures, { recursive: true });
const wanted = process.argv.slice(2);
const { base, browser, close } = await openStudio();

async function shoot({ id, x, z }) {
    const { from, aim, height } = SHOTS[id];
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
    await standAt(
        context,
        { x: x + from[0], z: z + from[1] },
        { x: x + aim[0], y: aim[1], z: z + aim[2] },
    );
    const { page } = await photograph(context, `${base}?time=noon&mute=1`);
    // Finds appear once the walk starts.
    await page.evaluate(() => document.querySelector('#start').click());
    await page.waitForTimeout(2500);
    const distance = Math.hypot(from[0] - aim[0], from[1] - aim[2]);
    const share = Math.min(1, height / (distance * FIELD));
    const [w, h] = [viewport.width * share, viewport.height * share];
    const png = await page.screenshot({
        clip: { x: (viewport.width - w) / 2, y: (viewport.height - h) / 2, width: w, height: h },
    });
    await save(
        new URL(`${id}.webp`, pictures),
        await encode(page, png.toString('base64'), 'image/webp', 0.8),
    );
    await context.close();
}

try {
    const queue = definitions.filter(({ id }) => !wanted.length || wanted.includes(id));
    async function work() {
        for (let find = queue.shift(); find; find = queue.shift()) await shoot(find);
    }
    await Promise.all([work(), work()]);
} finally {
    await close();
}
