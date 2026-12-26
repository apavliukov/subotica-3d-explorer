// @ts-nocheck: browser benchmark; its page code and the Playwright it loads by path are untyped.
// P0.6 walk benchmark (docs/PERFORMANCE.md), as run for P6 on 21 December 2026.
// Three cold loads, two seconds of idle street view, then W/S along the route
// at a south heading with the pointer captured, the overhead view and a resize.
// Prints one JSON line per browser and writes street and overhead screenshots.
//
//   PLAYWRIGHT_PACKAGE=$(npm root -g)/@playwright/cli/node_modules/playwright \
//   WALK_URL=http://127.0.0.1:8080/ WALK_RESULT=build/bench/run WALK_BROWSER=chrome \
//   xvfb-run -a -s "-screen 0 1920x1080x24" env XVFB_SESSION=1 node site/scripts/walk-bench.cjs
//
// WALK_LIFECYCLE=1 uses a dedicated Chrome at WALK_CDP for pause and tab checks.
// See docs/performance/audits/2026-12-26-lifecycle for the isolated launch.
// Options: VW/VH viewport, WALK_STEP_MS per key, CHROME_ARGS, CHROME_HEADLESS=1,
// FIREFOX_PATH for WALK_BROWSER=firefox or both. On a real X session the script
// finds the window with xdotool; POINTER_ACTIVATE=1 and NATIVE_KEYS=1 use it.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');

function xdotool(...args) {
    return execFileSync('xdotool', args, { encoding: 'utf8', timeout: 3000 }).trim();
}

async function testWindow(page) {
    const title = 'Subotica P12 bench ' + process.pid;
    await page.evaluate((title) => {
        document.title = title;
    }, title);
    try {
        return xdotool('search', '--sync', '--onlyvisible', '--name', title).split('\n').at(-1);
    } catch {
        return xdotool('search', '--onlyvisible', '--class', 'SuboticaP12Bench' + process.pid)
            .split('\n')
            .at(-1);
    }
}

async function activation(page, id, step) {
    console.log(
        JSON.stringify({
            step,
            id,
            active: xdotool('getactivewindow'),
            focused: await page.evaluate(() => document.hasFocus()),
        }),
    );
}
const { chromium, firefox } = require(process.env.PLAYWRIGHT_PACKAGE);
const url = process.env.WALK_URL ?? 'http://127.0.0.1:18086/';
const viewport = { width: +(process.env.VW ?? 1280), height: +(process.env.VH ?? 720) };
const input = require('./input-route.cjs');
const stepMs = Number(process.env.WALK_STEP_MS ?? 15000); // waypoint timeout
const round = (x) => Math.round(x * 10) / 10;

async function checkLifecycle(page, position) {
    const snapshot = () =>
        page.evaluate(() => ({
            time: performance.now(),
            visibility: document.visibilityState,
            captured: Boolean(document.pointerLockElement),
            draws: window.drawCount(),
            position: window.mapPosition,
        }));
    async function checkIdle(stage, visibility) {
        const before = await snapshot();
        await page.waitForTimeout(2000);
        const after = await snapshot();
        console.log(JSON.stringify({ stage, before, after }));
        for (const sample of [before, after]) assert.equal(sample.visibility, visibility);
        assert.equal(after.draws, before.draws);
        assert.deepEqual(after.position, before.position);
        return after;
    }
    async function startMoving() {
        const [, z] = await position();
        console.log(JSON.stringify({ movingFrom: await snapshot() }));
        await page.keyboard.down('w');
        await page.waitForFunction((z) => window.mapPosition[1] > z + 0.1, z);
    }
    async function resume() {
        if (!(await snapshot()).captured) await page.locator('#start').click();
        await page.waitForFunction(() => document.pointerLockElement?.matches('#world canvas'));
        // The pointerlockchange handler clears keys before hiding the welcome card.
        await page.locator('#start').waitFor({ state: 'hidden' });
        await startMoving();
    }
    async function pause(stage) {
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => !document.pointerLockElement);
        await page.locator('#start').waitFor({ state: 'visible' });
        await page.keyboard.up('w');
        await page.waitForTimeout(1000);
        await checkIdle(stage, 'visible');
    }

    await startMoving();
    await pause('paused');
    await resume();
    const cover = await page.context().newPage();
    await cover.bringToFront();
    await page.waitForFunction(() => document.hidden, undefined, { polling: 100, timeout: 5000 });
    const hidden = await checkIdle('hidden', 'hidden');
    await page.bringToFront();
    await page.waitForFunction(
        (draws) => !document.hidden && window.drawCount() > draws,
        hidden.draws,
    );
    // Keep W down until the restored view settles to catch stuck movement.
    await page.waitForTimeout(1000);
    const restored = await checkIdle('restored', 'visible');
    assert.deepEqual(restored.position, hidden.position);
    await page.keyboard.up('w');
    await cover.close();
    await resume();
    await pause('paused again');
}

