const assert = require("node:assert/strict");
const adaptive = process.argv.includes("--adaptive");
const prefix = adaptive ? "walk-adaptive" : "walk";
const control = require(`./${prefix}-control.json`);
const flock = require(`./${prefix}-flock.json`);
for (const key of ["chrome", "gpu", "canvas"])
    assert.deepEqual(control[key], flock[key]);
console.log(control.chrome, control.gpu, control.canvas);
const round = (x) => Number(x.toFixed(2));
const mean = (a) => round(a.reduce((s, x) => s + x, 0) / a.length);
const pct = (a, p) =>
    round([...a].sort((a, b) => a - b)[Math.ceil(a.length * p) - 1]);
console.log(
    "pass window frames fps floor p95 p99 max >35 >100 cpuMean cpu95 gpuN gpuMean gpu95 calls triangles" +
        (adaptive ? " ratio:frames" : ""),
);
for (const [name, run] of Object.entries({ control, flock })) {
    assert.equal(run.passes.length, 2);
    for (const [index, rows] of run.passes.entries()) {
        const id = name + "-" + (index + 1);
        const ms = (r) => r.time - rows[0].time;
        assert(ms(rows.at(-1)) >= 10000);
        for (const r of rows) {
            assert(Number.isFinite(r.ratio) && r.ratio > 0);
            if (!adaptive) assert.equal(r.ratio, 1);
        }
        for (const key of ["birds", "water"]) {
            const changes = rows.filter(
                (r, i) => !i || r[key] !== rows[i - 1][key],
            );
            console.log(
                id,
                key,
                changes.map((r) => [round(ms(r)), r[key]]),
            );
            assert.deepEqual(
                changes.map((r) => r[key]),
                key === "water"
                    ? [false, true]
                    : name === "control"
                      ? [0]
                      : [0, 1, 0],
            );
        }
        for (const [lo, hi] of [
            [0, Infinity],
            [0, 1800],
            [2200, 3700],
            [4000, 8000],
            [8500, 10000],
        ]) {
            const segment = rows.filter((r) => ms(r) >= lo && ms(r) <= hi);
            const times = segment.map(ms);
            const gaps = times.slice(1).map((t, i) => t - times[i]);
            assert(Math.min(...gaps) > 0);
            const floor = Math.min(
                ...times
                    .filter((t) => t - times[0] >= 1000)
                    .map(
                        (t) =>
                            times.filter((u) => u > t - 1000 && u <= t).length,
                    ),
            );
            assert(Number.isFinite(floor));
            const cpu = segment.map((r) => r.cpu),
                gpu = segment.map((r) => r.gpu).filter((x) => x !== null);
            const ratios = new Map();
            for (const { ratio } of segment)
                ratios.set(ratio, (ratios.get(ratio) ?? 0) + 1);
            console.log(
                id,
                hi === Infinity ? "all" : lo + "-" + hi,
                times.length,
                round((1000 * gaps.length) / (times.at(-1) - times[0])),
                floor,
                pct(gaps, 0.95),
                pct(gaps, 0.99),
                pct(gaps, 1),
                gaps.filter((x) => x > 35).length,
                gaps.filter((x) => x > 100).length,
                mean(cpu),
                pct(cpu, 0.95),
                gpu.length,
                ...(gpu.length ? [mean(gpu), pct(gpu, 0.95)] : ["-", "-"]),
                ...["calls", "triangles"].map((k) =>
                    Math.max(...segment.map((r) => r[k])),
                ),
                ...(adaptive ? [...ratios].map(([k, n]) => `${k}:${n}`) : []),
            );
        }
    }
}
