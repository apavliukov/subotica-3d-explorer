const fs = require("node:fs");
const assert = require("node:assert/strict");
const trial = process.argv.includes("--rider");
exports.install = (root, inject) => {
    assert(process.argv.includes("--capture"));
    for (const file of ["path.mjs", "trial.mjs"])
        fs.copyFileSync(__dirname + "/" + file, root + "/src/" + file);
    const edit = (...args) => inject("src/main.js", ...args);
    edit(
        "import { Euler,",
        "import { rider } from './trial.mjs'; import { Euler,",
    );
    edit(
        "walking.position.set(78, 1.65, -18);",
        "walking.position.set(x, 1.65, z);",
    );
    edit(
        "walking.lookAt(78 + Math.cos(a)*Math.cos(p), 1.65 + Math.sin(p), -18 + Math.sin(a)*Math.cos(p));",
        "walking.lookAt(68,.9,bearing>9?-13:-23);",
    );
    edit(
        "let stopWater = null;",
        `let stopWater = null, place;
window.startPass=(pose,live)=>{
 place ??= ${trial ? "rider(scene)" : "()=>{}"};
 window.trace.length=0;
 window.phase=pose[0];
 window.live=live;
 window.stop?.();
 window.stop=live?clock.add({}):null;
 window.pose(pose);
};`,
    );
    edit(
        "clock.elapsed.value = window.phase ?? 0;",
        `if(window.live && trace.length) window.phase+=clock.advance(seconds);
if(place) place(window.phase);`,
    );
    edit(
        "if (window.snap)",
        `if(window.live){
trace.push([time,window.phase,renderer.info.render.calls,renderer.info.render.triangles]);
if(window.phase>=window.finish){window.stop();window.live=false;}
}
if (window.snap)`,
    );
};
exports.record = async (page, chrome, gpu) => {
    const name = trial ? "rider" : "control";
    const rows = [];
    for (const [view, pass, x, z] of [
        ["close", 12, 68, -10],
        ["lamp", 6, 89, -21.5],
    ]) {
        for (const visit of ["entry", "return"]) {
            await page.evaluate(
                (p) => {
                    window.finish = p[0] + 2;
                    window.startPass(p, true);
                },
                [pass - 1, 0, false, x, z],
            );
            await page.waitForFunction(() => !window.live);
            const row = await page.evaluate(() => ({
                sample: window.sample(),
                trace: window.trace.slice(),
                size: [
                    document.querySelector(".drawn canvas").width,
                    document.querySelector(".drawn canvas").height,
                ],
            }));
            rows.push({ view, visit, ...row });
            console.log(view, visit, row.sample, row.size, row.trace.length);
            fs.writeFileSync(
                __dirname + "/" + name + ".json",
                JSON.stringify({ gpu, chrome, rows }) + "\n",
            );
            assert(
                !row.sample.water &&
                    row.sample.ratio === 1 &&
                    !row.sample.subscribers,
            );
            await page.waitForTimeout(1000);
        }
        for (const offset of [-0.25, 0, 0.25]) {
            const data = await page.evaluate(
                ({ p, offset }) =>
                    new Promise((resolve) => {
                        window.snap = resolve;
                        window.startPass(p, false);
                        window.phase += offset;
                    }),
                { p: [pass, 0, false, x, z], offset },
            );
            fs.writeFileSync(
                "build/bench/" + name + view + offset + ".png",
                Buffer.from(data.split(",")[1], "base64"),
            );
        }
    }
};
