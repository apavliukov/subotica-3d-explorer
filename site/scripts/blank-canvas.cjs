// @ts-nocheck: Playwright comes from the local browser installation.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);

async function run() {
    const args = [
        '--ozone-platform=x11',
        '--mute-audio',
        '--ignore-gpu-blocklist',
        ...(process.env.SOFTWARE_GL === '1'
            ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
            : ['--use-angle=gl-egl']),
    ];
    const browser = await chromium.launch({ channel: 'chrome', headless: false, args });
    try {
        const page = await browser.newPage({
            viewport: { width: 1280, height: 720 },
            deviceScaleFactor: 1,
        });
        const result = await page.evaluate(async () => {
            const canvas = document.createElement('canvas');
            canvas.width = 1201;
            canvas.height = 650;
            document.body.append(canvas);
            const gl = canvas.getContext('webgl2');
            if (!gl) throw new Error('WebGL 2 unavailable');
            const debug = gl.getExtension('WEBGL_debug_renderer_info');
            const renderer = gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
            let hidden = document.hidden;
            document.addEventListener('visibilitychange', () => (hidden ||= document.hidden));
            const warmupMs = 2000;
            const durationMs = 50377; // One classic-v1 pass
            const frames = [];
            const next = () => new Promise((resolve) => requestAnimationFrame(resolve));
            const start = await next();
            for (let i = 0; ; i++) {
                const t = await next();
                if (hidden || gl.isContextLost()) throw new Error('Hidden page or lost context');
                const begin = performance.now();
                // Change one channel by one level to keep submitting fresh content.
                gl.clearColor(0, 0, (i % 2) / 255, 1);
                gl.clear(gl.COLOR_BUFFER_BIT);
                const cpu = performance.now() - begin;
                if (t - start < warmupMs) continue;
                frames.push({ t, cpu });
                if (t - frames[0].t >= durationMs) break;
            }
            return {
                renderer,
                warmupMs,
                durationMs,
                frames,
                viewport: [innerWidth, innerHeight],
                dpr: devicePixelRatio,
                width: gl.drawingBufferWidth,
                height: gl.drawingBufferHeight,
            };
        });
        console.log(JSON.stringify({ browser: browser.version(), args, ...result }));
    } finally {
        await browser.close();
    }
}
run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
