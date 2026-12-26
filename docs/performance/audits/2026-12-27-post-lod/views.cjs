const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [url, prefix] = process.argv.slice(2);
async function capture() {
    const browser = await chromium.launch({
        channel: 'chrome', headless: false,
        args: ['--ozone-platform=x11', '--mute-audio', '--ignore-gpu-blocklist', '--use-angle=gl-egl'],
    });
    try {
        const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
        page.on('pageerror', console.error);
        await page.goto(url + '?profile=1&repeat=1&scale=fixed&route=classic');
        await page.waitForFunction(() => !document.querySelector('#start').disabled);
        await page.getByRole('button', { name: 'Auto walk', exact: true }).click();
        await page.waitForTimeout(6000);
        for (const [stage, x, z, dx, dz, pitch] of [
            ['new', 78, -18, 18.16, 8.63, 0],
            ['blue', -29, -47, -11.82, -11.8, 0],
            ['oblique', -28.26, -55.83, 4.96, -2.97, -0.18],
            ['west', -54, -55.83, -4.3, -2.97, -0.18],
        ]) {
            await page.evaluate(p => window.pose = p, { x, z, pitch, yaw: Math.atan2(-dx, -dz), stage });
            await page.waitForTimeout(800);
            await page.locator('#world').screenshot({ path: prefix + '-' + stage + '.png' });
        }
        // Same west pose, but rebuild the shadow map with the current post levels.
        await page.evaluate(() => window.refreshShadow = true);
        await page.waitForFunction(() => window.refreshShadow === false);
        await page.waitForTimeout(800);
        await page.locator('#world').screenshot({ path: prefix + '-refresh.png' });
    } finally {
        await browser.close();
    }
}
capture().catch(error => { console.error(error); process.exitCode = 1; });
