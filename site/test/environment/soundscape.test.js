import assert from 'node:assert/strict';
import test from 'node:test';
import {
    CLOCK_POSITION,
    FOUNTAIN_SOURCES,
    SAMPLES,
    FAST_CADENCE,
    WALK_CADENCE,
    WEDDING_BAND,
    createSoundscape,
    fountainGain,
    msUntilNextHour,
    strikesForHour,
} from '../../src/environment/soundscape.js';
import { must } from '../must.js';

// A Web Audio stand-in that records nodes and context state.
function fakeAudio() {
    /** @type {{ kind: string, starts: number[], stopTime?: number, onended?: (() => void) | null }[]} */
    const nodes = [];
    const log = { created: 0, nodes, state: 'running', resumes: 0, suspends: 0 };
    const param = () => ({
        value: 0,
        setValueAtTime() {},
        setTargetAtTime() {},
        linearRampToValueAtTime() {},
        exponentialRampToValueAtTime() {},
    });
    function node(kind) {
        /** @type {typeof nodes[number]} */
        const target = { kind, starts: [] };
        log.nodes.push(target);
        return new Proxy(target, {
            get(object, key) {
                if (key in object) return object[key];
                if (key === 'connect') return (next) => next;
                if (key === 'start') return (time) => object.starts.push(time);
                if (key === 'stop')
                    return (time = 0) => {
                        object.stopTime = time;
                    };
                if (key === 'disconnect') return () => {};
                object[key] = param();
                return object[key];
            },
        });
    }
    const context = {
        sampleRate: 8000,
        currentTime: 10,
        destination: {},
        listener: node('listener'),
        createBuffer: (channels, length) => {
            const data = new Float32Array(length);
            return { duration: length / 8000, getChannelData: () => data };
        },
        decodeAudioData: async () => ({ duration: 9.8 }),
        resume() {
            log.resumes++;
            log.state = 'running';
        },
        suspend() {
            log.suspends++;
            log.state = 'suspended';
        },
        close() {},
    };
    for (const name of [
        'Gain',
        'DynamicsCompressor',
        'BufferSource',
        'BiquadFilter',
        'Oscillator',
        'Panner',
        'StereoPanner',
    ]) {
        context[`create${name}`] = () => node(name);
    }
    return {
        log,
        createContext: () => {
            log.created++;
            return /** @type {AudioContext} */ (/** @type {unknown} */ (context));
        },
        count: (kind) => log.nodes.filter((item) => item.kind === kind).length,
    };
}

// No download finishes, so every sound stays synthesized.
const quiet = {
    setTimer: () => 0,
    clearTimer: () => {},
    /** @returns {Promise<ArrayBuffer>} */
    load: () => new Promise(() => {}),
};
const settle = () => new Promise((resolve) => setImmediate(resolve));
const origin = { x: -30, y: 1.65, z: -61 };
const north = { x: 0, y: 0, z: -1 };

test('no audio context exists before a gesture or while muted', () => {
    const audio = fakeAudio();
    const sound = createSoundscape({ ...quiet, createContext: audio.createContext, muted: true });
    sound.update(origin, north, 0.016, 1);
    sound.chime();
    assert.equal(audio.log.created, 0);
    sound.resume();
    assert.equal(audio.log.created, 0, 'a muted gesture keeps audio off');
    sound.setMuted(false);
    sound.resume();
    assert.equal(audio.log.created, 1);
    sound.resume();
    assert.equal(audio.log.created, 1, 'the graph is built once');
});

test('one positioned source per fountain', () => {
    const audio = fakeAudio();
    createSoundscape({ ...quiet, createContext: audio.createContext }).resume();
    assert.equal(audio.count('Panner'), FOUNTAIN_SOURCES.length);
});

