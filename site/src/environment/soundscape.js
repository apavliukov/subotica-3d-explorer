import { suboticaTime } from './subotica-time.js';

/** @import { StringKey } from '../ui/strings.js' */

// Sound for the walk (P6.3). Water, steps and bells play short samples that
// download once sound is on. Until they arrive, or if they fail to, the Web
// Audio API synthesizes the same sources.
//
// - Fountains: running water placed at each basin, fading with distance. They
//   rest in winter, and the water downloads when it first runs.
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

/**
 * A sound with a place on the square. The map page lists every one of
 * SOUND_SOURCES. `find` is the id of the find it belongs to, if any: the two
 * then share one point on the map. `url` is a recording that can play alone.
 * `label` names it on the map, above its circle or `below`; null leaves it out.
 * @typedef {{
 *     name: StringKey,
 *     position: number[],
 *     level: number,
 *     refDistance: number,
 *     maxDistance: number,
 *     find?: string,
 *     url?: string,
 *     label?: { name?: StringKey, below?: boolean } | null,
 * }} Source
 */

// Coordinates are scene metres: x east, z south, y up.
// Each source plays at `level` within `refDistance` and fades linearly to
// silence at `maxDistance`: water is heard close by, not across a square.
// `tone` colours the synthesized water; `rate` speeds up the sample, so that
// smaller basins sound brighter.
/** @type {(Source & { tone: number, rate: number })[]} */
export const FOUNTAIN_SOURCES = [
    // Blue Fountain: its 29 m basin sounds from the two raised end bowls,
    // 11 m either side of the centre along the 55° axis.
    {
        name: 'blueNorthBowl',
        // One name on the map for both bowls.
        label: { name: 'blueFountain' },
        position: [-47.13, 0.8, -67.81],
        level: 0.18,
        tone: 1400,
        rate: 1,
        refDistance: 4.5,
        maxDistance: 22.5,
    },
    {
        name: 'blueSouthBowl',
        label: null,
        position: [-34.51, 0.8, -49.79],
        level: 0.18,
        tone: 1400,
        rate: 1,
        refDistance: 4.5,
        maxDistance: 22.5,
    },
    // New Fountain on Republic Square: a smaller, brighter splash.
    {
        name: 'newFountain',
        position: [96.16, 0.6, -9.37],
        level: 0.29,
        tone: 2200,
        rate: 1.12,
        refDistance: 4.5,
        maxDistance: 22.5,
    },
];

// Samples and their gains, matched by loudness to the synthesized versions.
// MP3 encoders add silence at both ends, so the water loops inside its file.
export const SAMPLES = {
    // `gain` multiplies the level of each basin.
    water: {
        url: new URL('../assets/sound/fountain.mp3', import.meta.url).href,
        gain: 2.12,
        loopStart: 0.5,
        loopEnd: 9.7,
    },
    // Six steps on stone, one every `spacing` seconds.
    steps: {
        url: new URL('../assets/sound/footsteps.mp3', import.meta.url).href,
        gain: 0.153,
        fastGain: 0.221,
        count: 6,
        spacing: 0.4,
        length: 0.33,
    },
    // One stroke each, tuned to BELL_NOTE and CHIME_NOTE.
    clock: { url: new URL('../assets/sound/clock-bell.mp3', import.meta.url).href, gain: 1 },
    chime: { url: new URL('../assets/sound/chime-bell.mp3', import.meta.url).href, gain: 1.27 },
};

// The brass and drums that greet newlyweds at the City Hall entrance.
export const WEDDING_BAND = {
    name: /** @type {const} */ ('weddingBand'),
    find: 'wedding',
    label: { below: true },
    position: [-22.6, 1.3, -25.2],
    level: 1.4,
    refDistance: 4,
    maxDistance: 35,
    url: new URL('../assets/sound/wedding-band.mp3', import.meta.url).href,
    // The file runs a second past one 8.77 s phrase, so the loop stays clear
    // of the silence that MP3 encoders add at both ends.
    loopStart: 0.5,
    loopEnd: 9.27,
    // Seconds into the phrase of its drum strokes, measured from the file. An
    // even number, so that the two sticks take turns across the loop too.
    strokes: [
        0.08, 0.32, 0.66, 0.97, 1.52, 1.85, 2.07, 2.37, 2.72, 3.27, 3.58, 3.91, 4.15, 4.44, 4.67,
        5.0, 5.29, 5.53, 5.85, 6.17, 6.42, 6.73, 7.03, 7.24, 7.58, 7.89, 8.09, 8.21, 8.42, 8.64,
    ],
    // One turn of the band: the phrase twice, up to the stroke that would open
    // a third.
    turn: 18.07,
};

/** @type {Source[]} */
export const SOUND_SOURCES = [...FOUNTAIN_SOURCES, WEDDING_BAND];

/**
 * Drum strokes since the music began, with the fraction towards the next one,
 * so that the players can follow the uneven time of a live band.
 * @param {number} seconds Playing time counted from the start of a phrase.
 */
