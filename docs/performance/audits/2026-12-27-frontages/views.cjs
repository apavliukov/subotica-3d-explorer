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
        const shot = async name => {
            await page.waitForTimeout(850);
            const panels = await page.evaluate(() => window.panels);
            const width = await page.evaluate(() => document.querySelector('#world canvas').width);
            console.log(name, width, JSON.stringify(panels), Object.values(panels).reduce((a,b)=>a+b,0));
            if (typeof name === 'number' && !(name in panels || 'all' in panels)) {
                throw Error('Missing target ' + name);
            }
            await page.locator('#world canvas').first().screenshot({ path: prefix + '-' + name + '.png' });
        };
        const edges = await page.evaluate(() => window.edges);
        if (edges.length !== 15) throw Error('Unexpected frontage count');
        for (const [i, [[x,z],[ex,ez]]] of edges.entries()) {
            const length = Math.hypot(ex-x,ez-z);
            const nx = (z-ez)/length, nz = (ex-x)/length;
            await page.evaluate(pose => window.pose = pose, {
                x:(x+ex)/2+nx*9, z:(z+ez)/2+nz*9,
                yaw:Math.atan2(nx,nz), pitch:0.42, stage:'park'
            });
            await shot(i);
        }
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
        await page.evaluate(() => window.seconds = 3.5);
        await shot('return');
    } finally {
        await browser.close();
    }
}
capture().catch(error => { console.error(error); process.exitCode = 1; });
