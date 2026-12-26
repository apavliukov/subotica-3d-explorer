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
        await page.waitForTimeout(14000);
        for (const [stage, x, z, dx, dz, pitch] of [
            ['new', 78, -18, -17, 3, 0.14],
            ['blue', -29, -47, 1, -39, 0.06],
            ['park', -80, -43, -5, 5, 0.26],
        ]) {
            await page.evaluate(p => window.pose = p, { x, z, pitch, yaw: Math.atan2(-dx, -dz), stage });
            await page.waitForTimeout(1600);
            await page.locator('#world').screenshot({ path: prefix + '-' + stage + '.png' });
        }
    } finally {
        await browser.close();
    }
}
capture().catch(error => { console.error(error); process.exitCode = 1; });
