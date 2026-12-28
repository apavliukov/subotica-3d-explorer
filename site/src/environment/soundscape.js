import { suboticaTime } from './subotica-time.js';

// Procedural sound for the walk (P6.3). Every source is synthesized with the
// Web Audio API: no audio files, licences or downloads.
//
// - Wedding: a brass duet and two drums near the City Hall entrance.
// - Fountains: filtered noise placed at each basin, fading with distance.
// - City Hall clock: bell strikes on the hour and a short chime as the
//   opening flight lands.
// - Ambience: a low city bed and occasional birds.
// - Footsteps while walking, faster when walking fast.
//
// No AudioContext exists until `resume()` runs inside a user gesture, and
// none is made while muted. The scene is heard only while it is active (the
// walk or the opening flight): the welcome card, a pause, hidden tabs and
// mute suspend the context. Only the landing chime rings out over the welcome
// card, while everything else fades.

// Coordinates are scene metres: x east, z south, y up.
// Each source plays at `level` within `refDistance` and fades linearly to
// silence at `maxDistance`: water is heard close by, not across a square.
export const FOUNTAIN_SOURCES = [
    // Blue Fountain: its 29 m basin sounds from the two raised end bowls,
    // 11 m either side of the centre along the 55° axis.
    {
        name: 'Blue Fountain, north bowl',
        position: [-47.13, 0.8, -67.81],
        level: 0.18,
        tone: 1400,
        refDistance: 4.5,
        maxDistance: 22.5,
    },
    {
        name: 'Blue Fountain, south bowl',
        position: [-34.51, 0.8, -49.79],
        level: 0.18,
        tone: 1400,
        refDistance: 4.5,
        maxDistance: 22.5,
    },
    // New Fountain on Republic Square: a smaller, brighter splash.
    {
        name: 'New Fountain',
        position: [96.16, 0.6, -9.37],
        level: 0.29,
        tone: 2200,
        refDistance: 4.5,
        maxDistance: 22.5,
    },
    // The small basin (Ћупови) in the northwest garden: still water, a faint trickle.
    {
        name: 'Small basin',
        position: [-99.06, 0.4, -33.94],
        level: 0.14,
        tone: 3200,
        refDistance: 1.5,
        maxDistance: 8,
    },
];

// Centre of the musicians beside the couple, in scene metres.
const bandPosition = [-22.63, 1.3, -25.21];
const bandRange = 15;

// Synthesis takes longer than a frame. Prepare the loop off the render
// thread on the first approach and reuse its buffer on return visits.
function prepareBand(context) {
    return new Promise((resolve, reject) => {
        const worker = new Worker(new URL('./wedding-worker.js', import.meta.url), {
            type: 'module',
        });
        worker.onmessage = ({ data: { samples, rate } }) => {
            worker.terminate();
            const buffer = context.createBuffer(1, samples.length, rate);
            buffer.getChannelData(0).set(samples);
            resolve(buffer);
        };
        worker.onerror = (event) => {
            worker.terminate();
            reject(event);
        };
    });
}

// The clock stage of the City Hall tower, above the tower footprint centroid.
export const CLOCK_POSITION = [1.3, 48, -24.2];

// Strike note and partials of a tuned bell (hum, prime, tierce, quint,
// nominal and two upper partials) as frequency ratio, level and decay time.
export const BELL_NOTE = 196;
export const BELL_PARTIALS = [
    [0.5, 0.55, 9],
    [1, 0.8, 6],
    [1.2, 0.45, 4.5],
    [1.5, 0.3, 3.5],
    [2, 0.6, 3],
    [2.5, 0.22, 2],
    [3, 0.16, 1.4],
];
export const STRIKE_SPACING = 2.4;
// A short rising phrase on a smaller bell as the flight lands.
export const LANDING_CHIME = [1, 1.25, 1.5, 2];
export const CHIME_NOTE = 392;
export const CHIME_SPACING = 0.42;
// Time constant of the fade between the scene and the chime alone.
const FADE = 0.15;