export function bandBeat(seconds) {
    const { strokes, loopStart, loopEnd } = WEDDING_BAND;
    const phrase = loopEnd - loopStart;
    const elapsed = seconds - strokes[0];
    const turn = Math.floor(elapsed / phrase);
    const at = elapsed - turn * phrase + strokes[0];
    const last = strokes.findLastIndex((time) => time <= at);
    const next = strokes[last + 1] ?? strokes[0] + phrase;
    return turn * strokes.length + last + (at - strokes[last]) / (next - strokes[last]);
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

// Gain of a fountain or the band at `distance`, matching the panner's linear model,
// so tests and the mix notes can reason about balance without a context.
/** @param {Source} source @param {number} distance */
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
 * @property {boolean} [muted]
 * @property {boolean} [active]
 * @property {boolean} [water] Whether the fountains run.
 * @property {typeof WEDDING_BAND | null} [band] Leave out where no band is seen.
 * @property {(url: string) => Promise<ArrayBuffer>} [load]
 */

/** @typedef {{ x: number, y: number, z: number }} Triple */

/**
 * What every sound source needs once the audio context exists.
 * @typedef {object} AudioGraph
 * @property {AudioContext} context
 * @property {GainNode} master
 * @property {GainNode} scene Everything except the landing chime.
 * @property {AudioBuffer} noise
 * @property {Partial<Record<keyof typeof SAMPLES, AudioBuffer>>} samples Those that have arrived.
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
    muted: initiallyMuted = false,
    active: initiallyActive = true,
    water: initialWater = true,
    band = null,
    load = async (url) => {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
        return response.arrayBuffer();
    },
} = {}) {
    /** @type {AudioGraph | null} Null until the first gesture with sound on. */
    let graph = null;
    let muted = initiallyMuted;
    let hidden = false;
    let active = initiallyActive;
    let flowing = initialWater;
    /** @type {(() => void)[]} Silence each fountain that runs now. */
    let taps = [];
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
    let lastStep = -1;
    // Seconds into the present turn of the band, or null while it rests. It
    // plays without a break where nobody calls `setBand`.
    /** @type {number | null | 'loop'} */
    let bandTurn = 'loop';
    /** @type {{ buffer: AudioBuffer, out: PannerNode } | null} Once the file has arrived. */
    let bandstand = null;
    /** @type {{ player: AudioBufferSourceNode, gain: GainNode, start: number } | null} */
    let music = null;
    // The last camera pose, so a context built while standing still hears
    // the scene from the camera rather than from the origin.
    /** @type {[position: Triple, heading: Triple] | null} */
    let pose = null;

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
        graph = { context, master, scene, noise: noiseBuffer(context, 2), samples: {} };

        for (const name of Object.keys(SAMPLES)) if (name !== 'water') loadSample(graph, name);
        startWater();
        addCityBed(graph);
        if (band) addBand(graph, band);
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
    /** @param {number | null} [maxDistance] */
    function panner(context, position, refDistance, rolloff = 1.4, maxDistance = null) {
        const node = context.createPanner();
        node.panningModel = 'equalpower';
        node.distanceModel = maxDistance ? 'linear' : 'inverse';
        node.refDistance = refDistance;
        node.rolloffFactor = maxDistance ? 1 : rolloff;
        node.maxDistance = maxDistance ?? 400;
        setPosition(node, 'position', position, context.currentTime);
        return node;
    }

    /** @param {AudioGraph} target @param {string} name @param {(buffer: AudioBuffer) => void} [onLoad] */
    function loadSample(target, name, onLoad) {
        fetchBuffer(target, SAMPLES[name].url)
            .then((buffer) => {
                if (graph !== target) return;
                target.samples[name] = buffer;
                onLoad?.(buffer);
            })
            .catch((error) => console.warn(`The ${name} stay synthesized.`, error));
    }

    function startWater() {
        if (!graph || !flowing || taps.length) return;
        const target = graph;
        const fountains = FOUNTAIN_SOURCES.map((source) => addFountain(target, source));
        const running = fountains.map(({ stop }) => stop);
        taps = running;
        const play = (buffer) => {
            for (const fountain of fountains) fountain.play(buffer);
        };
        if (target.samples.water) play(target.samples.water);
        // Another season may have begun while the file was on its way.
        else loadSample(target, 'water', (buffer) => taps === running && play(buffer));
    }

    function stopWater() {
        for (const stop of taps) stop();
        taps = [];
    }

    /** @param {AudioGraph} target @param {string} url */
    async function fetchBuffer({ context }, url) {
        return context.decodeAudioData(await load(url));
    }

    // Starts with synthesized water; `play` switches to the sample.
    /** @param {AudioGraph} target @param {typeof FOUNTAIN_SOURCES[number]} source */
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
        const out = panner(context, source.position, source.refDistance, 1, source.maxDistance);
        const tap = context.createGain();
        out.connect(tap).connect(scene);
        const synthesized = loop(context, noise);
        const fade = context.createGain();
        synthesized.connect(band).connect(air).connect(gain).connect(fade).connect(out);
        /** @type {AudioScheduledSourceNode[]} */
        let players = [synthesized, wobble];
        function play(buffer) {
            const { gain: factor, loopStart, loopEnd } = SAMPLES.water;
            const water = context.createBufferSource();
            water.buffer = buffer;
            water.loop = true;
            water.loopStart = loopStart;
            water.loopEnd = loopEnd;
            water.playbackRate.value = source.rate;
            const level = context.createGain();
            const time = context.currentTime;
            level.gain.setValueAtTime(0, time);
            level.gain.setTargetAtTime(source.level * factor, time, FADE);
            fade.gain.setTargetAtTime(0, time, FADE);
            water.connect(level).connect(out);
            // The two bowls must not splash in step.
            water.start(0, loopStart + random() * (loopEnd - loopStart));
            for (const player of players) player.stop(time + 10 * FADE);
            players = [water];
        }
        function stop() {
            const time = context.currentTime;
            // A suspended context would play the fade when it resumes.
            if (!audible()) tap.disconnect();
            tap.gain.setTargetAtTime(0, time, FADE);
            for (const player of players) player.stop(time + 10 * FADE);
        }
        return { play, stop };
    }

    /** @param {AudioGraph} target @param {typeof WEDDING_BAND} source */
    async function addBand(target, source) {
        const { context, scene } = target;
        try {
            const buffer = await fetchBuffer(target, source.url);
            // The page may have closed the sound while the file was on its way.
            if (graph !== target) return;
            const { position, refDistance, maxDistance } = source;
            const out = panner(context, position, refDistance, 1, maxDistance);
            out.connect(scene);
            bandstand = { buffer, out };
            startMusic();
        } catch (error) {
            console.warn('The wedding band stays silent.', error);
        }
    }

    function startMusic() {
        if (!graph || !bandstand || !band || music || bandTurn === null) return;
        const { context } = graph;
        const player = context.createBufferSource();
        player.buffer = bandstand.buffer;
        player.loop = true;
        player.loopStart = band.loopStart;
        player.loopEnd = band.loopEnd;
        const gain = context.createGain();
        gain.gain.value = band.level;
        player.connect(gain).connect(bandstand.out);
        // Music that arrives late joins the players where they are.
        const from = bandTurn === 'loop' ? band.loopStart : bandTurn;
        const start = context.currentTime;
        player.start(start, from);
        music = { player, gain, start: start - from };
    }

    function stopMusic() {
        if (!graph || !music) return;
        const { player, gain } = music;
        const time = graph.context.currentTime;
        music = null;
        // A suspended context would play the fade when it resumes.
        if (!audible()) gain.disconnect();
        gain.gain.setTargetAtTime(0, time, FADE);
        player.stop(time + 5 * FADE);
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
    /** @returns {AudioScheduledSourceNode[]} */
    function bell({ context, samples }, output, time, note = BELL_NOTE, level = 1) {
        const out = panner(context, CLOCK_POSITION, 40, 0.6);
        out.connect(output);
        const [name, base] = note < CHIME_NOTE ? ['clock', BELL_NOTE] : ['chime', CHIME_NOTE];
        const buffer = samples[name];
        if (buffer) {
            const stroke = context.createBufferSource();
            stroke.buffer = buffer;
            stroke.playbackRate.value = note / base;
            const gain = context.createGain();
            gain.gain.value = SAMPLES[name].gain * level;
            stroke.connect(gain).connect(out);
            stroke.start(time);
            return [stroke];
        }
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
    /** @param {AudioScheduledSourceNode[]} tones */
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
            tones.push(...bell(playing, playing.scene, start + i * STRIKE_SPACING));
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

    function footstep({ context, scene, noise, samples }, time, fast) {
        const source = context.createBufferSource();
        if (samples.steps) {
            const { gain, fastGain, count, spacing, length } = SAMPLES.steps;
            // Any step but the last one, so that none repeats at once.
            const next = Math.floor(random() * (count - 1));
            lastStep = next >= lastStep && lastStep >= 0 ? next + 1 : next;
            source.buffer = samples.steps;
            const level = context.createGain();
            level.gain.value = fast ? fastGain : gain;
            source.connect(level).connect(scene);
            source.start(time, lastStep * spacing, length);
            return;
        }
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
        /** @param {boolean} value Whether the fountains run. */
        setWater(value) {
            flowing = value;
            if (value) startWater();
            else stopWater();
        },
        /** @param {number | null} seconds Into the turn of the band, or null while it rests. */
        setBand(seconds) {
            bandTurn = seconds;
            if (seconds === null) stopMusic();
            else startMusic();
        },
        // Seconds into the turn as heard now, or null while no music plays.
        bandTime() {
            const playing = audible();
            if (!playing || !music) return null;
            const { currentTime, outputLatency = 0 } = playing.context;
            return Math.max(0, currentTime - outputLatency - music.start);
        },
        // Called every rendered frame with the camera, its heading and whether
        // the player is walking. Idle frames do not render, which is fine: the
        // listener does not move then and the sources play on by themselves.
        update(position, heading, delta, walking = 0) {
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
                bell(playing, out, start + i * CHIME_SPACING, CHIME_NOTE * ratio, 0.45),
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
            taps = [];
            music = null;
            bandstand = null;
            graph?.context.close();
            graph = null;
        },
    };
}