test('fountains rest in winter, download their water once and return in autumn', async () => {
    const requests = [];
    const audio = fakeAudio();
    const sound = createSoundscape({
        ...quiet,
        createContext: audio.createContext,
        load: async (url) => {
            requests.push(url);
            return new ArrayBuffer(0);
        },
        water: false,
    });
    const downloads = () => requests.filter((url) => url === SAMPLES.water.url).length;
    const playing = () =>
        audio.log.nodes.filter(
            (node) => Reflect.get(node, 'loopStart') === SAMPLES.water.loopStart && !node.stopTime,
        ).length;
    sound.resume();
    await settle();
    assert.equal(audio.count('Panner'), 0);
    assert.equal(downloads(), 0);
    sound.setWater(true);
    sound.setWater(true);
    await settle();
    assert.equal(audio.count('Panner'), FOUNTAIN_SOURCES.length);
    assert.equal(playing(), FOUNTAIN_SOURCES.length);
    sound.setWater(false);
    assert.equal(playing(), 0);
    sound.setWater(true);
    await settle();
    assert.equal(playing(), FOUNTAIN_SOURCES.length);
    assert.equal(downloads(), 1);
});

test('water that arrives after the season has changed stays silent', async () => {
    /** @type {(value: ArrayBuffer) => void} */
    let arrive = () => {};
    const audio = fakeAudio();
    const sound = createSoundscape({
        ...quiet,
        createContext: audio.createContext,
        load: (url) =>
            url === SAMPLES.water.url
                ? new Promise((resolve) => (arrive = resolve))
                : new Promise(() => {}),
    });
    sound.resume();
    sound.setWater(false);
    const before = audio.log.nodes.length;
    arrive(new ArrayBuffer(0));
    await settle();
    assert.equal(audio.log.nodes.length, before);
});

test('the band downloads once, after sound is on, and only where asked for', async () => {
    const requests = [];
    const load = async (url) => {
        requests.push(url);
        return new ArrayBuffer(0);
    };
    const audio = fakeAudio();
    const { createContext } = audio;
    const sound = createSoundscape({
        ...quiet,
        createContext,
        load,
        band: WEDDING_BAND,
        muted: true,
    });
    sound.resume();
    await settle();
    assert.deepEqual(requests, [], 'a muted visit downloads nothing');
    sound.setMuted(false);
    sound.resume();
    sound.resume();
    await settle();
    const samples = Object.values(SAMPLES).map(({ url }) => url);
    assert.deepEqual(requests.toSorted(), [...samples, WEDDING_BAND.url].toSorted());
    assert.equal(audio.count('Panner'), FOUNTAIN_SOURCES.length + 1);

    createSoundscape({ ...quiet, createContext: fakeAudio().createContext, load }).resume();
    await settle();
    assert.equal(
        requests.filter((url) => url === WEDDING_BAND.url).length,
        1,
        'a scene without the band skips its file',
    );
});

test('the band starts its music once a turn and tells its time only while heard', async () => {
    const audio = fakeAudio();
    const sound = createSoundscape({
        ...quiet,
        createContext: audio.createContext,
        load: async () => new ArrayBuffer(0),
        band: WEDDING_BAND,
    });
    sound.setBand(null);
    sound.resume();
    await settle();
    const before = audio.count('BufferSource');
    assert.equal(sound.bandTime(), null, 'the walk may open on a rest');
    sound.setBand(0);
    sound.setBand(0.5);
    assert.equal(audio.count('BufferSource'), before + 1);
    assert.equal(sound.bandTime(), 0);
    const player = must(audio.log.nodes.findLast((node) => node.kind === 'BufferSource'));
    assert.equal(Reflect.get(player, 'loop'), true, 'a turn is longer than the file');
    sound.setMuted(true);
    assert.equal(sound.bandTime(), null);
    sound.setMuted(false);
    sound.setBand(null);
    assert.equal(sound.bandTime(), null);
    assert.ok(player.stopTime);
    sound.setBand(0);
    assert.equal(audio.count('BufferSource'), before + 2);
});