export const WALK_CADENCE = 2.4;
export const FAST_CADENCE = 3.2;

// Strikes on the hour: 1 to 12, as a twelve-hour clock tower counts.
export function strikesForHour(hour) {
    return hour % 12 || 12;
}

/** @param {Date} date */
export function msUntilNextHour(date) {
    const next = new Date(date);
    next.setUTCMinutes(60, 0, 0);
    return next.getTime() - date.getTime();
}

// Steps per second for the walking speed factor (1 or the fast multiplier).
export function footstepCadence(speedFactor) {
    return speedFactor > 1 ? FAST_CADENCE : WALK_CADENCE;
}

// Gain of a fountain at `distance`, matching the panner's linear model,
// so tests and the mix notes can reason about balance without a context.
export function fountainGain(source, distance) {
    const { refDistance: near, maxDistance: far } = source;
    const d = Math.min(Math.max(distance, near), far);
    return source.level * (1 - (d - near) / (far - near));
}

function noiseBuffer(context, seconds, brown = false) {
    const length = Math.floor(context.sampleRate * seconds);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        if (brown) {
            last = (last + 0.02 * white) / 1.02;
            data[i] = last * 3.5;
        } else {
            data[i] = white;
        }
    }
    return buffer;
}

function setPosition(node, prefix, [x, y, z], time) {
    if (node[`${prefix}X`]) {
        node[`${prefix}X`].setTargetAtTime(x, time, 0.05);
        node[`${prefix}Y`].setTargetAtTime(y, time, 0.05);
        node[`${prefix}Z`].setTargetAtTime(z, time, 0.05);
    } else if (prefix === 'position') {
        node.setPosition(x, y, z);
    }
}

// `createContext` is injectable for tests. `random` too, for repeatable birds.
/**
 * @typedef {object} SoundscapeOptions Defaults use the browser; tests replace them.
 * @property {() => AudioContext} [createContext]
 * @property {() => number} [random]
 * @property {() => Date} [now]
 * @property {(callback: () => void, ms: number) => unknown} [setTimer]
 * @property {(id: any) => void} [clearTimer]
 * @property {(context: AudioContext) => Promise<AudioBuffer>} [renderBand]
 * @property {boolean} [muted]
 * @property {boolean} [active]
 */

/** @typedef {{ x: number, y: number, z: number }} Triple */

/**
 * What every sound source needs once the audio context exists.
 * @typedef {object} AudioGraph
 * @property {AudioContext} context
 * @property {GainNode} master
 * @property {GainNode} scene Everything except the landing chime.
 * @property {AudioBuffer} noise
 */

