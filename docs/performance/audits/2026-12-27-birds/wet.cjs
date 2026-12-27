const assert = require("node:assert/strict");

const fixed = process.argv.includes("--fixed");
for (const name of [
    "1-control",
    "1-flock",
    "2-flock",
    "2-control",
    "3-control",
    "3-flock",
]) {
    const { rows, gpu, chrome } = require(`./${fixed ? "fixed" : "wet"}-${name}.json`);
    const baseline = require("./idle.json");
    assert.equal(gpu, baseline.gpu);
    assert.equal(chrome, baseline.chrome);
    assert.deepEqual(
        rows.map((r) => r.pose),
        [baseline.rows[0].pose, baseline.rows[1].pose, baseline.rows[0].pose],
    );
    for (const [index, { samples, delta, start, end }] of rows.entries()) {
        assert.equal(samples.length, delta);
        assert.equal(end.frames - start.frames, delta);
        const times = samples.map(([time]) => time);
        const gaps = times
            .slice(1)
            .map((time, i) => time - times[i])
            .sort((a, b) => a - b);
        assert(gaps[0] > 0);
        const percentile = (p) =>
            gaps[Math.ceil(p * gaps.length) - 1].toFixed(1);
        const scales = {};
        for (const [, ratio] of samples) {
            if (fixed) assert.equal(ratio, 1);
            scales[ratio] = (scales[ratio] ?? 0) + 1;
        }
        const fps = (1000 * gaps.length) / (times.at(-1) - times[0]);
        const floor = Math.min(
            ...times
                .filter((t) => t - times[0] >= 1000)
                .map((t) => times.filter((u) => u > t - 1000 && u <= t).length),
        );
        console.log(
            name,
            ["entry", "exit", "return"][index],
            delta,
            fps.toFixed(2),
            floor,
            percentile(0.95),
            percentile(0.99),
            percentile(1),
            gaps.filter((g) => g > 35).length,
            gaps.filter((g) => g > 100).length,
            JSON.stringify(scales),
        );
    }
}
