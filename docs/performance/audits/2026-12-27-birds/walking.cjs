const fs = require("node:fs");
const path = require("node:path");

const schedule = process.env.WEST_SUBMISSION;
const probe = schedule && require("../2026-12-27-pedestrians/submission.cjs");
const uploads = process.argv.includes("--uploads");
const west = process.argv.includes("--west");
const dir = west
    ? path.resolve(__dirname, "../2026-12-27-pedestrians")
    : __dirname;
exports.install = (root, inject) => {
    fs.copyFileSync(
        path.join(dir, "walk.mjs"),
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
    if (west) {
        // Time every westbound callback so transitions and stalls retain context.
        patch(
            "const started = performance.now();",
            `const started = performance.now();
            const initialRatio = leg && renderer.getPixelRatio();
            let beforeWatch, afterWatch, afterClock, beforeRatio, afterRatio, beforeDraw, afterDraw;`,
        );
        patch(
            "watchWater();",
            `if (leg) beforeWatch = performance.now();
            watchWater();
            if (leg) afterWatch = performance.now();`,
        );
        const scale = "useRatio(busy ? motionRatio() * (fixed ? 1 : scaler.scale) : fullRatio());";
        patch(
            scale,
            `const targetRatio = busy ? motionRatio() * (fixed ? 1 : scaler.scale) : fullRatio();
            if (leg) beforeRatio = performance.now();
            useRatio(targetRatio);
            if (leg) afterRatio = performance.now();`,
        );
        patch(
            "renderer.info.reset();",
            "if (leg) beforeDraw = performance.now(); renderer.info.reset();",
        );
        patch(
            "if (!drawn) {",
            "if (leg) afterDraw = performance.now(); if (!drawn) {",
        );
        require("../2026-12-27-pedestrians/turn.cjs").installPeople(
            root,
            inject,
        );
        patch(
            "const { x, z, bearing, pitch } = pose(t);",
            "clock.elapsed.value = t; const { x, z, bearing, pitch } = pose(t);",
        );
        patch(
            "if (animating) clock.advance(seconds);",
            "if (animating) clock.advance(leg ? 0 : seconds); if (leg) afterClock = performance.now();",
        );
    }
    patch("previous = moving ||", "previous = leg || moving ||");
    patch("const busy = moving ||", "const busy = !!leg || moving ||");
    patch(
        "if (moving || turning || animating) requestFrame();",
        `
        if (leg) {
            const { calls, triangles } = renderer.info.render;
            const sample = { time, calls, triangles, gpu: null, water: !!stopWater,
                ${west ? "people" : "birds"}: clock.count - Number(!!stopWater), ratio: renderer.getPixelRatio(),
                elapsed: clock.elapsed.value, cpu: 0 };
            timer.end(sample);
            sample.cpu = performance.now() - started;
            ${west ? `sample.initialRatio = initialRatio; sample.phases = {
                setup: beforeWatch - started,
                visibility: afterWatch - beforeWatch,
                animation: afterClock - afterWatch,
                prepare: beforeRatio - afterClock + (beforeDraw - afterRatio),
                useRatio: afterRatio - beforeRatio,
                draw: afterDraw - beforeDraw,
                finish: started + sample.cpu - afterDraw
            };` : ""}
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
    if (uploads) {
        if (!west || !process.argv.includes("--people") || probe)
            throw Error("Use --uploads with --west --people only");
        inject("src/walkers.mjs", "scene.add(mesh);", "scene.add(mesh); window.walkerMesh = mesh;");
        patch("let leg = null;", `
            let leg = null;
            const gl = renderer.getContext();
            const bytes = { matrix: 0, color: 0 };
            for (const method of ["bufferData", "bufferSubData"]) {
                const original = gl[method];
                gl[method] = function (...args) {
                    const data = args[method === "bufferData" ? 1 : 2];
                    const mesh = window.walkerMesh;
                    if (leg && data && mesh) {
                        const size = method === "bufferSubData" && args[4]
                            ? args[4] * data.BYTES_PER_ELEMENT : data.byteLength;
                        if (data === mesh.instanceMatrix.array) bytes.matrix += size;
                        if (data === mesh.instanceColor?.array) bytes.color += size;
                    }
                    return original.apply(this, args);
                };
            }`);
        patch("leg.samples.push(sample);", `
            sample.matrix = bytes.matrix;
            sample.color = bytes.color;
            bytes.matrix = bytes.color = 0;
            leg.samples.push(sample);`);
    }
    if (probe) probe.install(inject, patch);
};

exports.record = async (page, chrome, gpu, trial) => {
    if (west) {
        if (trial) throw Error("Use --people with --west");
        trial = process.argv.includes("--people");
        if (probe) await page.evaluate(() => window.eastDone);
        else await page.evaluate(() => window.pose([0, 26, false]));
    } else await page.evaluate(() => window.pose([-130, 26, false]));
    await page.waitForTimeout(4000);
    const canvas = await page.evaluate(() => {
        window.sample();
        const { width, height } = document.querySelector(".drawn canvas");
        return [width, height];
    });
    const east = probe && await page.evaluate(() => window.eastState());
    const passes = [];
    for (let i = 0; i < 2; i++) {
        passes.push(await page.evaluate(() => window.walkLeg()));
        await page.evaluate(() => window.sample());
    }
    if (probe) return probe.save({ chrome, gpu, canvas, east, passes }, schedule);
    const prefix = process.argv.includes("--fixed") ? "walk" : "walk-adaptive";
    const group = process.argv.includes("--crowd") ? "crowd" : "people";
    const file = `${prefix}-${trial ? (west ? group : "flock") : "control"}.json`;
    fs.writeFileSync(
        path.join(dir, uploads ? "population" : ".", file),
        JSON.stringify({ chrome, gpu, canvas, passes }),
    );
};
