// Stands in the opening view of a build in local Chrome and saves its profile.
//   PLAYWRIGHT_PACKAGE=... node local.mjs http://127.0.0.1:PORT/ OUTPUT.json LIGHT SECONDS
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [url, output, light, seconds] = process.argv.slice(2);
const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    args: ['--mute-audio', '--ignore-gpu-blocklist', '--use-angle=gl-egl'],
});
try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    page.on('pageerror', (error) => console.error(error.message));
    await page.goto(`${url}?profile=1&scale=adaptive&mute=1&clouds=cumulus&moon=full&time=${light}`);
    await page.waitForFunction(() => !document.querySelector('#start').disabled, null, { timeout: 60000 });
    await page.evaluate(() => {
        document.querySelector('#start').click();
        window.canvases = new Set();
        const canvas = document.querySelector('#world canvas');
        const look = () => {
            window.canvases.add(`${canvas.width}x${canvas.height}`);
            requestAnimationFrame(look);
        };
        setTimeout(look, 4000);
    });
    await page.waitForTimeout(5000);
    const press = (text) =>
        page.evaluate(
            (name) => [...document.querySelectorAll('.profiler button')].find((b) => b.textContent.startsWith(name)).click(),
            text,
        );
    await press('Record my walk');
    await page.waitForTimeout(Number(seconds) * 1000);
    await press('Record my walk').catch(() => press('Stop'));
    await page.waitForTimeout(1500);
    const [download] = await Promise.all([page.waitForEvent('download'), press('Save JSON')]);
    await download.saveAs(output);
    console.log(output, 'canvas sizes:', await page.evaluate(() => [...window.canvases].join(' ')));
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
} finally {
    await browser.close();
}
