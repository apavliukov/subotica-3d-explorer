const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);

const wind = process.argv.includes("--event") ? require("../2026-12-27-event/probe.cjs") : process.argv.includes("--cyclist") ? require("../2026-12-27-cyclist/probe.cjs") : process.argv.includes("--flag") ? require("../2026-12-27-flag/probe.cjs") : process.argv.includes("--wind") ? require("../2026-12-27-wind/probe.cjs") : null;
const turn = process.argv.includes("--turn") ? require("../2026-12-27-pedestrians/turn.cjs") : null;
const trial = process.argv.includes("--flock");
const pair = process.env.WET_PAIR;
const fixed = process.argv.includes("--fixed");
const capture = process.argv.includes("--capture");
const lifecycle = process.argv.includes("--lifecycle");
const westLife = lifecycle && process.argv.includes("--west");
if (westLife) assert(!trial && !turn && !process.argv.includes("--walk"));
const walk = process.argv.includes("--walk");
const schedule = process.env.WEST_SUBMISSION;
if (schedule) {
    assert(["cold", "prior"].includes(schedule));
    assert(walk && !trial && !turn && !pair && !capture && !lifecycle);
    assert(process.argv.includes("--west") && process.argv.includes("--people"));
}
if (lifecycle) assert(!pair && !fixed && !capture);
const through = process.argv.includes("--through");
if (through) assert(capture && trial);
if (capture) assert(fixed && !pair);
else if (fixed) assert(pair || walk);
if (pair) assert.match(pair, /^[123]$/);
const root = fs.mkdtempSync("build/bench/flock-");
function inject(file, anchor, replacement) {
    const source = fs.readFileSync(path.join(root, file), "utf8");
    assert.equal(source.split(anchor).length, 2, anchor);
    fs.writeFileSync(
        path.join(root, file),
        source.replace(anchor, replacement),
    );
}

function build() {
    for (const item of [
        "src",
        "public",
        "scripts",
        "index.html",
        "vite.config.js",
        "package.json",
    ])
        fs.cpSync("site/" + item, path.join(root, item), { recursive: true });
    fs.symlinkSync(
        path.resolve("site/node_modules"),
        path.join(root, "node_modules"),
    );
    inject(
        "src/render/animation-clock.js",
        "get active()",
        "get count() { return features.size }, get active()",
    );
    inject(
        "src/main.js",
        "import { waterInView,",
        "import { waterBounds, waterInView,",
    );
    inject(
        "src/main.js",
        "waterInView(walking, view)",
        "waterInView(walking, view, dry ? otherWater : waterBounds)",
    );
    inject(
        "src/main.js",
        "if (!drawn) {",
        pair
            ? "if (!isOverhead) {frames++; trace.push([time, renderer.getPixelRatio()]);} if (!drawn) {"
            : "if (!isOverhead) frames++; if (!drawn) {",
    );
    inject(
        "src/main.js",
        "function fullRatio() {",
        `
        const trace = []; window.trace = trace;
        let frames = 0, dry = false;
        const otherWater = waterBounds.filter(s => s.radius !== 7);
        const streams = ['jets','splashes'].map(kind => scene.getObjectByName('New Fountain ' + kind));
        if (otherWater.length !== waterBounds.length - 1 || !streams.every(m => m.visible))
            throw Error('Unexpected fountain layout');
        window.pose = ([bearing, pitch, off, x = 78, z = -18]) => {
            dry = off;
            for (const mesh of streams) mesh.visible = !off;
            const a = bearing * Math.PI / 180, p = pitch * Math.PI / 180;
            walking.position.set(78, 1.65, -18);
            walking.lookAt(78 + Math.cos(a)*Math.cos(p), 1.65 + Math.sin(p), -18 + Math.sin(a)*Math.cos(p));
            requestFrame();
        };
        window.sample = () => {
            if (!isPlaying() || flight || document.hidden || currentView !== 'walk' || contextLost)
                throw Error('Inactive walk');
            return { ms: performance.now(), frames, subscribers: clock.count, water: !!stopWater,
                     calls: renderer.info.render.calls, ratio: renderer.getPixelRatio() };
        };
        window.begin = beginGamepadWalk;
        function fullRatio() {`,
    );
    if (lifecycle) {
        inject("src/main.js", "if (!isOverhead) frames++;", "frames++;");
        inject(
            "src/main.js",
            "window.begin = beginGamepadWalk;",
            `
            window.begin = beginGamepadWalk;
            window.pauseWalk = pauseWalk;
            window.setView = setView;
            window.state = () => ({
                ms: performance.now(), frames, elapsed: clock.elapsed.value,
                subscribers: clock.count, water: !!stopWater, calls: renderer.info.render.calls,
                hidden: document.hidden, playing: isPlaying(), view: currentView
            });`,
        );
    }
    if (westLife) {
        require("../2026-12-27-pedestrians/turn.cjs").installPeople(root, inject);
        inject("src/main.js", "walking.position.set(78, 1.65, -18);", "walking.position.set(x, 1.65, z);");
        inject("src/main.js", "walking.lookAt(78 +", "walking.lookAt(x +");
        inject("src/main.js", "-18 + Math.sin(a)", "z + Math.sin(a)");
        inject("src/main.js", "ms: performance.now(), frames, elapsed:", "canvas: [renderer.domElement.width, renderer.domElement.height], ms: performance.now(), frames, elapsed:");
    }
    if (capture) {
        inject(
            "src/main.js",
            "if (animating) clock.advance(seconds);",
            "clock.elapsed.value = window.phase ?? 0;",
        );
        inject(
            "src/main.js",
            "if (!drawn) {",
            "if (window.snap) { window.snap(renderer.domElement.toDataURL()); window.snap = null; } if (!drawn) {",
        );
    }
    if (fixed)
        inject(
            "src/main.js",
            "const fixed = Boolean(profiler?.touring);",
            "const fixed = true;",
        );
    if (wind) wind.install(root, inject);
    if (turn) turn.install(root, inject);
    if (trial) {
        fs.copyFileSync(
            path.join(__dirname, "flock.mjs"),
            path.join(root, "src/flock.mjs"),
        );
        inject(
            "src/main.js",
            "import { Euler,",
            "import { makeFlock } from './flock.mjs'; import { Euler,",
        );
        inject(
            "src/main.js",
            "let stopWater = null;",
            "let stopWater = null; const watchBirds = makeFlock(scene, clock);",
        );
        inject(
            "src/main.js",
            "if (shown && !stopWater)",
            "watchBirds(view, currentView === 'walk' && playing && !document.hidden); if (shown && !stopWater)",
        );
    }
    if (walk) require("./walking.cjs").install(root, inject);
    if (through)
        inject(
            "src/flock.mjs",
            "side: DoubleSide,",
            "side: DoubleSide, depthTest: false,",
        );
    execFileSync("node", ["node_modules/vite/bin/vite.js", "build"], {
        cwd: root,
        stdio: "inherit",
    });
}

