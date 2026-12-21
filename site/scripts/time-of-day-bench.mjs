// @ts-nocheck: browser benchmark; its page code and the Playwright it loads by path are untyped.
// Time of day benchmark: plays the 20 s opening flight (?intro=1) once per
// configuration and prints one JSON line each. It records intervals between
// drawing animation frames, GPU time per drawing frame from
// EXT_disjoint_timer_query_webgl2 and the drawing buffer size. The flight
// draws every frame at full resolution, so GPU time compares like for like.
//
//   make build && python3 -m http.server 8090 --bind 127.0.0.1 --directory build/walk &
//   PLAYWRIGHT_PACKAGE=$(npm root -g)/@playwright/cli/node_modules/playwright \
//   xvfb-run -a -s "-screen 0 1920x1080x24" node site/scripts/time-of-day-bench.mjs
//
// Options: BASE (http://127.0.0.1:8090/), RUNS (2), CONFIGS, a comma list of
// query suffixes after ?time= such as "noon,golden,dusk,golden&lens=0",
// CHROME (/usr/bin/google-chrome) and CHROME_ARGS (--ignore-gpu-blocklist).
// Under Xvfb, ANGLE/OpenGL reached the Intel GPU; --use-angle=vulkan gave no
// WebGL 2. Xvfb composites in software, so trust GPU time over FPS there.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE ?? 'playwright');

const BASE = process.env.BASE ?? 'http://127.0.0.1:8090/';
const RUNS = Number(process.env.RUNS ?? 2);
const CONFIGS = (process.env.CONFIGS ?? 'noon,golden,dusk').split(',');
const ARGS = (process.env.CHROME_ARGS ?? '--ignore-gpu-blocklist').split(' ').filter(Boolean);

// Runs in the page before the walk loads.
function instrument() {
    const frames = [];
    const pending = [];
    window.__bench = { frames };
    let gl = null;
    let timer = null;
    let draws = 0;
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        const context = getContext.call(this, type, ...rest);
        if (type === 'webgl2' && context && !gl) {
            gl = context;
            timer = gl.getExtension('EXT_disjoint_timer_query_webgl2');
            const info = gl.getExtension('WEBGL_debug_renderer_info');
            Object.assign(window.__bench, {
                timer: Boolean(timer),
                renderer: info
                    ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL)
                    : gl.getParameter(gl.RENDERER),
            });
            for (const name of [
                'drawElements',
                'drawArrays',
                'drawElementsInstanced',
                'drawArraysInstanced',
                'drawRangeElements',
            ]) {
                const draw = gl[name].bind(gl);
                gl[name] = (...args) => {
                    draws++;
                    return draw(...args);
                };
            }
        }
        return context;
    };
    const requestFrame = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) =>
        requestFrame((time) => {
            draws = 0;
            const query = timer ? gl.createQuery() : null;
            if (query) gl.beginQuery(timer.TIME_ELAPSED_EXT, query);
            const start = performance.now();
            try {
                callback(time);
            } finally {
                const cpu = performance.now() - start;
                if (query) gl.endQuery(timer.TIME_ELAPSED_EXT);
                const frame = {
                    t: time,
                    cpu,
                    draws,
                    w: gl?.drawingBufferWidth,
                    h: gl?.drawingBufferHeight,
                    gpu: null,
                };
                if (draws > 0) frames.push(frame);
                if (query) pending.push([query, frame]);
                while (pending.length) {
                    const [oldest, measured] = pending[0];
                    if (!gl.getQueryParameter(oldest, gl.QUERY_RESULT_AVAILABLE)) break;
                    if (!gl.getParameter(timer.GPU_DISJOINT_EXT))
                        measured.gpu = gl.getQueryParameter(oldest, gl.QUERY_RESULT) / 1e6;
                    gl.deleteQuery(oldest);
                    pending.shift();
                }
            }
        });
}

const percentile = (values, p) => {
    const sorted = [...values].sort((a, b) => a - b);
    return sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
};
const mean = (values) => values.reduce((a, b) => a + b, 0) / values.length;
const round = (value, digits = 1) => (value == null ? null : +value.toFixed(digits));

async function flight(browser, config) {
    for (let attempt = 0; ; attempt++) {
        const context = await browser.newContext({
            viewport: { width: 1280, height: 720 },
            deviceScaleFactor: 1,
        });
        const page = await context.newPage();
        await page.addInitScript(instrument);
        await page.goto(`${BASE}?time=${config}&mute=1&intro=1`);
        try {
            // Skip the loading frames: start once the flight draws steadily.
            await page.waitForFunction(() => window.__bench?.frames.length > 30, null, {
                timeout: 30000,
            });
        } catch (error) {
            await context.close();
            if (attempt >= 2) throw error;
            continue;
        }
        const start = await page.evaluate(() => window.__bench.frames.at(-1).t);
        await page.waitForTimeout(17000);
        const data = await page.evaluate(
            (start) => ({
                ...window.__bench,
                frames: window.__bench.frames.filter((f) => f.t > start),
            }),
            start,
        );
        await context.close();
        return data;
    }
}

const browser = await chromium.launch({
    executablePath: process.env.CHROME ?? '/usr/bin/google-chrome',
    headless: false,
    // Playwright's defaults force SwiftShader; the benchmark needs the real GPU.
    ignoreDefaultArgs: [
        '--disable-gpu',
        '--use-angle=swiftshader-webgl',
        '--enable-unsafe-swiftshader',
        '--disable-software-rasterizer',
    ],
    args: ARGS,
});
try {
    for (let run = 0; run < RUNS; run++) {
        for (const config of CONFIGS) {
            const { frames, renderer, timer } = await flight(browser, config);
            const gaps = frames
                .slice(1)
                .map((frame, i) => frame.t - frames[i].t)
                .filter((gap) => gap < 500);
            const gpu = frames.map((frame) => frame.gpu).filter((value) => value != null);
            const pixels = frames.map((frame) => (frame.w * frame.h) / 1e6);
            console.log(
                JSON.stringify({
                    run,
                    config,
                    renderer,
                    timer,
                    frames: frames.length,
                    fps: round(1000 / mean(gaps)),
                    p95: round(percentile(gaps, 0.95)),
                    gpuMean: gpu.length ? round(mean(gpu), 2) : null,
                    gpuP95: gpu.length ? round(percentile(gpu, 0.95), 2) : null,
                    mpx: round(mean(pixels), 3),
                    draws: Math.round(mean(frames.map((frame) => frame.draws))),
                    cpu: round(mean(frames.map((frame) => frame.cpu)), 2),
                }),
            );
        }
    }
} finally {
    await browser.close();
}
