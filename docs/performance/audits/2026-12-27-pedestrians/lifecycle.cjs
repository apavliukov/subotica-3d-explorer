const assert = require("node:assert/strict");
const dry = process.argv.includes("--dry-east");
const prefix = dry ? "./lifecycle-dry-" : "./lifecycle-";
const control = require(prefix + "control.json");
const people = require(prefix + "people.json");
const stages = [
    "entry",
    "paused",
    "continued",
    "hidden",
    "restored",
    "overhead",
    "returned",
    "east",
    "reentered",
];

for (const run of [control, people]) {
    assert.equal(run.chrome, control.chrome);
    assert.equal(run.gpu, control.gpu);
    assert.match(run.gpu, /UHD Graphics 620/);
    assert.deepEqual(run.pose, [Math.atan2(-9, -6) * 180 / Math.PI, -10, false, 74.5, -10.5]);
    assert.deepEqual(run.east, [0, 26, dry]);
    assert.deepEqual(
        run.rows.map((r) => r.stage),
        stages,
    );
    let previous = 0;
    for (const [i, { stage, start, end }] of run.rows.entries()) {
        const hidden = stage === "hidden";
        const map = stage === "overhead";
        const playing = stage !== "paused";
        const water = stage === "east" && !dry;
        const walkers = run === people && !map && playing && stage !== "east";
        const active = !hidden && (water || walkers);
        if (!hidden) assert(start.frames > previous, stage);
        assert(end.ms - start.ms >= 1999);
        for (const sample of [start, end]) {
            assert.equal(sample.hidden, hidden);
            assert.equal(sample.playing, playing);
            assert.equal(sample.view, map ? "overhead" : "walk");
            assert.equal(sample.water, water);
            assert.deepEqual(sample.canvas, control.rows[i].end.canvas);
            assert.equal(sample.subscribers, Number(water || walkers));
            if (!hidden) {
                assert.equal(
                    sample.calls,
                    control.rows[i].end.calls + Number(walkers),
                );
            }
        }
        const frames = end.frames - start.frames;
        const elapsed = end.elapsed - start.elapsed;
        assert(
            active ? frames > 1 && elapsed > 0 : frames === 0 && elapsed === 0,
            stage,
        );
        console.log(
            stage,
            frames,
            elapsed.toFixed(3),
            start.subscribers,
            end.subscribers,
            end.calls,
        );
        previous = end.frames;
    }
}
