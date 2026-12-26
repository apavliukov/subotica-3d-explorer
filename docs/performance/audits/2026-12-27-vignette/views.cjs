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
            ['portal', -22, -29, 3.495, 4.94, 0.35],
            ['roof', -28.26, -55.83, 8.2, 28.84, 0.58],
            ['west', -29, -47, -350, 135, 0.18],
            ['square', 30, -51, -350, 135, 0.18],
            ['facade', -15, -35, 16.3, 10.8, 0.23],
        ]) {
            await page.evaluate(p => window.pose = p, { x, z, pitch, yaw: Math.atan2(-dx, -dz), stage });
            await page.waitForTimeout(800);
            await page.locator('#world').screenshot({ path: prefix + '-' + stage + '.png' });
        }
    } finally {
        await browser.close();
    }
}
capture().catch(error => { console.error(error); process.exitCode = 1; });
