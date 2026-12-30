// Collects one sample per drawn frame and sums them up. All times are
// milliseconds. Only an interval between consecutive frames counts: the walk
// draws on demand, so a pause is not a slow frame.

/**
 * @typedef {object} Sample
 * @property {number} time       animation frame timestamp
 * @property {number | null} interval since the previous frame, null after a pause
 * @property {number} wait       from the timestamp to the start of the callback
 * @property {number} cpu        JavaScript time of the callback
 * @property {number | null} gpu
 * @property {string} stage
 * @property {number} x
 * @property {number} z
 * @property {number} yaw
 * @property {number} calls
 * @property {number} triangles
 * @property {number} scale      adaptive resolution, 1 is full
 * @property {number} width      pixels of the drawn scene; the canvas can be larger
 * @property {number} height
 */

// An interval this long is a visible stall, as in the performance overlay.
export const STALL_MS = 100;
// About 15 minutes at 60 Hz, a file of roughly 5 MB.
export const MAX_SAMPLES = 54000;

const round = (value, digits = 1) => (value == null ? null : Number(value.toFixed(digits)));
const mean = (values) =>
    values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;

function percentile(sorted, share) {
    return sorted.length ? sorted[Math.ceil(sorted.length * share) - 1] : null;
}

/**
 * @param {Sample[]} samples
 * @param {number} refresh The display's refresh interval.
 */
export function summarize(samples, refresh) {
    const intervals = samples.flatMap(({ interval }) => (interval === null ? [] : [interval]));
    const sorted = intervals.sort((a, b) => a - b);
    const total = sorted.reduce((sum, value) => sum + value, 0);
    const gpu = samples
        .flatMap((sample) => (sample.gpu === null ? [] : [sample.gpu]))
        .sort((a, b) => a - b);
    const cpu = samples.map((sample) => sample.cpu).sort((a, b) => a - b);
    const late = sorted.filter((value) => value > refresh * 1.5).length;
    return {
        frames: samples.length,
        seconds: round(total / 1000),
        fps: total ? round((sorted.length * 1000) / total) : null,
        p50: round(percentile(sorted, 0.5)),
        p95: round(percentile(sorted, 0.95)),
        p99: round(percentile(sorted, 0.99)),
        max: round(sorted.at(-1)),
        // Share of frames that missed at least one refresh of the display.
        latePercent: sorted.length ? round((late / sorted.length) * 100) : null,
        stalls: sorted.filter((value) => value > STALL_MS).length,
        gpuMean: round(mean(gpu), 2),
        gpuP95: round(percentile(gpu, 0.95), 2),
        cpuMean: round(mean(cpu), 2),
        cpuP95: round(percentile(cpu, 0.95), 2),
        calls: Math.round(mean(samples.map((sample) => sample.calls)) ?? 0),
        megapixels: round(mean(samples.map(({ width, height }) => (width * height) / 1e6)), 2),
    };
}

/** @param {Sample[]} samples @param {number} refresh */
export function summarizeStages(samples, refresh) {
    const stages = new Map();
    for (const sample of samples) {
        const group = stages.get(sample.stage);
        if (group) group.push(sample);
        else stages.set(sample.stage, [sample]);
    }
    return [...stages].map(([stage, group]) => ({ stage, ...summarize(group, refresh) }));
}

// Keeps what explains a long frame: where the time went and which script ran.
export function describeLongFrame(entry, start) {
    return {
        t: round(entry.startTime - start),
        duration: round(entry.duration),
        blocking: round(entry.blockingDuration),
        scripts: entry.scripts.map((script) => ({
            file: script.sourceURL.split(/[?#]/)[0].split('/').pop(),
            name: script.sourceFunctionName,
            invoker: script.invokerType,
            duration: round(script.duration),
        })),
    };
}

export const COLUMNS = [
    't',
    'interval',
    'wait',
    'cpu',
    'gpu',
    'stage',
    'x',
    'z',
    'yaw',
    'calls',
    'triangles',
    'scale',
    'width',
    'height',
];

/**
 * A run as it is saved: the summary first, then one row per frame.
 * @param {Sample[]} samples
 * @param {any[]} longFrames Long Animation Frame entries.
 * @param {number} refresh
 */
export function buildRun(samples, longFrames, refresh) {
    const start = samples[0]?.time ?? 0;
    const end = samples.at(-1)?.time ?? 0;
    const stages = [...new Set(samples.map((sample) => sample.stage))];
    return {
        summary: summarize(samples, refresh),
        stages: summarizeStages(samples, refresh),
        stalls: samples
            .filter(({ interval }) => interval !== null && interval > STALL_MS)
            .map((sample) => ({
                t: round(sample.time - start),
                interval: round(sample.interval),
                stage: sample.stage,
                x: round(sample.x),
                z: round(sample.z),
            })),
        longFrames: longFrames
            .filter((entry) => entry.startTime >= start && entry.startTime <= end)
            .map((entry) => describeLongFrame(entry, start)),
        truncated: samples.length >= MAX_SAMPLES,
        columns: COLUMNS,
        // `stage` is an index into this list.
        stageNames: stages,
        rows: samples.map((sample) => [
            round(sample.time - start),
            round(sample.interval, 2),
            round(sample.wait, 2),
            round(sample.cpu, 2),
            round(sample.gpu, 2),
            stages.indexOf(sample.stage),
            round(sample.x, 2),
            round(sample.z, 2),
            round(sample.yaw, 3),
            sample.calls,
            sample.triangles,
            round(sample.scale, 3),
            sample.width,
            sample.height,
        ]),
    };
}
