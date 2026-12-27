const fs = require("node:fs");
const assert = require("node:assert/strict");
const trial = process.argv.includes("--flutter");
exports.install = (root, inject) => {
    assert(process.argv.includes("--capture"));
    const edit = (...args) => inject("src/main.js", ...args);
    edit(
        "walking.position.set(78, 1.65, -18);",
        "walking.position.set(x, 1.65, z);",
    );
    edit(
        "walking.lookAt(78 + Math.cos(a)*Math.cos(p), 1.65 + Math.sin(p), -18 + Math.sin(a)*Math.cos(p));",
        "if (bearing > 0) walking.lookAt(42.68, 2.6, 42); else walking.lookAt(x+10, 2.6, z+8);",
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
    fs.copyFileSync(__dirname + "/trial.mjs", root + "/src/trial.mjs");
    edit(
        "import { Euler,",
        "import { installFlag } from './trial.mjs'; import { Euler,",
    );
    edit(
        "let stopWater = null;",
        "let stopWater = null; const flag = installFlag(scene, clock, " +
            trial +
            ");",
    );
    edit(
        "if (shown && !stopWater)",
        "flag(view, currentView === 'walk' && playing && !document.hidden); if (shown && !stopWater)",
    );
};

exports.record = async (page, chrome, gpu) => {
    for (const [view, x, z] of [
        ["near", 45, 38],
        ["far", 48, 12],
    ]) {
        const rows = [];
        await page.evaluate(() => {
            window.phase = null;
        });
        for (const sign of [1, -1, 1, -1]) {
            await page.evaluate((p) => window.pose(p), [sign, 0, false, x, z]);
            await page.waitForTimeout(1000);
            const start = await page.evaluate(() => window.sample());
            await page.waitForTimeout(2000);
            const end = await page.evaluate(() => window.sample());
            rows.push({ sign, start, end, draws: end.frames - start.frames });
            console.log(rows.at(-1).draws, end);
        }
        const result = await require("../2026-12-27-wind/pixels.cjs").measure(
            page,
            [1, 0, false, x, z],
            60,
        );
        const name = view + (trial ? "Flutter" : "Static");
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
        if (!trial || view === "near")
            assert(trial ? stats.changes > 0 : stats.changes === 0);
    }
};
