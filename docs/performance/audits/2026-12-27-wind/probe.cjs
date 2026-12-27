const fs = require("node:fs");
const assert = require("node:assert/strict");
const trial = process.argv.includes("--sway");
exports.install = (root, inject) => {
    assert(process.argv.includes("--capture"));
    const edit = (...args) => inject("src/main.js", ...args);
    edit(
        "walking.position.set(78, 1.65, -18);",
        "walking.position.set(29, 1.65, 42);",
    );
    edit(
        "walking.lookAt(78 + Math.cos(a)*Math.cos(p), 1.65 + Math.sin(p), -18 + Math.sin(a)*Math.cos(p));",
        "walking.lookAt(29 + bearing*10, 6, 42 + bearing*14);",
    );
    edit(
        "clock.elapsed.value = window.phase ?? 0;",
        "if (window.phase != null) clock.elapsed.value = window.phase; else if (animating) clock.advance(seconds);",
    );
    edit(
        "window.snap(renderer.domElement.toDataURL());",
        "window.snap(renderer.domElement);",
    );
    edit(
        "calls: renderer.info.render.calls, ratio:",
        "triangles: renderer.info.render.triangles, calls: renderer.info.render.calls, ratio:",
    );
    if (!trial) return;
    fs.copyFileSync(__dirname + "/trial.mjs", root + "/src/trial.mjs");
    edit(
        "import { Euler,",
        "import { installWind } from './trial.mjs'; import { Euler,",
    );
    edit(
        "let stopWater = null;",
        "let stopWater = null; const wind = installWind(scene, clock);",
    );
    edit(
        "if (shown && !stopWater)",
        "wind(view, currentView === 'walk' && playing && !document.hidden); if (shown && !stopWater)",
    );
};

exports.record = async (page, chrome, gpu) => {
    const rows = [];
    for (const sign of [1, -1, 1, -1]) {
        await page.evaluate((s) => window.pose([s, 0, false]), sign);
        await page.waitForTimeout(1000);
        const start = await page.evaluate(() => window.sample());
        await page.waitForTimeout(2000);
        const end = await page.evaluate(() => window.sample());
        rows.push({ sign, start, end, draws: end.frames - start.frames });
        console.log(rows.at(-1).draws, end);
    }
    const result = await page.evaluate(async () => {
        let a,
            b,
            peak = 0,
            event,
            count = 0,
            changes = 0,
            size;
        const shots = {};
        for (let i = -1; i <= 120; i++) {
            const c = await new Promise((resolve) => {
                window.phase = i / 30;
                window.snap = (canvas) => {
                    const gl = canvas.getContext("webgl2");
                    size = [canvas.width, canvas.height];
                    const pixels = new Uint8Array(
                        canvas.width * canvas.height * 4,
                    );
                    gl.readPixels(
                        0,
                        0,
                        ...size,
                        gl.RGBA,
                        gl.UNSIGNED_BYTE,
                        pixels,
                    );
                    if (i >= 0 && i <= 2)
                        shots[i] = canvas.toDataURL().split(",")[1];
                    resolve(pixels);
                };
                window.pose([1, 0, false]);
            });
            if (a)
                for (let j = 0; j < c.length; j += 4) {
                    const left = b[j + 1] - a[j + 1],
                        right = b[j + 1] - c[j + 1];
                    if (Math.abs(right) >= 16) changes++;
                    if (left * right <= 0) continue;
                    const contrast = Math.min(Math.abs(left), Math.abs(right));
                    if (contrast >= 16) count++;
                    if (contrast > peak) {
                        peak = contrast;
                        event = {
                            frame: i - 1,
                            x: (j / 4) % size[0],
                            y: size[1] - 1 - Math.floor(j / 4 / size[0]),
                            green: [a[j + 1], b[j + 1], c[j + 1]],
                        };
                    }
                }
            a = b;
            b = c;
        }
        return { size, changes, count, peak, event, shots };
    });
    const name = trial ? "sway" : "static";
    const { shots, ...stats } = result;
    console.log(gpu, stats);
    for (const [i, data] of Object.entries(shots))
        fs.writeFileSync(
            "build/bench/" + name + i + ".png",
            Buffer.from(data, "base64"),
        );
    fs.writeFileSync(
        __dirname + "/" + name + ".json",
        JSON.stringify({ chrome, gpu, rows, stats }, null, 2) + "\n",
    );
    for (const { sign, start, end, draws } of rows) {
        assert(!start.water && !end.water && end.ratio === 1);
        assert.equal(end.subscribers, Number(trial && sign === 1));
        assert(end.subscribers ? draws > 1 : draws === 0);
    }
    assert(trial ? stats.changes > 0 : stats.changes === 0);
};
