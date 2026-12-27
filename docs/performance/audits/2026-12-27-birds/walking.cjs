const fs = require("node:fs");
const path = require("node:path");

exports.install = (root, inject) => {
    fs.copyFileSync(
        path.join(__dirname, "walk.mjs"),
        path.join(root, "src/walk.mjs"),
    );
    const patch = (anchor, replacement) =>
        inject("src/main.js", anchor, replacement);
    patch(
        "import { Euler,",
        `
        import { pose, duration } from './walk.mjs';
        import { createGpuTimer } from './profile/gpu-timer.js';
        import { Euler,`,
    );
    patch(
        "function render(time) {",
        `
        const timer = createGpuTimer(renderer.getContext());
        let leg = null;
        window.walkLeg = () => new Promise(resolve => {
            leg = { resolve, samples: [] };
            requestFrame();
        });
        function render(time) {
            const started = performance.now();
            if (leg) {
                timer.begin();
                leg.start ??= time;
                const t = Math.min(duration, (time - leg.start) / 1000);
                const { x, z, bearing, pitch } = pose(t);
                const a = bearing * Math.PI / 180, p = pitch * Math.PI / 180;
                walking.position.set(x, 1.65, z);
                walking.lookAt(x + Math.cos(a)*Math.cos(p), 1.65 + Math.sin(p), z + Math.sin(a)*Math.cos(p));
            }`,
    );
    patch("previous = moving ||", "previous = leg || moving ||");
    patch("const busy = moving ||", "const busy = !!leg || moving ||");
    patch(
        "if (moving || turning || animating) requestFrame();",
        `
        if (leg) {
            const { calls, triangles } = renderer.info.render;
            const sample = { time, calls, triangles, gpu: null, water: !!stopWater,
                birds: clock.count - Number(!!stopWater), ratio: renderer.getPixelRatio(),
                elapsed: clock.elapsed.value, cpu: 0 };
            timer.end(sample);
            sample.cpu = performance.now() - started;
            leg.samples.push(sample);
            if (time - leg.start >= duration * 1000) {
                const { samples, resolve } = leg;
                leg = null;
                const drain = () => {
                    timer.poll();
                    if (timer.pending) requestAnimationFrame(drain);
                    else resolve(samples);
                };
                requestAnimationFrame(drain);
            }
        }
        if (leg || moving || turning || animating) requestFrame();`,
    );
};

exports.record = async (page, chrome, gpu, trial) => {
    await page.evaluate(() => window.pose([-130, 26, false]));
    await page.waitForTimeout(4000);
    const canvas = await page.evaluate(() => {
        window.sample();
        const { width, height } = document.querySelector(".drawn canvas");
        return [width, height];
    });
    const passes = [];
    for (let i = 0; i < 2; i++) {
        passes.push(await page.evaluate(() => window.walkLeg()));
        await page.evaluate(() => window.sample());
    }
    const prefix = process.argv.includes("--fixed") ? "walk" : "walk-adaptive";
    const file = `${prefix}-${trial ? "flock" : "control"}.json`;
    fs.writeFileSync(
        path.join(__dirname, file),
        JSON.stringify({ chrome, gpu, canvas, passes }),
    );
};