/** @param {SoundscapeOptions} [options] */
export function createSoundscape({
    createContext = () =>
        new (
            window.AudioContext ||
            /** @type {typeof AudioContext} */ (/** @type {any} */ (window).webkitAudioContext)
        )(),
    random = Math.random,
    now = () => new Date(),
    setTimer = (callback, ms) => setTimeout(callback, ms),
    clearTimer = (id) => clearTimeout(id),
    renderBand = prepareBand,
    muted: initiallyMuted = false,
    active: initiallyActive = true,
} = {}) {
    /** @type {AudioGraph | null} Null until the first gesture with sound on. */
    let graph = null;
    let muted = initiallyMuted;
    let hidden = false;
    let active = initiallyActive;
    /** @type {unknown} */
    let hourTimer = null;
    /** @type {unknown} */
    let birdTimer = null;
    /** @type {unknown} */
    let chimeTimer = null;
    // The landing chime while it sounds; `until` is in context time.
    /** @type {{ out: GainNode, until: number } | null} */
    let ringing = null;
    let stepClock = 0;
    // The last camera pose, so a context built while standing still hears
    // the scene from the camera rather than from the origin.
    /** @type {[position: Triple, heading: Triple] | null} */
    let pose = null;

    /** @type {AudioBuffer | undefined} */
    let music;
    let preparing = false;
    let nearBand = false;
    /** @type {AudioBufferSourceNode | undefined} */
    let band;

    function updateBand() {
        const playing = audible();
        if (!nearBand) {
            band?.stop();
            band = undefined;
            return;
        }
        if (!playing || band || preparing) return;
        const { context, scene } = playing;
        if (!music) {
            preparing = true;
            renderBand(context)
                .then((buffer) => {
                    if (graph !== playing) return;
                    music = buffer;
                    preparing = false;
                    updateBand();
                })
                .catch((error) => console.warn('Wedding music unavailable.', error));
            return;
        }
        const gain = context.createGain();
        gain.gain.setValueAtTime(0, context.currentTime);
        gain.gain.linearRampToValueAtTime(0.72, context.currentTime + 0.18);
        const out = panner(context, bandPosition, 3.5, 1, bandRange);
        band = context.createBufferSource();
        band.buffer = music;
        band.loop = true;
        band.connect(gain).connect(out).connect(scene);
        band.start();
    }

    function build() {
        const context = createContext();
        const master = context.createGain();
        master.gain.value = 0.8;
        // A gentle limiter keeps a bell strike beside a fountain from clipping.
        const limiter = context.createDynamicsCompressor();
        limiter.threshold.value = -10;
        limiter.ratio.value = 6;
        master.connect(limiter).connect(context.destination);
        const scene = context.createGain();
        scene.connect(master);
        graph = { context, master, scene, noise: noiseBuffer(context, 2) };

        for (const source of FOUNTAIN_SOURCES) addFountain(graph, source);
        addCityBed(graph);
        scheduleHour();
        scheduleBird();
        if (pose) listen(context, ...pose);
    }

    function listen(context, position, heading) {
        const listener = context.listener;
        const time = context.currentTime;
        if (listener.positionX) {
            setPosition(listener, 'position', [position.x, position.y, position.z], time);
            listener.forwardX.setTargetAtTime(heading.x, time, 0.05);
            listener.forwardY.setTargetAtTime(heading.y, time, 0.05);
            listener.forwardZ.setTargetAtTime(heading.z, time, 0.05);
        } else {
            listener.setPosition(position.x, position.y, position.z);
            listener.setOrientation(heading.x, heading.y, heading.z, 0, 1, 0);
        }
    }

    function loop(context, buffer) {
        const node = context.createBufferSource();
        node.buffer = buffer;
        node.loop = true;
        // Start each loop at a different offset so sources do not phase.
        node.start(0, random() * buffer.duration);
        return node;
    }

    // The bell carries across the whole walk on an inverse curve; fountains
    // pass a `maxDistance` and fall silent there on a linear one.
    function panner(
        context,
        position,
        refDistance,
        rolloff = 1.4,
        maxDistance = /** @type {number | null} */ (null),
    ) {
        const node = context.createPanner();
        node.panningModel = 'equalpower';
        node.distanceModel = maxDistance ? 'linear' : 'inverse';
        node.refDistance = refDistance;
        node.rolloffFactor = maxDistance ? 1 : rolloff;
        node.maxDistance = maxDistance ?? 400;
        setPosition(node, 'position', position, context.currentTime);
        return node;
    }

    function addFountain({ context, scene, noise }, source) {
        const band = context.createBiquadFilter();
        band.type = 'bandpass';
        band.frequency.value = source.tone;
        band.Q.value = 0.45;
        const air = context.createBiquadFilter();
        air.type = 'highpass';
        air.frequency.value = 250;
        const gain = context.createGain();
        gain.gain.value = source.level;
        // A slow wobble in level reads as falling water rather than hiss.
        const wobble = context.createOscillator();
        wobble.frequency.value = 0.3 + random() * 0.4;
        const depth = context.createGain();
        depth.gain.value = source.level * 0.15;
        wobble.connect(depth).connect(gain.gain);
        wobble.start();
        loop(context, noise)
            .connect(band)
            .connect(air)
            .connect(gain)
            .connect(panner(context, source.position, source.refDistance, 1, source.maxDistance))
            .connect(scene);
    }

    function addCityBed({ context, scene }) {
        const low = context.createBiquadFilter();
        low.type = 'lowpass';
        low.frequency.value = 320;
        const gain = context.createGain();
        gain.gain.value = 0.12;
        loop(context, noiseBuffer(context, 4, true))
            .connect(low)
            .connect(gain)
            .connect(scene);
    }

    // One bell stroke at `time` into `output`, from the tower or (for the chime)
    // a smaller bell.
    function bell(context, output, time, note = BELL_NOTE, level = 1) {
        const out = panner(context, CLOCK_POSITION, 40, 0.6);
        out.connect(output);
        return BELL_PARTIALS.map(([ratio, partial, decay]) => {
            const tone = context.createOscillator();
            tone.frequency.value = note * ratio;
            const envelope = context.createGain();
            envelope.gain.setValueAtTime(0, time);
            envelope.gain.linearRampToValueAtTime(partial * level * 0.35, time + 0.004);
            envelope.gain.exponentialRampToValueAtTime(0.0001, time + decay);
            tone.connect(envelope).connect(out);
            tone.start(time);
            tone.stop(time + decay + 0.05);
            return tone;
        });
    }

    // A sequence includes every partial, even those scheduled for later strikes.
    /** @param {OscillatorNode[]} tones */
    function sequence(tones, onEnd) {
        if (onEnd) {
            let remaining = tones.length;
            for (const tone of tones) {
                tone.onended = () => {
                    if (--remaining === 0) onEnd();
                };
            }
        }
        return () => {
            for (const tone of tones) {
                tone.onended = null;
                tone.stop();
            }
        };
    }

    /** @param {number} count @param {() => void} [onEnd] */
    function strike(count, onEnd) {
        const playing = audible();
        if (!playing) return;
        const start = playing.context.currentTime + 0.1;
        const tones = [];
        for (let i = 0; i < count; i++) {
            tones.push(...bell(playing.context, playing.scene, start + i * STRIKE_SPACING));
        }
        return sequence(tones, onEnd);
    }

    function scheduleHour() {
        clearTimer(hourTimer);
        hourTimer = setTimer(
            () => {
                strike(strikesForHour(suboticaTime(now()).hour));
                scheduleHour();
            },
            msUntilNextHour(now()) + 50,
        );
    }

    function chirp({ context, scene }, time, pan) {
        const stereo = context.createStereoPanner();
        stereo.pan.value = pan;
        stereo.connect(scene);
        const notes = 2 + Math.floor(random() * 4);
        const base = 2600 + random() * 1800;
        for (let i = 0; i < notes; i++) {
            const at = time + i * (0.09 + random() * 0.08);
            const tone = context.createOscillator();
            tone.frequency.setValueAtTime(base * (1 + random() * 0.3), at);
            tone.frequency.exponentialRampToValueAtTime(base * (0.7 + random() * 0.6), at + 0.07);
            const envelope = context.createGain();
            envelope.gain.setValueAtTime(0, at);
            envelope.gain.linearRampToValueAtTime(0.035, at + 0.01);
            envelope.gain.exponentialRampToValueAtTime(0.0001, at + 0.08);
            tone.connect(envelope).connect(stereo);
            tone.start(at);
            tone.stop(at + 0.1);
        }
    }

    function scheduleBird() {
        clearTimer(birdTimer);
        birdTimer = setTimer(
            () => {
                const playing = audible();
                if (playing) {
                    const time = playing.context.currentTime + 0.05;
                    chirp(playing, time, random() * 1.6 - 0.8);
                }
                scheduleBird();
            },
            4000 + random() * 9000,
        );
    }

    function footstep({ context, scene, noise }, time, fast) {
        const source = context.createBufferSource();
        source.buffer = noise;
        source.playbackRate.value = 0.8 + random() * 0.3;
        const band = context.createBiquadFilter();
        band.type = 'bandpass';
        band.frequency.value = (fast ? 900 : 700) + random() * 200;
        band.Q.value = 1.2;
        const envelope = context.createGain();
        envelope.gain.setValueAtTime(0, time);
        envelope.gain.linearRampToValueAtTime(fast ? 0.32 : 0.26, time + 0.006);
        envelope.gain.exponentialRampToValueAtTime(0.0001, time + 0.09);
        source.connect(band).connect(envelope).connect(scene);
        source.start(time, random() * 1.5);
        source.stop(time + 0.12);
    }

    // The graph while it should be heard, otherwise null.
    function audible() {
        return !muted && !hidden && active ? graph : null;
    }

    function endChime() {
        ringing?.out.disconnect();
        ringing = null;
    }

    function applyState() {
        if (!graph) return;
        const { context, scene } = graph;
        const time = context.currentTime;
        clearTimer(chimeTimer);
        if (ringing && time >= ringing.until) endChime();
        if (audible()) {
            scene.gain.setTargetAtTime(1, time, FADE);
            context.resume();
            updateBand();
        } else if (ringing && !muted && !hidden) {
            scene.gain.setTargetAtTime(0, time, FADE);
            context.resume();
            chimeTimer = setTimer(applyState, (ringing.until - time) * 1000 + 50);
        } else {
            // A suspended chime would go on at the next start of the walk.
            if (!active) endChime();
            context.suspend();
        }
    }

    return {
        get started() {
            return graph !== null;
        },
        // Call from a user gesture. Builds the graph the first time sound is on.
        resume() {
            if (muted) return;
            if (!graph) build();
            applyState();
        },
        setMuted(value) {
            muted = value;
            applyState();
        },
        setHidden(value) {
            hidden = value;
            applyState();
        },
        // Whether the player is in the scene: walking or watching the flight.
        setActive(value) {
            active = value;
            applyState();
        },
        // Called every rendered frame with the camera, its heading and whether
        // the player is walking. Idle frames do not render, which is fine: the
        // listener does not move then and the sources play on by themselves.
        update(position, heading, delta, walking = 0, wedding = false) {
            // Start preparing before the audible boundary. A two-metre margin
            // on exit avoids restarting when walking along the edge.
            const distance = wedding
                ? Math.hypot(position.x - bandPosition[0], position.z - bandPosition[2])
                : Infinity;
            nearBand = distance < bandRange + 2;
            updateBand();
            pose = [
                { x: position.x, y: position.y, z: position.z },
                { x: heading.x, y: heading.y, z: heading.z },
            ];
            const playing = audible();
            if (!playing) return;
            listen(playing.context, position, heading);
            const time = playing.context.currentTime;
            if (!walking) {
                stepClock = 0;
                return;
            }
            // The first step lands at once, then one per cadence period.
            stepClock -= delta;
            if (stepClock <= 0) {
                footstep(playing, time + 0.01, walking > 1);
                stepClock += 1 / footstepCadence(walking);
                if (stepClock <= 0) stepClock = 1 / footstepCadence(walking);
            }
        },
        // The landing chime of the opening flight.
        /** @param {() => void} [onEnd] */
        chime(onEnd) {
            const playing = audible();
            if (!playing) return;
            const { context, master } = playing;
            endChime();
            const out = context.createGain();
            out.connect(master);
            const start = context.currentTime + 0.05;
            const tones = LANDING_CHIME.flatMap((ratio, i) =>
                bell(context, out, start + i * CHIME_SPACING, CHIME_NOTE * ratio, 0.45),
            );
            const longest = Math.max(...BELL_PARTIALS.map(([, , decay]) => decay));
            ringing = {
                out,
                until: start + (LANDING_CHIME.length - 1) * CHIME_SPACING + longest,
            };
            return sequence(tones, onEnd);
        },
        strike,
        dispose() {
            clearTimer(hourTimer);
            clearTimer(birdTimer);
            clearTimer(chimeTimer);
            ringing = null;
            nearBand = false;
            updateBand();
            music = undefined;
            preparing = false;
            graph?.context.close();
            graph = null;
        },
    };
}
