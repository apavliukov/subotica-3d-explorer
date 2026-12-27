const fs = require("node:fs");
const assert = require("node:assert/strict");
const trial = process.argv.includes("--leaves");
exports.install = (root, inject) => {
    assert(process.argv.includes("--capture"));
    for (const file of ["trial.mjs", "leaves.mjs"])
        fs.copyFileSync(__dirname + "/" + file, root + "/src/" + file);
    const edit = (...args) => inject("src/main.js", ...args);
    edit(
        "import { Euler,",
        "import {install} from './trial.mjs'; import {createGpuTimer} from './profile/gpu-timer.js'; import { Euler,",
    );
    edit(
        "walking.position.set(78, 1.65, -18);",
        "walking.position.set(45,1.65,38);",
    );
    edit(
        "walking.lookAt(78 + Math.cos(a)*Math.cos(p), 1.65 + Math.sin(p), -18 + Math.sin(a)*Math.cos(p));",
        "if(bearing>0) walking.lookAt(43,1.5,41.8); else {fall?.cancel();walking.lookAt(55,2.6,46);}",
    );
    edit(
        "let stopWater = null;",
        `let stopWater=null;
const timer=createGpuTimer(renderer.getContext());
let fall;
window.fire=()=>{
trace.length=0;
window.trigger=performance.now();
if(${trial}){
fall??=install(scene,clock);
fall.start();
requestFrame();
}
};
window.read=()=>{timer.poll();return {trace,trigger:window.trigger,size:[renderer.domElement.width,renderer.domElement.height]}};
window.freeze=()=>{fall?.place(.9);requestFrame()};
`,
    );
    edit(
        "clock.elapsed.value = window.phase ?? 0;",
        "if(animating) clock.advance(seconds);",
    );
    edit(
        "function render(time) {",
        "function render(time) {const start=performance.now();if(window.trigger)timer.begin();",
    );
    edit(
        "if (window.snap)",
        `if(window.trigger){
const row={time,start,age:window.age,gpu:null,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,subs:clock.count,ratio:renderer.getPixelRatio()};
timer.end(row);
row.cpu=performance.now()-start;
trace.push(row);
}
if (window.snap)`,
    );
};
exports.record = async (page, chrome, gpu) => {
    const name = trial ? "leaves" : "control";
    const rows = [];
    const sample = () => page.evaluate(() => window.sample());
    async function idle() {
        await page.waitForTimeout(1000);
        const a = await sample();
        await page.waitForTimeout(2000);
        return [a, await sample()];
    }
    for (const visit of ["first", "warm", "exit"]) {
        await page.evaluate(() => window.pose([1, 0, false]));
        const before = await idle();
        await page.evaluate(() => window.fire());
        if (visit === "exit") {
            await page.waitForTimeout(700);
            await page.evaluate(() => window.pose([-1, 0, false]));
        } else await page.waitForTimeout(2400);
        const after = await idle();
        const data = await page.evaluate(() => window.read());
        rows.push({ visit, before, after, ...data });
        fs.writeFileSync(
            __dirname + "/" + name + ".json",
            JSON.stringify({ chrome, gpu, rows }) + "\n",
        );
        console.log(name, visit, data.trace.length, after);
        for (const [a, b] of [before, after]) {
            assert.equal(a.frames, b.frames);
            for (const s of [a, b])
                assert(!s.water && !s.subscribers && s.ratio === 1);
        }
        assert.deepEqual(data.size, [1201, 650]);
    }
    const png = await page.evaluate(
        () =>
            new Promise((resolve) => {
                window.snap = resolve;
                window.pose([1, 0, false]);
                window.freeze();
            }),
    );
    fs.writeFileSync(
        "build/bench/event-" + name + ".png",
        Buffer.from(png.split(",")[1], "base64"),
    );
};