async function run() {
    build();
    const browser = lifecycle
        ? await chromium.connectOverCDP(process.env.WALK_CDP, {
              noDefaults: true,
          })
        : await chromium.launch({
              channel: "chrome",
              headless: false,
              args: [
                  "--ozone-platform=x11",
                  "--mute-audio",
                  "--ignore-gpu-blocklist",
                  "--use-angle=gl-egl",
              ],
          });
    try {
        const page = lifecycle
            ? await browser.contexts()[0].newPage()
            : await browser.newPage({
                  viewport: { width: 1280, height: 720 },
                  deviceScaleFactor: 1,
              });
        if (lifecycle) await page.setViewportSize({ width: 1280, height: 720 });
        page.on("pageerror", console.error);
        await page.route("http://localhost/**", (route) => {
            const name = new URL(route.request().url()).pathname;
            const file = path.join(
                root,
                "dist",
                name === "/" ? "index.html" : name,
            );
            return fs.existsSync(file)
                ? route.fulfill({ path: file })
                : route.fulfill({ status: 404 });
        });
        await page.goto("http://localhost/?time=noon&mute=1");
        await page.waitForFunction(
            () => window.begin && document.querySelector(".drawn"),
        );
        const gpu = await page.evaluate((schedule) => {
            const gl = document
                .querySelector(".drawn canvas")
                .getContext("webgl2");
            window.begin();
            if (schedule) {
                window.pose([0, 26, false]);
                window.armEast(schedule === "prior");
            }
            return gl.getParameter(
                gl.getExtension("WEBGL_debug_renderer_info")
                    .UNMASKED_RENDERER_WEBGL,
            );
        }, schedule);
        assert.match(gpu, /UHD Graphics 620/);
        if (wind) return await wind.record(page, browser.version(), gpu);
        if (turn) return await turn.record(page, browser.version(), gpu);
        if (walk) return await require("./walking.cjs").record(page, browser.version(), gpu, trial);
        const rows = [];
        const poses = [
            [-5, 15, false],
            [72, 15, false],
            [-60, 26, false],
            [160, 15, false],
            [-5, 15, true],
            [72, 15, true],
        ];
        if (lifecycle) {
            const sample = () => page.evaluate(() => window.state());
            async function record(stage) {
                await page.waitForTimeout(1000);
                const start = await sample();
                await page.waitForTimeout(2000);
                const end = await sample();
                rows.push({ stage, start, end });
                console.log(
                    stage,
                    end.frames - start.frames,
                    end.subscribers,
                    end.calls,
                );
            }
            let pose = poses[2];
            const dryEast = process.argv.includes("--dry-east");
            const east = [0, 26, dryEast];
            if (westLife) {
                const route = await import("../2026-12-27-pedestrians/walk.mjs");
                const { bearing, pitch, x, z } = route.pose(0);
                pose = [bearing, pitch, false, x, z];
            }
            await page.evaluate((p) => window.pose(p), pose);
            await record("entry");
            await page.evaluate(() => window.pauseWalk());
            await record("paused");
            await page.evaluate(() => window.begin());
            await record("continued");
            const cover = await page.context().newPage();
            await cover.bringToFront();
            await page.waitForFunction(() => document.hidden, undefined, {
                polling: 100,
                timeout: 5000,
            });
            await record("hidden");
            await page.bringToFront();
            await record("restored");
            await page.evaluate(() => window.setView("overhead"));
            await record("overhead");
            await page.evaluate(() => window.setView("walk"));
            await record("returned");
            if (westLife) {
                await page.evaluate((p) => window.pose(p), east);
                await record("east");
                await page.evaluate((p) => window.pose(p), pose);
                await record("reentered");
            }
            const file = westLife
                ? "../2026-12-27-pedestrians/lifecycle-" + (dryEast ? "dry-" : "") + (process.argv.includes("--people") ? "people" : "control") + ".json"
                : trial
                ? "lifecycle-flock.json"
                : "lifecycle-control.json";
            fs.writeFileSync(
                path.join(__dirname, file),
                JSON.stringify(
                    { chrome: browser.version(), gpu, pose, ...(westLife ? { east } : {}), rows },
                    null,
                    2,
                ) + "\n",
            );
            return;
        }
        if (capture) {
            const baseline = require("./idle.json");
            assert.equal(gpu, baseline.gpu);
            assert.equal(browser.version(), baseline.chrome);
            for (const i of [4, 2]) {
                const pose = poses[i];
                await page.evaluate((p) => window.pose(p), pose);
                await page.waitForTimeout(1000);
                for (const step of trial ? [0, 1, 2, 3] : [0]) {
                    const data = await page.evaluate(
                        ([p, step]) =>
                            new Promise((resolve) => {
                                window.phase = (step * Math.PI) / 58;
                                window.snap = resolve;
                                window.pose(p);
                            }),
                        [pose, step],
                    );
                    const sample = await page.evaluate(() => window.sample());
                    assert.equal(sample.ratio, 1);
                    assert.equal(sample.water, false);
                    assert.equal(
                        sample.calls,
                        baseline.rows[i].end.calls + Number(trial),
                    );
                    const name =
                        (i === 4 ? "theatre" : "sky") +
                        "-" +
                        (trial ? step : "control");
                    console.log(name, sample);
                    const file = path.join(__dirname, name + ".png");
                    const bytes = Buffer.from(data.split(",")[1], "base64");
                    if (through)
                        assert(bytes.equals(fs.readFileSync(file)), name);
                    else fs.writeFileSync(file, bytes);
                }
            }
            return;
        }
        for (const pose of pair
            ? [poses[0], poses[1], poses[0]]
            : [...poses, ...poses, poses[0]]) {
            const row = await page.evaluate(async (pose) => {
                const wait = (ms) =>
                    new Promise((done) => setTimeout(done, ms));
                const previous = window.sample().frames;
                window.pose(pose);
                await wait(1000);
                const start = window.sample();
                await wait(2000);
                const end = window.sample();
                const samples = window.trace.slice(start.frames, end.frames);
                return {
                    pose,
                    ...(samples.length ? { samples } : {}),
                    previous,
                    start,
                    end,
                    delta: end.frames - start.frames,
                };
            }, pose);
            console.log(pose, row.delta, row.end);
            rows.push(row);
        }
        const result = { chrome: browser.version(), gpu, rows };
        fs.writeFileSync(
            path.join(
                __dirname,
                pair
                    ? `${fixed ? "fixed" : "wet"}-${pair}-${trial ? "flock" : "control"}.json`
                    : trial
                      ? "candidate.json"
                      : "idle.json",
            ),
            JSON.stringify(result, null, 2) + "\n",
        );
        const control = JSON.parse(
            fs.readFileSync(path.join(__dirname, "idle.json")),
        );
        assert.equal(gpu, control.gpu);
        assert.equal(result.chrome, control.chrome);
        assert.deepEqual(
            rows.map((r) => r.pose),
            pair
                ? [poses[0], poses[1], poses[0]]
                : control.rows.map((r) => r.pose),
        );
        for (const [
            index,
            {
                pose: [angle, , dry],
                previous,
                start,
                end,
                delta,
            },
        ] of rows.entries()) {
            const inside = trial && [-5, -60].includes(angle);
            const wet = !dry && [-5, 72].includes(angle);
            if (pair) assert.equal(rows[index].samples.length, delta);
            if (fixed)
                for (const [, ratio] of rows[index].samples)
                    assert.equal(ratio, 1);
            assert(start.frames > previous);
            for (const sample of [start, end]) {
                assert.equal(sample.water, wet);
                assert.equal(sample.subscribers, Number(wet) + Number(inside));
                assert.equal(
                    sample.calls,
                    control.rows[pair && index === 2 ? 0 : index].end.calls +
                        Number(inside),
                );
            }
            assert(wet || inside ? delta > 1 : delta === 0);
        }
    } finally {
        await browser.close();
    }
}
run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