async function benchmark(engine, options) {
    const lifecycle = process.env.WALK_LIFECYCLE === '1';
    if (lifecycle) {
        assert(engine === chromium && process.env.WALK_CDP, 'Use a dedicated Chrome with WALK_CDP');
    }
    // Playwright forces focus in new contexts. Only the existing default
    // context can opt out, so the visibility probe uses a single load.
    const browser = lifecycle
        ? await chromium.connectOverCDP(process.env.WALK_CDP, { noDefaults: true })
        : await engine.launch({
              headless: process.env.CHROME_HEADLESS === '1',
              ...options,
          });
    try {
        const cold = [];
        for (let i = lifecycle ? 2 : 0; i < 3; i++) {
            const context = lifecycle
                ? browser.contexts()[0]
                : await browser.newContext({ viewport, deviceScaleFactor: 1 });
            await context.addInitScript(() => {
                window.frames = [];
                window.mapPosition = null;
                window.glName = null;
                window.focusEvents = [];
                const nativeExit = document.exitPointerLock.bind(document);
                document.exitPointerLock = () => {
                    window.focusEvents.push(['exitPointerLock called']);
                    return nativeExit();
                };
                for (const name of [
                    'blur',
                    'focus',
                    'visibilitychange',
                    'pointerlockchange',
                    'pointerlockerror',
                ]) {
                    window.addEventListener(
                        name,
                        (event) =>
                            window.focusEvents.push([
                                name,
                                performance.now(),
                                document.visibilityState,
                                !!document.pointerLockElement,
                                event.target.id ||
                                    event.target.tagName ||
                                    (event.target === window ? 'window' : 'document'),
                                document.hasFocus(),
                            ]),
                        true,
                    );
                }
                window.addEventListener(
                    'mousemove',
                    (event) => {
                        if (event.isTrusted && document.pointerLockElement)
                            event.stopImmediatePropagation();
                    },
                    true,
                );
                let draws = 0;
                // Hidden tabs can suspend the animation callback that drains draws.
                let totalDraws = 0;
                window.drawCount = () => totalDraws;
                let triangles = 0;
                let lastDraw = null;
                let frame;
                const gl = WebGL2RenderingContext.prototype;
                for (const [name, countIndex, instances] of [
                    ['drawArrays', 2],
                    ['drawElements', 1],
                    ['drawArraysInstanced', 2, 3],
                    ['drawElementsInstanced', 1, 4],
                ]) {
                    const original = gl[name];
                    gl[name] = function (...args) {
                        if (!window.glName) {
                            const info = this.getExtension('WEBGL_debug_renderer_info');
                            window.glName = info
                                ? this.getParameter(info.UNMASKED_RENDERER_WEBGL)
                                : this.getParameter(this.RENDERER);
                        }
                        draws++;
                        totalDraws++;
                        if (args[0] === this.TRIANGLES)
                            triangles +=
                                (args[countIndex] / 3) *
                                (instances === undefined ? 1 : args[instances]);
                        return original.apply(this, args);
                    };
                }
                const pencil = CanvasRenderingContext2D.prototype;
                const rotate = pencil.rotate;
                pencil.rotate = function (angle) {
                    if (this.canvas.id === 'map') window.mapHeading = angle;
                    return rotate.call(this, angle);
                };
                const translate = pencil.translate;
                pencil.translate = function (x, y) {
                    if (this.canvas.id === 'map')
                        window.mapPosition = [x / 1.2 - 150, y / 1.2 - 150];
                    return translate.call(this, x, y);
                };
                const render = (time) => {
                    if (draws && frame !== undefined) {
                        const dt = lastDraw === null ? null : frame - lastDraw;
                        const canvas = document.querySelector('#world canvas');
                        window.frames.push({
                            dt,
                            draws,
                            triangles,
                            width: canvas.width,
                            height: canvas.height,
                            scale: canvas.width / canvas.clientWidth,
                        });
                        lastDraw = frame;
                        window.firstDraw ??= time;
                    }
                    frame = time;
                    draws = triangles = 0;
                    requestAnimationFrame(render);
                };
                requestAnimationFrame(render);
            });
            const page = await context.newPage();
            if (lifecycle) await page.setViewportSize(viewport);
            const errors = [];
            page.on('pageerror', (error) => errors.push(error.message));
            await page.goto(url);
            try {
                await page.waitForFunction(
                    () => window.firstDraw && !document.querySelector('#start').disabled,
                    { timeout: 10000 },
                );
            } catch (error) {
                throw new Error((await page.locator('#status').textContent()) || error.message, {
                    cause: error,
                });
            }
            cold.push(
                await page.evaluate(() => ({
                    ms: Math.round(window.firstDraw),
                    bytes: ['navigation', 'resource']
                        .flatMap((type) => performance.getEntriesByType(type))
                        .filter((entry) => /\/$|\.(css|js|json)$/.test(entry.name))
                        .reduce((sum, entry) => sum + entry.encodedBodySize, 0),
                })),
            );
            if (i === 2) {
                const summarize = (frames) => {
                    const times = frames
                        .map((item) => item.dt)
                        .filter((time) => time !== null)
                        .sort((a, b) => a - b);
                    return {
                        frames: frames.length,
                        p95: times.length ? round(times[Math.ceil(times.length * 0.95) - 1]) : null,
                        avgFps: times.length
                            ? round((1000 * times.length) / times.reduce((a, b) => a + b, 0))
                            : null,
                        maxGap: times.length ? round(times.at(-1)) : null,
                        gaps100: times.filter((t) => t > 100).length,
                        peakCalls: Math.max(0, ...frames.map((item) => item.draws)),
                        peakTriangles: Math.max(0, ...frames.map((item) => item.triangles)),
                    };
                };
                const takeFrames = () => page.evaluate(() => window.frames.splice(0));
                const position = () =>
                    page.evaluate(() => window.mapPosition.map((x) => Math.round(x * 100) / 100));
                const spawn = await position();
                console.log(
                    cold,
                    spawn,
                    await page.evaluate(() => [window.glName, window.mapHeading]),
                );
                const windowId =
                    process.env.POINTER_OZONE === 'wayland' ||
                    process.env.CHROME_HEADLESS === '1' ||
                    process.env.XVFB_SESSION === '1'
                        ? null
                        : await testWindow(page);
                if (windowId) await activation(page, windowId, 'third cold context');
                await page.screenshot({
                    path: process.env.WALK_RESULT + '-' + engine.name() + '-street.png',
                });
                await takeFrames();
                await page.waitForTimeout(2000);
                const idle = summarize(await takeFrames());
                if (process.env.REAL_FOCUS === '1' && !lifecycle) {
                    const cdp = await context.newCDPSession(page);
                    await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: false });
                }
                if (windowId) await activation(page, windowId, 'before capture');
                if (windowId && process.env.POINTER_ACTIVATE === '1') {
                    xdotool('windowactivate', '--sync', windowId);
                    await page.waitForFunction(() => document.hasFocus(), undefined, {
                        timeout: 3000,
                    });
                    await activation(page, windowId, 'activated');
                }
                const target = process.env.POINTER_TARGET ?? '#start';
                await page.locator(target).click();
                try {
                    await page.waitForFunction(
                        () => document.pointerLockElement?.matches('#world canvas'),
                        undefined,
                        { timeout: 2500 },
                    );
                } catch (error) {
                    if (windowId) await activation(page, windowId, 'capture failed');
                    console.log(
                        JSON.stringify(
                            await page.evaluate(() => ({
                                status: document.querySelector('#status').textContent,
                                events: window.focusEvents,
                            })),
                        ),
                    );
                    throw error;
                }
                const heading = input.heading;
                await page.evaluate((heading) => {
                    const event = new MouseEvent('mousemove', { bubbles: true });
                    const angle = heading - window.mapHeading;
                    const delta = Math.atan2(Math.sin(angle), Math.cos(angle));
                    Object.defineProperty(event, 'movementX', { value: delta / 0.002 });
                    document.pointerLockElement.dispatchEvent(event);
                }, heading);
                await page.waitForFunction(
                    (heading) => Math.cos(window.mapHeading - heading) > 0.99999,
                    heading,
                    { timeout: 3000 },
                );
                await takeFrames();
                if (lifecycle) {
                    console.log(JSON.stringify({ browser: browser.version(), idle }));
                    assert.equal(idle.frames, 0);
                    try {
                        await checkLifecycle(page, position);
                    } finally {
                        console.log(JSON.stringify(await page.evaluate(() => window.focusEvents)));
                    }
                    assert.deepEqual(errors, []);
                    return;
                }
                const route = [spawn];
                const legs = [];
                const failures = [];
                for (const key of ['w', 's', 'w', 's']) {
                    const target = spawn[1] + (key === 'w' ? input.distance : 0);
                    if (process.env.NATIVE_KEYS === '1') xdotool('keydown', key);
                    else await page.keyboard.down(key);
                    try {
                        await page.waitForFunction(
                            ({ target, forward }) => {
                                const delta = window.mapPosition[1] - target;
                                return (
                                    !document.pointerLockElement ||
                                    (forward ? delta >= -0.1 : delta <= 0.1)
                                );
                            },
                            { target, forward: key === 'w' },
                            { timeout: stepMs },
                        );
                    } catch (error) {
                        failures.push(error.message);
                    } finally {
                        if (process.env.NATIVE_KEYS === '1') xdotool('keyup', key);
                        else await page.keyboard.up(key);
                    }
                    const end = await position();
                    const frames = await takeFrames();
                    legs.push({ key, end, frames });
                    route.push(end);
                    if (
                        !input.reached(spawn, end, legs.length - 1) ||
                        !(await page.evaluate(() => Boolean(document.pointerLockElement)))
                    ) {
                        failures.push('Missed waypoint or lost capture on leg ' + legs.length);
                    }
                    if (failures.length) break;
                }
                const walk = summarize(legs.flatMap((leg) => leg.frames));
                const result = { version: input.version, cold, idle, walk, route, legs, failures };
                require('node:fs').writeFileSync(
                    process.env.WALK_RESULT + '-' + engine.name() + '.json',
                    JSON.stringify(result),
                );
                console.log(
                    'WALK ' +
                        JSON.stringify({
                            version: input.version,
                            cold,
                            idle,
                            walk,
                            route,
                            failures,
                        }),
                );
                await page.evaluate(() => document.exitPointerLock());
                await page.waitForFunction(() => !document.pointerLockElement);
                await page.keyboard.press('r');
                await page.waitForFunction(
                    (spawn) =>
                        window.mapPosition?.every(
                            (value, index) => Math.abs(value - spawn[index]) < 0.02,
                        ),
                    spawn,
                );
                await takeFrames();
                await page.keyboard.press('m');
                await page.waitForTimeout(600);
                const overhead = summarize(await takeFrames());
                await page.screenshot({
                    path: process.env.WALK_RESULT + '-' + engine.name() + '-overhead.png',
                });
                assert.equal(
                    await page.locator('#map-toggle').getAttribute('aria-pressed'),
                    'true',
                );
                await page.setViewportSize({ width: 1024, height: 640 });
                await page.waitForFunction(() => {
                    const canvas = document.querySelector('#world canvas');
                    return canvas.width === document.querySelector('#world').clientWidth;
                });
                await page.keyboard.press('m');
                await page.waitForFunction(
                    () =>
                        document.querySelector('#map-toggle').getAttribute('aria-pressed') ===
                        'false',
                );
                assert.equal(errors.length, 0, errors.join('; '));
                assert.equal(failures.length, 0, failures.join('; '));
                assert(walk.frames > 0);
                console.log(
                    JSON.stringify({
                        browser: browser.version(),
                        gpu: await page.evaluate(() => window.glName),
                        cold,
                        idle,
                        walk,
                        overhead,
                        route,
                    }),
                );
            }
            await context.close();
        }
    } finally {
        await browser.close();
    }
}

(async () => {
    const engines = process.env.WALK_BROWSER ?? 'chrome';
    if (engines !== 'firefox')
        await benchmark(chromium, {
            channel: 'chrome',
            args: [
                '--ozone-platform=' + (process.env.POINTER_OZONE ?? 'x11'),
                '--class=SuboticaP12Bench' + process.pid,
                ...(process.env.CHROME_ARGS ?? '').split(' ').filter(Boolean),
            ],
        });
    if (engines !== 'chrome')
        await benchmark(firefox, {
            executablePath: process.env.FIREFOX_PATH,
            firefoxUserPrefs: { 'webgl.force-enabled': true },
        });
})().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
