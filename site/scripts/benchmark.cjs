// @ts-nocheck: Playwright comes from the local browser installation.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [url, output, mode, screen] = process.argv.slice(2);
const full = screen === 'full';

async function run() {
    const browser = await chromium.launch({
        channel: 'chrome',
        headless: false,
        args: [
            '--ozone-platform=x11',
            '--mute-audio',
            '--ignore-gpu-blocklist',
            '--use-angle=gl-egl',
        ],
    });
    try {
        const page = await browser.newPage({
            viewport: full ? null : { width: 1280, height: 720 },
        });
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        const route = process.env.ROUTE ?? 'classic';
        await page.goto(url + '?profile=1&repeat=1&scale=' + mode + '&route=' + route);
        await page.waitForFunction(() => !document.querySelector('#start').disabled);
        const button = (name) => page.getByRole('button', { name, exact: true });
        await button(full ? 'Auto walk, full screen' : 'Auto walk').click();
        await page.waitForFunction(
            () => {
                const panel = document.querySelector('.profiler');
                return (
                    !panel.hidden && !panel.querySelector('p').textContent.startsWith('Auto walk:')
                );
            },
            undefined,
            { timeout: 600000 },
        );
        const status = await page.locator('.profiler p').textContent();
        if (!status.startsWith('Done.')) throw new Error(status);
        const download = page.waitForEvent('download');
        await button('Save JSON').click();
        await (await download).saveAs(output);
        if (errors.length) throw new Error(errors.join('\n'));
    } finally {
        await browser.close();
    }
}
run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
