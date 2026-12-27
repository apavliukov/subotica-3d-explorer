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
            if (!/^three\.(core|module|webgpu|tsl)\.js$/.test(file))
                return route.abort();
            return route.fulfill({
                path: path.resolve('site/node_modules/three/build', file),
            });
        });
        await page.goto('http://localhost/');
        const result = await page.evaluate(async () => {
            function describe(info) {
                if (!info) return null;
                const {
                    vendor,
                    architecture,
                    device,
                    description,
                    isFallbackAdapter,
                } = info;
                return {
                    vendor,
                    architecture,
                    device,
                    description,
                    isFallbackAdapter,
                };
            }
            function glInfo(gl) {
                const ext = gl.getExtension('WEBGL_debug_renderer_info');
                return {
                    version: gl.getParameter(gl.VERSION),
                    renderer:
                        ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
                };
            }
            const { WebGLRenderer, REVISION } =
                await import('/three.module.js');
            const data = {
                revision: REVISION,
                secure: isSecureContext,
                gpu: !!navigator.gpu,
            };
            try {
                const control = new WebGLRenderer({ antialias: true });
                data.control = glInfo(control.getContext());
                control.dispose();
            } catch (error) {
                data.controlError = error.message;
            }
            try {
                const { WebGPURenderer, Scene, PerspectiveCamera } =
                    await import('/three.webgpu.js');
                const renderer = new WebGPURenderer({ antialias: true });
                await renderer.init();
                const backend = renderer.backend;
                data.backend = backend.isWebGPUBackend
                    ? 'WebGPU'
                    : backend.isWebGLBackend
                      ? 'WebGL'
                      : 'unknown';
                if (backend.isWebGLBackend) data.fallback = glInfo(backend.gl);
                if (backend.isWebGPUBackend)
                    data.device = describe(backend.device.adapterInfo);
                renderer.render(new Scene(), new PerspectiveCamera());
                renderer.dispose();
            } catch (error) {
                data.candidateError = error.message;
            }
            const adapter = await navigator.gpu?.requestAdapter();
            data.adapterAvailable = !!adapter;
            data.adapter = describe(adapter?.info);
            return data;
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
