const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const verify = process.argv.includes("--verify");

exports.install = (inject, patch) => {
    inject("src/walkers.mjs", "scene.add(mesh);", `
        scene.add(mesh);
        mesh.onAfterRender = () => {
            if (!mesh.instanceColor || mesh.count !== 44) throw Error("Incomplete batch");
            window.submissions++;
        };`);
    patch("const watchPeople = walkers(scene,clock);", `
        window.submissions = 0;
        const watchPeople = walkers(scene,clock);
        let eastFrame, finishEast, force = false;
        window.armEast = prior => {
            force = prior;
            window.eastDone = new Promise(resolve => { finishEast = resolve; });
        };
        window.eastState = () => ({ ...eastFrame, held: window.submissions,
            subscribers: clock.count - Number(!!stopWater) });`);
    patch("watchPeople(view,", "watchPeople(force ? { intersectsSphere: () => true } : view,");
    patch("const started = performance.now();", `
        const started = performance.now();
        const before = window.submissions;`);
    patch("if (leg) beforeDraw = performance.now();",
        "if (leg || finishEast) beforeDraw = performance.now();");
    patch("if (leg) afterDraw = performance.now();", `
        if (leg || finishEast) afterDraw = performance.now();
        if (finishEast) {
            eastFrame = { before, after: window.submissions, draw: afterDraw - beforeDraw,
                cpu: performance.now() - started, ratio: renderer.getPixelRatio(),
                calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
            force = false;
            watchPeople(view, true);
            requestFrame();
            finishEast();
            finishEast = null;
        }`);
    patch("leg.samples.push(sample);", `
        sample.before = before;
        sample.after = window.submissions;
        leg.samples.push(sample);`);
    if (verify) patch("time - leg.start >= duration * 1000", "leg.samples.length === 3");
};

exports.save = ({ chrome, gpu, canvas, east, passes }, schedule) => {
    const expected = Number(schedule === "prior");
    assert.equal(east.before, 0);
    assert.equal(east.after, expected);
    assert.equal(east.held, expected);
    assert.equal(east.subscribers, 0);
    assert.equal(passes.length, 2);
    assert.equal(passes[0][0].before, expected);
    for (const rows of passes) {
        if (verify) assert.equal(rows.length, 3);
        else assert(rows.at(-1).time - rows[0].time >= 15000);
        for (const [i, row] of rows.entries()) {
            assert.equal(row.people, 1);
            assert.equal(row.after, row.before + 1);
            if (i) assert.equal(row.before, rows[i - 1].after);
        }
    }
    assert(passes[1][0].before >= passes[0].at(-1).after);
    const result = { chrome, gpu, canvas, schedule, east, passes };
    if (verify) {
        result.passes = passes.map(rows => rows.map(r => [r.before, r.after]));
        delete east.draw;
        delete east.cpu;
        console.log(JSON.stringify(result));
        return;
    }
    const prefix = process.argv.includes("--fixed") ? "walk" : "walk-adaptive";
    const dir = path.join(__dirname, "submission");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, prefix + "-" + schedule + ".json"),
        JSON.stringify(result), { flag: "wx" });
};
