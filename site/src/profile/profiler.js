// Hidden profiler, loaded only with ?profile=1 (docs/PERFORMANCE.md). It
// records every drawn frame during an automatic walk or a walk by hand and
// saves the result as a JSON file. Nothing leaves the browser.
//
// A developer tool: its few words stay in English and out of ui/strings.js.
import { EYE_HEIGHT } from '../world.js';
import { READY_TIMES } from '../ui/presets.js';
import { createGpuTimer } from './gpu-timer.js';
import { buildRun, MAX_SAMPLES } from './recorder.js';
import { createTourPath, DETAIL_TOUR } from './tour.js';
import './profiler.css';

/** @import { PerspectiveCamera, WebGLRenderer } from 'three' */
/** @import { Sample } from './recorder.js' */

/**
 * @typedef {object} Host What the walk gives the profiler.
 * @property {string} bundle URL of the running bundle.
 * @property {HTMLElement} viewport The element that goes full screen.
 * @property {WebGLRenderer} renderer
 * @property {PerspectiveCamera} camera
 * @property {{ add: (feature: { update: (elapsed: number) => void }) => () => void }} clock
 * @property {() => { time: string, gtao: boolean, lens: boolean, maxPixelRatio: number }} settings
 * @property {(time: string) => Promise<void>} prepare Switches the time of day.
 * @property {() => boolean} busy A walk or a flight is running.
 * @property {(tour: { skip: () => void } | null) => void} setTour Takes over the camera.
 */

// Drawn before each recorded walk: shaders compile, the browser's full-screen
// notice leaves and the GPU reaches its working clock.
const SETTLE_SECONDS = 4;
const LONG_FRAMES = 'long-animation-frame';

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

// The median gap between animation frames while the page is otherwise idle.
function measureRefresh() {
    return new Promise((done) => {
        const times = [];
        const tick = (time) => {
            times.push(time);
            if (times.length < 41) {
                requestAnimationFrame(tick);
                return;
            }
            const gaps = times.slice(1).map((value, i) => value - times[i]);
            done(gaps.sort((a, b) => a - b)[20]);
        };
        requestAnimationFrame(tick);
    });
}

