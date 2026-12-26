// @ts-nocheck: Playwright comes from the local browser installation.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [url, output, mode, screen, trace] = process.argv.slice(2);
const thermal = trace === 'thermal';
const full = screen === 'full';

async function run() {
    const options = {
        channel: 'chrome',
        headless: false,
        args: [
            '--ozone-platform=x11',
            '--mute-audio',
            '--ignore-gpu-blocklist',
            '--use-angle=gl-egl',
            ...(full ? ['--start-fullscreen'] : []),
        ],
    };
    // Chrome applies startup fullscreen to the initial window. Its no-sandbox
    // warning also consumes viewport space, even in fullscreen.
    const browser = full
        ? await chromium.launchPersistentContext('', {
              ...options,
              chromiumSandbox: true,
              viewport: null,
          })
        : await chromium.launch(options);
    try {
        const page = full
            ? browser.pages()[0]
            : await browser.newPage({ viewport: { width: 1280, height: 720 } });
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        const route = process.env.ROUTE ?? 'classic';
        const diagnostic = thermal ? '&thermal=1' : trace ? '&trace=noon' : '';
        await page.goto(url + '?profile=1&repeat=1&scale=' + mode + '&route=' + route + diagnostic);
        await page.waitForFunction(() => !document.querySelector('#start').disabled);
        const button = (name) => page.getByRole('button', { name, exact: true });
        if (trace && !thermal) {
            await browser.startTracing(page, {
                path: trace,
                categories: [
                    'blink.user_timing',
                    'devtools.timeline',
                    'toplevel',
                    'cc',
                    'viz',
                    'gpu',
                    'benchmark',
                ],
            });
        }
        await button(full ? 'Auto walk, full screen' : 'Auto walk').click();
        if (full) {
            await page.waitForFunction(
                () =>
                    document.fullscreenElement?.clientWidth === window.screen.width &&
                    document.fullscreenElement?.clientHeight === window.screen.height,
                undefined,
                { timeout: 10000 },
            );
        }
        await page.waitForFunction(
            () => {
                const panel = document.querySelector('.profiler');
                return (
                    !panel.hidden && !panel.querySelector('p').textContent.startsWith('Auto walk:')
                );
            },
            undefined,
            { timeout: thermal ? 900000 : 600000 },
        );
        if (trace && !thermal) await browser.stopTracing();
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
