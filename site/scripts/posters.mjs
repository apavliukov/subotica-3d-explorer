// @ts-nocheck: browser script; the Playwright it loads by path is untyped.
// Photographs the first frame of the walk at each time of day, and the map,
// for the page to show while the scene loads, and the picture that a shared
// link shows. Run `make posters` from the repository root and commit
// src/assets/posters/ and public/social-preview.jpg.
// photo-studio.mjs lists the options.
import { mkdir, writeFile } from 'node:fs/promises';
import { POSTER_SKY } from '../src/render/poster-sky.js';
import { READY_TIMES } from '../src/ui/presets.js';
import { firstFrameFingerprint } from './first-frame.mjs';
import { encode, openStudio, photograph, save, standAt } from './photo-studio.mjs';

const site = new URL('../', import.meta.url);
const posters = new URL('src/assets/posters/', site);
// The vertical field of view is fixed, so a narrower window sees the middle
// of this frame. The width covers windows up to 2.4:1.
const viewport = { width: 2160, height: 900 };
const sky = new URLSearchParams(POSTER_SKY);
const QUALITY = 0.6;

// The shared picture: across the north lawn, where the whole tower fits and the
// winter tent of the Blue Fountain stays small. A place the visitor cannot stand on
// would fall back to the start.
const PREVIEW = {
    viewport: { width: 1200, height: 630 },
    time: 'golden',
    position: { x: -33, z: -87 },
    target: { x: 0, y: 14, z: 0 },
};

await mkdir(posters, { recursive: true });
// Taken first: an edit during the run must not pass for a photographed one.
const fingerprint = await firstFrameFingerprint(new URL('public/scene.json', site));
const { base, browser, close } = await openStudio();
try {
    for (const time of READY_TIMES) {
        const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
        const { page, png } = await photograph(context, `${base}?time=${time}&mute=1&${sky}`);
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
    const context = await browser.newContext({ viewport: PREVIEW.viewport, deviceScaleFactor: 1 });
    await standAt(context, position, target);
    const { page, png } = await photograph(context, `${base}?time=${PREVIEW.time}&mute=1&${sky}`);
    if (await page.evaluate(() => sessionStorage.getItem('dev-kept-view')))
        throw new Error('The walk ignored the viewpoint of the shared picture');
    await save(
        new URL('public/social-preview.jpg', site),
        await encode(page, png, 'image/jpeg', 0.85),
    );
} finally {
    await close();
}
await writeFile(
    new URL('fingerprint.json', posters),
    `${JSON.stringify({ firstFrame: fingerprint }, null, 4)}\n`,
);
