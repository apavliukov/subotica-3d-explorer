import { weddingMusic, rate } from '../../src/environment/wedding-music.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {
    CLOCK_POSITION,
    FOUNTAIN_SOURCES,
    FAST_CADENCE,
    WALK_CADENCE,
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

const quiet = { setTimer: () => 0, clearTimer: () => {} };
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
    // The south facade of City Hall hears no fountain.
    for (const source of FOUNTAIN_SOURCES) {
        const [x, , z] = source.position;
        assert.equal(fountainGain(source, Math.hypot(x - 10, z - 30)), 0, source.name);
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

test('wedding audio follows the walk, reuses the loop and stops outside the square', async () => {
    const audio = fakeAudio();
    let renders = 0;
    const sound = createSoundscape({
        ...quiet,
        createContext: audio.createContext,
        renderBand: async (context) => {
            renders++;
            return context.createBuffer(1, 8000, 8000);
        },
    });
    const near = { x: -20, y: 1.65, z: -26 };
    const visit = (position, enabled = true) => sound.update(position, north, 0, 0, enabled);
    sound.resume();
    visit(origin);
    visit(near, false);
    sound.setMuted(true);
    visit(near);
    assert.equal(renders, 0);
    const count = audio.count('BufferSource');
    sound.setMuted(false);
    visit(origin);
    await Promise.resolve();
    assert.equal(audio.count('BufferSource'), count, 'leaving while the worker runs stays silent');
    visit(near);
    visit(near);
    assert.equal(audio.count('BufferSource'), count + 1);
    const source = must(audio.log.nodes.filter((node) => node.kind === 'BufferSource').at(-1));
    assert.equal(source.stopTime, undefined);
    visit(origin);
    assert.equal(source.stopTime, 0);
    visit(near);
    assert.equal(renders, 1);
    assert.equal(audio.count('BufferSource'), count + 2);
    sound.dispose();
});

test('the wedding phrase has eight bars with headroom for the ambient mix', () => {
    const samples = weddingMusic();
    assert.equal(samples.length, rate * 16);
    const peak = samples.reduce((peak, sample) => Math.max(peak, Math.abs(sample)), 0);
    assert.ok(peak > 0.2 && peak < 0.9);
    assert.ok(Math.abs(samples[samples.length - 1] - samples[0]) < 0.1);
});

test('the drum cadence leads and brass only punctuates it', () => {
    const drums = weddingMusic(false);
    const mix = weddingMusic();
    const brassEnergy = mix.reduce((sum, v, i) => sum + (v - drums[i]) ** 2, 0);
    const drumEnergy = drums.reduce((sum, v) => sum + v ** 2, 0);
    assert.ok(brassEnergy > 0 && brassEnergy < drumEnergy * 0.05);
});
