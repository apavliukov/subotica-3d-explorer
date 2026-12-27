const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);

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
        "if (!isOverhead) frames++; if (!drawn) {",
    );
    inject(
        "src/main.js",
        "function fullRatio() {",
        `
        let frames = 0, dry = false;
        const otherWater = waterBounds.filter(s => s.radius !== 7);
        const streams = ['jets','splashes'].map(kind => scene.getObjectByName('New Fountain ' + kind));
        if (otherWater.length !== waterBounds.length - 1 || !streams.every(m => m.visible))
            throw Error('Unexpected fountain layout');
        window.pose = ([bearing, pitch, off]) => {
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
    execFileSync("node", ["node_modules/vite/bin/vite.js", "build"], {
        cwd: root,
        stdio: "inherit",
    });
}

async function run() {
    build();
    const browser = await chromium.launch({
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
        const page = await browser.newPage({
            viewport: { width: 1280, height: 720 },
            deviceScaleFactor: 1,
        });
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
        const gpu = await page.evaluate(() => {
            const gl = document
                .querySelector(".drawn canvas")
                .getContext("webgl2");
            window.begin();
            return gl.getParameter(
                gl.getExtension("WEBGL_debug_renderer_info")
                    .UNMASKED_RENDERER_WEBGL,
            );
        });
        assert.match(gpu, /UHD Graphics 620/);
        const rows = [];
        const poses = [
            [-5, 15, false],
            [72, 15, false],
            [-60, 26, false],
            [160, 15, false],
            [-5, 15, true],
            [72, 15, true],
        ];
        for (const pose of [...poses, ...poses, poses[0]]) {
            const row = await page.evaluate(async (pose) => {
                const wait = (ms) =>
                    new Promise((done) => setTimeout(done, ms));
                const previous = window.sample().frames;
                window.pose(pose);
                await wait(1000);
                const start = window.sample();
                await wait(2000);
                const end = window.sample();
                return {
                    pose,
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
            path.join(__dirname, "idle.json"),
            JSON.stringify(result, null, 2) + "\n",
        );
        for (const {
            pose: [angle, , dry],
            previous,
            start,
            end,
            delta,
        } of rows) {
            const wet = !dry && [-5, 72].includes(angle);
            assert(start.frames > previous);
            for (const sample of [start, end]) {
                assert.equal(sample.water, wet);
                assert.equal(sample.subscribers, Number(wet));
            }
            assert(wet ? delta > 1 : delta === 0);
        }
    } finally {
        await browser.close();
    }
}
run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
