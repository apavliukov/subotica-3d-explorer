const assert = require("node:assert/strict");
const control = require("./lifecycle-control.json");
const flock = require("./lifecycle-flock.json");
const stages = [
    "entry",
    "paused",
    "continued",
    "hidden",
    "restored",
    "overhead",
    "returned",
];

for (const run of [control, flock]) {
    assert.equal(run.chrome, control.chrome);
    assert.equal(run.gpu, control.gpu);
    assert.match(run.gpu, /UHD Graphics 620/);
    assert.deepEqual(run.pose, [-60, 26, false]);
    assert.deepEqual(
        run.rows.map((r) => r.stage),
        stages,
    );
    let previous = 0;
    for (const [i, { stage, start, end }] of run.rows.entries()) {
        const hidden = stage === "hidden";
        const map = stage === "overhead";
        const playing = stage !== "paused";
        const active = run === flock && !hidden && !map && playing;
        if (!hidden) assert(start.frames > previous, stage);
        assert(end.ms - start.ms >= 1999);
        for (const sample of [start, end]) {
            assert.equal(sample.hidden, hidden);
            assert.equal(sample.playing, playing);
            assert.equal(sample.view, map ? "overhead" : "walk");
            assert.equal(sample.water, false);
            if (!hidden) {
                assert.equal(sample.subscribers, Number(active));
                assert.equal(
                    sample.calls,
                    control.rows[i].end.calls + Number(active),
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