test('samples replace the synthesized bells and steps once they arrive', async () => {
    const audio = fakeAudio();
    const sound = createSoundscape({
        ...quiet,
        createContext: audio.createContext,
        load: async () => new ArrayBuffer(0),
    });
    sound.resume();
    await settle();
    const tones = audio.count('Oscillator');
    const filters = audio.count('BiquadFilter');
    let ended = 0;
    const from = audio.log.nodes.length;
    sound.strike(3, () => ended++);
    const strokes = audio.log.nodes.slice(from).filter((node) => node.kind === 'BufferSource');
    assert.equal(strokes.length, 3);
    for (const stroke of strokes) must(stroke.onended)();
    assert.equal(ended, 1);
    sound.update(origin, north, 1 / 60, 1);
    assert.equal(audio.count('Oscillator'), tones, 'no bell is synthesized');
    assert.equal(audio.count('BiquadFilter'), filters, 'no step is synthesized');
});

test('failed downloads leave the synthesized sound playing', async (t) => {
    const warn = t.mock.method(console, 'warn', () => {});
    const audio = fakeAudio();
    const sound = createSoundscape({
        ...quiet,
        createContext: audio.createContext,
        load: () => Promise.reject(new Error('offline')),
    });
    sound.resume();
    await settle();
    assert.equal(warn.mock.callCount(), Object.keys(SAMPLES).length);
    const tones = audio.count('Oscillator');
    sound.chime();
    assert.ok(audio.count('Oscillator') > tones);
});

test('mute and hidden tabs suspend the context', () => {
    const audio = fakeAudio();
    const sound = createSoundscape({ ...quiet, createContext: audio.createContext });
    sound.resume();
    sound.setMuted(true);
    assert.equal(audio.log.state, 'suspended');
    sound.setMuted(false);
    assert.equal(audio.log.state, 'running');
    sound.setHidden(true);
    assert.equal(audio.log.state, 'suspended');
    sound.setHidden(false);
    assert.equal(audio.log.state, 'running');
});

test('footsteps follow the walking cadence and stop when standing', () => {
    for (const [factor, cadence] of [
        [1, WALK_CADENCE],
        [4, FAST_CADENCE],
    ]) {
        const audio = fakeAudio();
        const sound = createSoundscape({ ...quiet, createContext: audio.createContext });
        sound.resume();
        const before = audio.count('BufferSource');
        for (let i = 0; i < 300; i++) sound.update(origin, north, 1 / 60, factor);
        const steps = audio.count('BufferSource') - before;
        assert.ok(Math.abs(steps - 5 * cadence) <= 1, `${steps} steps in 5 s at ${factor}×`);
        const walked = audio.count('BufferSource');
        for (let i = 0; i < 60; i++) sound.update(origin, north, 1 / 60, 0);
        assert.equal(audio.count('BufferSource'), walked);
    }
});

test('stopping the hour cancels future strikes and leaves the chime playing', () => {
    const audio = fakeAudio();
    const sound = createSoundscape({ ...quiet, createContext: audio.createContext });
    sound.resume();
    const tonesSince = (index) =>
        audio.log.nodes.slice(index).filter((n) => n.kind === 'Oscillator');
    const start = audio.log.nodes.length;
    const stop = sound.strike(3, () => assert.fail('cancelled strikes ended naturally'));
    const strikes = tonesSince(start);
    const next = audio.log.nodes.length;
    let finished = 0;
    sound.chime(() => finished++);
    const chime = tonesSince(next);

    must(stop)();
    assert.ok(strikes.length > 0);
    assert.ok(strikes.every((tone) => tone.stopTime === 0 && tone.onended === null));
    for (const tone of chime) {
        assert.equal(finished, 0);
        assert.ok(must(tone.stopTime) > 0);
        must(tone.onended)();
    }
    assert.equal(finished, 1);
});

test('the clock strikes the hour on a twelve-hour count', () => {
    assert.deepEqual([0, 1, 11, 12, 13, 23].map(strikesForHour), [12, 1, 11, 12, 1, 11]);
    assert.equal(msUntilNextHour(new Date('2026-12-21T13:59:30Z')), 30000);
    assert.equal(msUntilNextHour(new Date('2026-12-21T22:00:00Z')), 3600000);

    const audio = fakeAudio();
    /** @type {{ callback: () => void, ms: number }[]} */
    const hours = [];
    const sound = createSoundscape({
        createContext: audio.createContext,
        now: () => new Date('2026-12-21T14:00:00Z'),
        setTimer: (callback, ms) => {
            if (ms > 60000) hours.push({ callback, ms });
            return 0;
        },
        clearTimer: () => {},
        load: quiet.load,
    });
    sound.resume();
    const [hour] = hours;
    assert.ok(hour.ms >= 3600000);
    const before = audio.count('Panner');
    hour.callback();
    assert.equal(audio.count('Panner') - before, 3, 'three strikes at 15:00');
});

