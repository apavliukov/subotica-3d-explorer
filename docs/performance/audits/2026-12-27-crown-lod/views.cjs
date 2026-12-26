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
        const height = await page.evaluate(() => window.audit.height());
        const shot = async name => {
            await page.waitForTimeout(1200);
            console.log(name, height, await page.evaluate(() => [window.tips, document.querySelector('#world canvas').width]));
            await page.locator('#world canvas').first().screenshot({ path: prefix + '-' + name + '.png' });
        };
        // Look west at (-64, -62) from both sides of the hysteresis band.
        let previous;
        for (const [name, pixels] of [['far',44],['in',54],['near',65],['out',54],['back',44]]) {
            const d = 2.08 * height / Math.tan(Math.PI / 5) / pixels;
            const x = -64 + Math.sqrt(d*d - 3.05*3.05);
            await page.evaluate(async ([start,end]) => {
                const steps = Math.max(1, Math.ceil(Math.abs(end-start)/0.15));
                for(let i=1;i<=steps;i++){
                    window.pose = {x:start+(end-start)*i/steps,z:-62,yaw:Math.PI/2,pitch:0.08,stage:'park'};
                    await new Promise(requestAnimationFrame);
                }
            }, [previous ?? x,x]);
            previous = x;
            await shot(name);
        }
        await page.evaluate(() => window.pose = {x:-93,z:-55,yaw:0,pitch:-0.22,stage:'park'});
        await shot('park');
        await page.evaluate(() => window.refreshShadow = true);
        await page.waitForFunction(() => window.refreshShadow === false);
        await shot('refresh');
        await page.evaluate(() => window.audit.stop());
        await page.waitForFunction(() => window.audit.ready());
        await page.evaluate(() => window.audit.setView('overhead'));
        await page.waitForSelector('html:not(.flying)');
        await shot('map');
        await page.evaluate(() => { window.seconds = 3.5; window.audit.startFlight(); });
        await page.waitForSelector('html.flying');
        await shot('orbit');
        await page.evaluate(() => window.seconds = 17.5);
        await shot('glide');
    } finally {
        await browser.close();
    }
}
capture().catch(error => { console.error(error); process.exitCode = 1; });
