import { context2d } from '../kit/canvas-context.js';

// Performance overlay: frame rate and frame times in the top-left corner,
// like a game's FPS counter. Turned on with ?perf=1, the settings panel or P.
//
// The walk renders on demand, so a still scene draws nothing and has no
// frame rate. The overlay then reads "idle" instead of a falling number.
// The third line shows the adaptive resolution (render-scale.js).
// Only intervals between consecutive drawn frames count; the first frame
// after an idle pause starts a new run and adds no interval.

// Seconds of intervals behind the averages and the graph.
export const STATS_WINDOW = 2;
// With no drawn frame for this long, the walk is idle.
export const IDLE_AFTER = 0.3;
// An interval this long is a visible stall.
export const STALL = 0.1;

// Rolling statistics over the last STATS_WINDOW seconds of intervals.
export function createFrameStats() {
    const samples = [];
    let last = null;
    let stalls = 0;
    return {
        // `time` in seconds; `continuous` when the previous frame also drew.
        frame(time, continuous) {
            if (continuous && last !== null) {
                const interval = time - last;
                samples.push([time, interval]);
                if (interval > STALL) stalls++;
            }
            last = time;
            while (samples.length && samples[0][0] < time - STATS_WINDOW) samples.shift();
        },
        intervals() {
            return samples.map(([, interval]) => interval);
        },
        summary(now) {
            if (last === null || now - last > IDLE_AFTER || !samples.length) {
                return { idle: true, stalls };
            }
            const intervals = this.intervals();
            const sorted = [...intervals].sort((a, b) => a - b);
            const total = intervals.reduce((sum, value) => sum + value, 0);
            return {
                idle: false,
                fps: intervals.length / total,
                mean: total / intervals.length,
                p95: sorted[Math.ceil(sorted.length * 0.95) - 1],
                max: sorted.at(-1),
                stalls,
            };
        },
    };
}

const ms = (seconds) => `${(seconds * 1000).toFixed(1)}`;

export function formatSummary(summary, counts) {
    const lines = summary.idle
        ? ['idle', 'no frames: the scene is still']
        : [
              `${Math.round(summary.fps)} FPS`,
              `${ms(summary.mean)} ms  p95 ${ms(summary.p95)}  max ${ms(summary.max)}`,
          ];
    lines.push(
        `${counts.calls} calls  ${(counts.triangles / 1000).toFixed(1)}k tris  res ${Math.round(counts.scale * 100)}%`,
    );
    lines.push(`stalls >100 ms: ${summary.stalls}${counts.reason ? `  · ${counts.reason}` : ''}`);
    return lines;
}

const GRAPH_WIDTH = 150;
const BAR = 2;
const GRAPH_HEIGHT = 34;
// The graph's top is 50 ms; the lines mark 60 and 30 FPS.
const GRAPH_TOP = 0.05;

export function createPerfOverlay(parent, { now = () => performance.now() / 1000 } = {}) {
    const element = document.createElement('div');
    element.className = 'perf';
    element.setAttribute('aria-hidden', 'true');
    element.hidden = true;
    const head = document.createElement('strong');
    const text = document.createElement('pre');
    const graph = document.createElement('canvas');
    graph.width = GRAPH_WIDTH;
    graph.height = GRAPH_HEIGHT;
    element.append(head, text, graph);
    parent.append(element);
    const pen = context2d(graph);

    let stats = createFrameStats();
    let counts = { calls: 0, triangles: 0, reason: '', scale: 1 };
    /** @type {ReturnType<typeof setInterval> | undefined} */
    let timer;

    function draw() {
        const [first, ...rest] = formatSummary(stats.summary(now()), counts);
        head.textContent = first;
        text.textContent = rest.join('\n');
        pen.clearRect(0, 0, GRAPH_WIDTH, GRAPH_HEIGHT);
        const y = (seconds) => GRAPH_HEIGHT - Math.min(seconds / GRAPH_TOP, 1) * GRAPH_HEIGHT;
        pen.fillStyle = '#ffffff33';
        for (const line of [1 / 60, 1 / 30]) pen.fillRect(0, Math.round(y(line)), GRAPH_WIDTH, 1);
        const intervals = stats.intervals().slice(-GRAPH_WIDTH / BAR);
        intervals.forEach((interval, i) => {
            pen.fillStyle = interval > 1 / 30 ? '#ff5a4a' : '#5cff5c';
            const top = y(interval);
            pen.fillRect(
                GRAPH_WIDTH - (intervals.length - i) * BAR,
                top,
                BAR - 1,
                GRAPH_HEIGHT - top,
            );
        });
    }

    return {
        get enabled() {
            return !element.hidden;
        },
        setEnabled(value) {
            if (value === this.enabled) return;
            element.hidden = !value;
            clearInterval(timer);
            timer = undefined;
            if (value) {
                stats = createFrameStats();
                draw();
                // Four updates a second stay readable and cost nothing per frame.
                timer = setInterval(draw, 250);
            }
        },
        // Called after each drawn frame. `time` in seconds.
        // `frameCounts` holds calls, triangles, reason and the resolution scale.
        frame(time, continuous, frameCounts) {
            if (element.hidden) return;
            stats.frame(time, continuous);
            counts = frameCounts;
        },
    };
}
