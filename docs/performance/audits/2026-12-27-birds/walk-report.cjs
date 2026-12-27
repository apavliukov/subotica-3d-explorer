const assert = require("node:assert/strict");
const adaptive = process.argv.includes("--adaptive");
const prefix = adaptive ? "walk-adaptive" : "walk";
const west = process.argv.includes("--west");
const submission = process.argv.includes("--submission");
if (submission) assert(west);
const population = process.argv.includes("--population");
if (population) assert(west && !submission);
const dir = west ? "../2026-12-27-pedestrians" : ".";
const feature = population ? "crowd" : submission ? "prior" : west ? "people" : "flock";
const folder = population ? dir + "/population" : submission ? dir + "/submission" : dir;
const baseline = population ? "people" : submission ? "cold" : "control";
const control = require(`${folder}/${prefix}-${baseline}.json`);
const candidate = require(`${folder}/${prefix}-${feature}.json`);
for (const key of ["chrome", "gpu"])
    assert.deepEqual(control[key], candidate[key]);
if (submission) {
    if (!adaptive) assert.deepEqual(control.canvas, candidate.canvas);
    console.log(control.chrome, control.gpu, adaptive ? "independent adaptive runs" : "fixed runs");
    console.log("post-hold canvas", baseline, control.canvas, feature, candidate.canvas);
} else {
    assert.deepEqual(control.canvas, candidate.canvas);
    console.log(control.chrome, control.gpu, control.canvas);
}
const round = (x) => Number(x.toFixed(2));
const mean = (a) => round(a.reduce((s, x) => s + x, 0) / a.length);
const pct = (a, p) =>
    round([...a].sort((a, b) => a - b)[Math.ceil(a.length * p) - 1]);
console.log(
    "pass window frames fps floor p95 p99 max >35 >100 cpuMean cpu95 gpuN gpuMean gpu95 calls triangles" +
        (adaptive ? " ratio:frames" : ""),
);
// Archived walks before the opening probe have no phase timings.
const measured = [control, candidate].some((run) =>
    run.passes.some((rows) => rows.some((r) => r.phases)),
);
const detailed = control.passes[0][0].initialRatio !== undefined;
for (const [name, run] of Object.entries({ [baseline]: control, [feature]: candidate })) {
    if (submission) {
        assert.equal(run.schedule, name);
        console.log(name, "east draw cpu", round(run.east.draw), round(run.east.cpu));
    }
    assert.equal(run.passes.length, 2);
    for (const [index, rows] of run.passes.entries()) {
        const id = name + "-" + (index + 1);
        if (population) {
            const count = name === "people" ? 44 : 132;
            for (const r of rows) assert.equal(r.matrix, count * 64);
            const colors = rows.reduce((sum, r) => sum + r.color, 0);
            assert([0, count * 12].includes(colors));
            console.log(id, "matrix/frame", rows[0].matrix, "color/pass", colors,
                "mean animation", mean(rows.map(r => r.phases.animation)));
        }
        const ms = (r) => r.time - rows[0].time;
        assert(ms(rows.at(-1)) >= (west ? 15000 : 10000));
        if (measured) {
            const keys = [
                "setup",
                "visibility",
                "animation",
                "prepare",
                ...(detailed ? ["useRatio"] : []),
                "draw",
                "finish",
            ];
            for (const [i, row] of rows.entries()) {
                if (!detailed && i) {
                    assert(!row.phases);
                    continue;
                }
                if (detailed) {
                    assert(
                        Number.isFinite(row.initialRatio) &&
                            row.initialRatio > 0,
                    );
                    if (i) assert.equal(row.initialRatio, rows[i - 1].ratio);
                }
                const times = keys.map((key) => row.phases[key]);
                assert(times.every((t) => Number.isFinite(t) && t >= 0));
                assert(
                    Math.abs(times.reduce((sum, t) => sum + t, 0) - row.cpu) <
                        1e-6,
                );
                const next = rows[i + 1];
                const gap = next ? next.time - row.time : null;
                const changed = detailed && row.initialRatio !== row.ratio;
                if (i && !changed && row.cpu <= 33.3 && gap <= 100) continue;
                console.log(
                    id,
                    i ? ms(row).toFixed(1) + "ms" : "opening",
                    ...(changed ? [row.initialRatio + "->" + row.ratio] : []),
                    keys.join(" "),
                    "cpu gap gpu",
                    ...times.map(round),
                    round(row.cpu),
                    gap === null ? null : round(gap),
                    row.gpu === null ? null : round(row.gpu),
                );
            }
        }
        for (const r of rows) {
            if (west) assert.equal(r.elapsed, Math.min(15, ms(r) / 1000));
            assert(Number.isFinite(r.ratio) && r.ratio > 0);
            if (!adaptive) assert.equal(r.ratio, 1);
        }
        for (const key of [west ? "people" : "birds", "water"]) {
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
                      : west
                        ? [1]
                        : [0, 1, 0],
            );
        }
        for (const [lo, hi] of [
            [0, Infinity],
            ...(west
                ? [
                      [0, 10000],
                      [11000, 15000],
                  ]
                : [
                      [0, 1800],
                      [2200, 3700],
                      [4000, 8000],
                      [8500, 10000],
                  ]),
        ]) {
            const segment = rows.filter((r) => ms(r) >= lo && ms(r) <= hi);
            if (west && hi !== Infinity)
                assert(segment.every((r) => r.water === (lo === 11000)));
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
