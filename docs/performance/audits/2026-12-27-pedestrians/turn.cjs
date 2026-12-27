const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const trial = process.argv.includes("--people");
exports.install = (root, inject) => {
    assert(
        process.argv.includes("--fixed") && process.argv.includes("--capture"),
    );
    const main = "src/main.js";
    inject(
        main,
        "walking.position.set(78, 1.65, -18);",
        "walking.position.set(66, 1.65, -11);",
    );
    inject(main, "walking.lookAt(78 +", "walking.lookAt(66 +");
    inject(main, "-18 + Math.sin(a)", "-11 + Math.sin(a)");
    inject(
        main,
        "calls: renderer.info.render.calls",
        "triangles: renderer.info.render.triangles, calls: renderer.info.render.calls",
    );
    exports.installPeople(root, inject);
    if (!trial) return;
    inject(
        main,
        "clock.elapsed.value = window.phase ?? 0;",
        "clock.elapsed.value = window.phase ?? 0; if(animating) clock.advance(0);",
    );
};
exports.installPeople = (root, inject) => {
    const main = "src/main.js";
    if (!trial) return;
    if (process.argv.includes("--crowd")) {
        fs.copyFileSync(
            path.join(__dirname, "crowd.mjs"),
            path.join(root, "src/crowd.mjs"),
        );
    }
    for (const file of ["walkers.mjs", "paths.mjs"])
        fs.copyFileSync(
            path.join(__dirname, file),
            path.join(root, "src", file),
        );
    inject(
        main,
        "import { Euler,",
        (process.argv.includes("--crowd") ? "import './crowd.mjs'; " : "") +
            "import {walkers} from './walkers.mjs'; import { Euler,",
    );
    inject(
        main,
        "let stopWater = null;",
        "let stopWater = null; const watchPeople = walkers(scene,clock);",
    );
    inject(
        main,
        "if (shown && !stopWater)",
        "watchPeople(view,currentView==='walk' && playing && !document.hidden); if (shown && !stopWater)",
    );
};
exports.record = async (page, chrome, gpu) => {
    const { control } = await import("./paths.mjs");
    const p = [control.bearing, control.pitch, false];
    await page.evaluate((p) => window.pose(p), p);
    await page.waitForTimeout(1300);
    console.log(chrome, gpu);
    for (const step of [0, 1, 2, 3, 4, 5, 6, 7]) {
        const data = await page.evaluate(
            ([p, t]) =>
                new Promise((resolve) => {
                    window.phase = t;
                    window.snap = resolve;
                    window.pose(p);
                }),
            [p, step / 8],
        );
        const sample = await page.evaluate(() => window.sample());
        assert.equal(sample.ratio, 1);
        console.log(step, JSON.stringify(sample));
        fs.writeFileSync(
            path.join(
                __dirname,
                (trial
                    ? process.argv.includes("--crowd")
                        ? "crowd"
                        : "turn"
                    : "control") +
                    step +
                    ".png",
            ),
            Buffer.from(data.split(",")[1], "base64"),
        );
        if (!trial && !sample.water) break;
    }
};
