const { chromium, firefox } = require(process.env.PLAYWRIGHT_PACKAGE);
const path = require('node:path');

async function probe(args, useFirefox = false) {
    const browser = useFirefox
        ? await firefox.launch({
              headless: false,
              executablePath: process.env.FIREFOX_PATH,
          })
        : await chromium.launch({
              channel: 'chrome',
              headless: false,
              chromiumSandbox: true,
              args,
          });
    try {
        const page = await browser.newPage({
            viewport: { width: 1280, height: 720 },
        });
        const warnings = [];
        page.on('console', (msg) => {
            if (['warning', 'error'].includes(msg.type()))
                warnings.push(msg.text());
        });
        await page.route('http://localhost/**', (route) => {
            const file = new URL(route.request().url()).pathname.slice(1);
            if (!file)
                return route.fulfill({
                    contentType: 'text/html',
                    body: '<script type="importmap">{"imports":{"three/webgpu":"/three.webgpu.js"}}</script>',
                });
            if (file === 'probe.js')
                return route.fulfill({ path: path.join(__dirname, file) });
            if (!/^three\.(core|module|webgpu|tsl)\.js$/.test(file))
                return route.abort();
            return route.fulfill({
                path: path.resolve('site/node_modules/three/build', file),
            });
        });
        await page.goto('http://localhost/');
        const result = await page.evaluate(async () => {
            const { probeBackend } = await import('/probe.js');
            return probeBackend();
        });
        return {
            browser: browser.version(),
            display: useFirefox ? process.env.WAYLAND_DISPLAY : process.env.DISPLAY,
            args,
            ...result,
            warnings,
        };
    } finally {
        await browser.close();
    }
}

(async () => {
    if (process.argv.includes('--desktop')) {
        console.log(JSON.stringify([await probe([], process.argv.includes('--firefox'))], null, 2));
        return;
    }
    const results = [];
    for (const flags of process.argv.includes('--vulkan')
        ? [
              [
                  '--ignore-gpu-blocklist',
                  '--use-angle=gl-egl',
                  '--enable-features=Vulkan',
                  '--enable-unsafe-webgpu',
              ],
          ]
        : [[], ['--ignore-gpu-blocklist', '--use-angle=gl-egl']]) {
        results.push(await probe(['--ozone-platform=x11', ...flags]));
    }
    console.log(JSON.stringify(results, null, 2));
})();