test('fountains are heard close by and silent within 23 m', () => {
    for (const source of FOUNTAIN_SOURCES) {
        assert.equal(fountainGain(source, 1), source.level, source.name);
        assert.ok(fountainGain(source, 15) < source.level * 0.5, source.name);
        assert.equal(fountainGain(source, 23), 0, source.name);
    }
    // Neither the south facade nor the dry jug grille has running water.
    for (const source of FOUNTAIN_SOURCES) {
        const [x, , z] = source.position;
        assert.equal(fountainGain(source, Math.hypot(x - 10, z - 30)), 0, source.name);
        assert.equal(fountainGain(source, Math.hypot(x + 99.06, z + 33.94)), 0, source.name);
    }
    assert.ok(CLOCK_POSITION[1] > 40, 'the bell sounds from the clock stage');
});

test('a context built while standing still hears from the camera', () => {
    const audio = fakeAudio();
    const placed = [];
    const sound = createSoundscape({
        ...quiet,
        createContext: () => {
            const context = audio.createContext();
            const { positionX } = context.listener;
            positionX.setTargetAtTime = (value) => {
                placed.push(value);
                return positionX;
            };
            return context;
        },
    });
    sound.update(origin, north, 0, 0);
    sound.resume();
    assert.deepEqual(placed, [origin.x]);
});

test('the scene is silent outside the walk and the intro', () => {
    const audio = fakeAudio();
    const sound = createSoundscape({ ...quiet, createContext: audio.createContext, active: false });
    sound.resume();
    assert.equal(audio.log.created, 1, 'a gesture outside the walk still unlocks audio');
    assert.equal(audio.log.state, 'suspended', 'but nothing plays on the welcome card');
    sound.setActive(true);
    assert.equal(audio.log.state, 'running');
    sound.setActive(false);
    assert.equal(audio.log.state, 'suspended', 'a pause silences the fountains');
    sound.resume();
    assert.equal(audio.log.state, 'suspended', 'a click while paused keeps it silent');
});

test('the landing chime rings out over the welcome card, then all is silent', () => {
    const audio = fakeAudio();
    /** @type {any} */
    let context;
    /** @type {{ callback: () => void, ms: number }[]} */
    const timers = [];
    const sound = createSoundscape({
        createContext: () => (context = audio.createContext()),
        setTimer: (callback, ms) => timers.push({ callback, ms }),
        clearTimer: () => {},
        load: quiet.load,
    });
    sound.resume();
    sound.chime();
    sound.setActive(false);
    assert.equal(audio.log.state, 'running', 'the bell is not cut off');
    const { callback, ms } = must(timers.at(-1));
    assert.ok(ms > 5000 && ms < 15000, `${ms} ms`);
    context.currentTime += ms / 1000;
    callback();
    assert.equal(audio.log.state, 'suspended');
});

test('a chime cut by mute or a hidden tab does not go on later', () => {
    /** @type {[string, (sound: ReturnType<typeof createSoundscape>, on: boolean) => void][]} */
    const cuts = [
        ['mute', (sound, on) => sound.setMuted(on)],
        ['hidden tab', (sound, on) => sound.setHidden(on)],
    ];
    for (const [name, cut] of cuts) {
        const audio = fakeAudio();
        const sound = createSoundscape({ ...quiet, createContext: audio.createContext });
        sound.resume();
        sound.chime();
        sound.setActive(false);
        cut(sound, true);
        assert.equal(audio.log.state, 'suspended', name);
        cut(sound, false);
        assert.equal(audio.log.state, 'suspended', name);
    }
});