/** @param {Host} host */
export function createProfiler(host) {
    const { renderer, camera, viewport } = host;
    const gl = /** @type {WebGL2RenderingContext} */ (renderer.getContext());
    const timer = createGpuTimer(gl);
    const options = new URLSearchParams(location.search);
    const detail = options.get('route') === 'detail';
    const path = createTourPath(detail ? DETAIL_TOUR : undefined);
    const adaptive = options.get('scale') === 'adaptive';
    const repeat = options.get('repeat') === '1';
    const traceNoon = options.get('trace') === 'noon' && repeat && !adaptive && !detail;
    const thermal = options.get('thermal') === '1' && !traceNoon && !adaptive && !detail;
    const lights = traceNoon || thermal ? ['noon'] : READY_TIMES;
    const passes = thermal ? Math.ceil(600 / path.duration) : repeat ? 2 : 1;
    const runs = [];
    /** @type {Sample[] | null} */
    let samples = null;
    let longFrames = [];
    // Stays on after the last frame: entries arrive late.
    let collecting = false;
    let refresh = 1000 / 60;
    let began = 0;
    let frameTime = 0;
    let touring = false;
    let tourStage = '';
    // A walk by hand is being recorded.
    let manual = false;
    let working = false;

    const observer = PerformanceObserver.supportedEntryTypes?.includes(LONG_FRAMES)
        ? new PerformanceObserver((list) => {
              if (collecting) longFrames.push(...list.getEntries());
          })
        : null;
    observer?.observe({ type: LONG_FRAMES });

    const element = document.createElement('section');
    element.className = 'profiler';
    element.setAttribute('aria-label', 'Profiler');
    const message = document.createElement('p');
    const buttons = document.createElement('div');
    const results = document.createElement('div');
    results.className = 'profiler-results';
    const button = (text, action) => {
        const control = document.createElement('button');
        control.type = 'button';
        control.textContent = text;
        control.addEventListener('click', action);
        buttons.append(control);
        return control;
    };
    button('Auto walk', () => runTour(false));
    button('Auto walk, full screen', () => runTour(true)).hidden = !document.fullscreenEnabled;
    button('Record my walk (L)', () => toggleManual());
    const save = button('Save JSON', download);
    save.disabled = true;
    element.append(message, buttons, results);
    viewport.append(element);

    function say(text) {
        message.textContent = text;
    }

    say(`Auto walk: about ${Math.ceil((lights.length * (passes * path.duration + 5)) / 60)} min.`);

    function start() {
        longFrames = [];
        collecting = true;
        samples = [];
    }

    // Late GPU results and long-frame entries still belong to the run.
    async function finish(kind) {
        const recorded = samples ?? [];
        samples = null;
        for (let i = 0; i < 10 && (i < 3 || timer.pending); i++) {
            await wait(50);
            timer.poll();
        }
        collecting = false;
        if (!recorded.length) return false;
        runs.push({
            kind,
            route: kind === 'auto' ? (detail ? 'detail-v1' : 'classic-v1') : null,
            mode: kind === 'auto' && !adaptive ? 'fixed' : 'adaptive',
            ...host.settings(),
            fullscreen: Boolean(document.fullscreenElement),
            viewport: [viewport.clientWidth, viewport.clientHeight],
            refresh: Number(refresh.toFixed(2)),
            ...buildRun(recorded, longFrames, refresh),
        });
        showResults();
        return true;
    }

    async function runTour(fullscreen) {
        if (working || manual || host.busy()) return;
        working = true;
        const openedFullscreen = fullscreen && !document.fullscreenElement;
        if (openedFullscreen) {
            try {
                await viewport.requestFullscreen();
            } catch {
                say('The browser refused full screen.');
                working = false;
                return;
            }
        }
        element.hidden = true;
        refresh = await measureRefresh();

        const time = host.settings().time;
        const position = camera.position.clone();
        const quaternion = camera.quaternion.clone();
        let stopped = '';
        /** @type {{ from: number | null, seconds: number, moves: boolean, done: () => void } | null} */
        let part = null;

        function place(seconds) {
            const pose = path.at(seconds);
            const { x, z, yaw, stage } = pose;
            const pitch = 'pitch' in pose && typeof pose.pitch === 'number' ? pose.pitch : 0;
            camera.position.set(x, EYE_HEIGHT, z);
            camera.rotation.set(pitch, yaw, 0, 'YXZ');
            tourStage = stage;
        }
        function stop(reason) {
            stopped ||= reason;
            part?.done();
            part = null;
        }
        const tour = {
            skip: () => stop('Stopped by a key or a click.'),
            update(elapsed) {
                if (!part) return;
                const from = (part.from ??= elapsed);
                const seconds = elapsed - from;
                if (part.moves) place(seconds);
                if (seconds < part.seconds) return;
                part.done();
                part = null;
            },
        };
        const play = (seconds, moves) =>
            stopped
                ? Promise.resolve()
                : new Promise((resolve) => {
                      part = { from: null, seconds, moves, done: () => resolve(undefined) };
                  });
        const onHidden = () => document.hidden && stop('The tab was hidden.');
        const onFullscreen = () => stop('Full screen changed.');
        document.addEventListener('visibilitychange', onHidden);
        document.addEventListener('fullscreenchange', onFullscreen);

        touring = true;
        const remove = host.clock.add(tour);
        host.setTour(tour);
        try {
            for (const next of lights) {
                place(0);
                await host.prepare(next);
                await play(SETTLE_SECONDS, false);
                if (stopped) break;
                for (let pass = 0; pass < passes; pass++) {
                    start();
                    await play(path.duration, true);
                    // Half a walk does not compare with a whole one.
                    if (stopped) samples = null;
                    else await finish('auto');
                    if (stopped) break;
                }
                if (stopped) break;
            }
        } finally {
            document.removeEventListener('visibilitychange', onHidden);
            document.removeEventListener('fullscreenchange', onFullscreen);
            samples = null;
            collecting = false;
            remove();
            touring = false;
            camera.position.copy(position);
            camera.quaternion.copy(quaternion);
            await host.prepare(time);
            host.setTour(null);
            if (openedFullscreen && document.fullscreenElement) await document.exitFullscreen();
            element.hidden = false;
            working = false;
            say(stopped || 'Done. Save the file to keep the result.');
        }
    }

    async function toggleManual() {
        if (working) return;
        manual = !manual;
        element.classList.toggle('recording', manual);
        if (manual) {
            start();
            say('● Recording. L stops.');
            return;
        }
        working = true;
        const recorded = await finish('manual');
        working = false;
        say(
            recorded
                ? 'Recorded. Save the file to keep the result.'
                : 'Nothing was drawn. Start walking while it records.',
        );
    }

    window.addEventListener('keydown', (event) => {
        if (event.code !== 'KeyL' || event.repeat) return;
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        toggleManual();
    });

    function showResults() {
        save.disabled = false;
        const table = document.createElement('table');
        const addRow = (cells, tag = 'td') => {
            const row = table.insertRow();
            for (const cell of cells) {
                const item = document.createElement(tag);
                item.textContent = cell ?? '–';
                row.append(item);
            }
            return row;
        };
        addRow(['ms per frame', 'FPS', 'p95', 'max', 'GPU', 'CPU', 'late', 'stalls'], 'th');
        const numbers = (s) => [
            s.fps,
            s.p95,
            s.max,
            s.gpuMean,
            s.cpuMean,
            s.latePercent === null ? null : `${s.latePercent}%`,
            s.stalls,
        ];
        for (const run of runs) {
            const size = `${run.summary.megapixels} MP${run.fullscreen ? ', full screen' : ''}`;
            const name = run.kind === 'auto' ? run.time : 'my walk';
            addRow([`${name}, ${size}`, ...numbers(run.summary)]).className = 'run';
            for (const stage of run.stages) addRow([stage.stage, ...numbers(stage)]);
        }
        results.replaceChildren(table);
    }

    function environment() {
        const info = gl.getExtension('WEBGL_debug_renderer_info');
        return {
            userAgent: navigator.userAgent,
            gpu: gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
            gpuTimer: timer.available,
            longFrames: Boolean(observer),
            cores: navigator.hardwareConcurrency,
            devicePixelRatio: window.devicePixelRatio,
            screen: [window.screen.width, window.screen.height],
        };
    }

    function download() {
        const created = new Date().toISOString();
        const report = {
            schema: 1,
            created,
            build: new URL(host.bundle).pathname.split('/').pop(),
            environment: environment(),
            runs,
        };
        const url = URL.createObjectURL(
            new Blob([JSON.stringify(report)], { type: 'application/json' }),
        );
        const link = document.createElement('a');
        link.href = url;
        link.download = `subotica-profile-${created.slice(0, 19).replaceAll(':', '-')}.json`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
    }

    return {
        /** Whether the tour should bypass adaptive resolution. */
        get touring() {
            return touring && !adaptive;
        },
        /** First thing in a frame. `time` is the animation frame timestamp. */
        begin(time) {
            if (!samples) return;
            began = performance.now();
            if (traceNoon && touring) performance.mark(`walk:${runs.length}:${samples.length}`);
            frameTime = time;
            timer.begin();
        },
        /**
         * Last thing in the same frame.
         * @param {{ interval: number | null, stage: string, scale: number }} frame
         */
        end({ interval, stage, scale }) {
            if (!samples || !began) return;
            const { calls, triangles } = renderer.info.render;
            const { x, y, z, w } = camera.quaternion;
            /** @type {Sample} */
            const sample = {
                time: frameTime,
                // The first frame of a run has no recorded frame before it.
                interval: samples.length ? interval : null,
                wait: began - frameTime,
                cpu: 0,
                gpu: null,
                stage: touring ? tourStage : `${host.settings().time}, ${stage}`,
                x: camera.position.x,
                z: camera.position.z,
                yaw: Math.atan2(2 * (w * y + x * z), 1 - 2 * (x * x + y * y)),
                calls,
                triangles,
                scale,
                width: gl.drawingBufferWidth,
                height: gl.drawingBufferHeight,
            };
            timer.end(sample);
            sample.cpu = performance.now() - began;
            began = 0;
            if (samples.length < MAX_SAMPLES) samples.push(sample);
        },
    };
}
