export const rate = 24000;
const tau = 2 * Math.PI;

// Eight bars of marching percussion at 120 bpm. Positions are sixteenths.
// Each stroke has its own tuning, stick impact and snare wire response.
export function weddingMusic(brass = true) {
    const samples = new Float32Array(rate * 16);
    // Repeat the same performance on every visit, including the small timing deviations.
    let seed = 4379;
    function variation() {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 2147483648 - 1;
    }
    function mix(start, i, value) {
        samples[(start + i + samples.length) % samples.length] += value;
    }
    function stroke(step, level, bass = false) {
        const start = Math.round(rate * (step / 8 + variation() * 0.004));
        const hz = (bass ? 84 : 204) * (1 + 0.018 * variation());
        const strength = level * (1 + 0.065 * variation());
        let skin = 0,
            wire = 0;
        for (let i = 0; i < rate * (bass ? 0.52 : 0.24); i++) {
            const t = i / rate;
            const phase = tau * (hz * t + 0.16 * (1 - Math.exp(-85 * t)));
            const noise = variation();
            skin += 0.23 * (noise - skin);
            wire += 0.72 * (noise - wire);
            const body =
                Math.sin(phase) + 0.57 * Math.sin(1.59 * phase) + 0.31 * Math.sin(2.14 * phase);
            const sound = bass
                ? 0.22 * body * Math.exp(-11 * t) + 0.37 * skin * Math.exp(-97 * t)
                : 0.091 * body * Math.exp(-32 * t) +
                  0.24 * (wire - skin) * Math.exp(-21 * t) +
                  0.12 * noise * Math.exp(-190 * t);
            mix(start, i, strength * sound * Math.min(1, i / 12));
        }
    }
    for (let bar = 0; bar < 8; bar++) {
        const at = bar * 16;
        for (const off of [0, 4, 8, 12]) stroke(at + off, off % 8 === 0 ? 0.95 : 0.54, true);
        if (bar % 2 === 0) stroke(at + 11, 0.45, true);
        for (const off of [0, 2, 4, 6, 8, 10, 12, 14]) {
            stroke(at + off, off % 8 === 4 ? 1 : off % 4 === 0 ? 0.67 : 0.37);
        }
        // Alternating pickups, flams and a longer roll into the repeat.
        for (const off of bar % 2 === 0 ? [3, 7, 13] : [1, 9, 11, 15]) stroke(at + off, 0.43);
        stroke(at + 3.76, 0.36);
        if (bar % 4 === 3) {
            for (const off of [12.5, 13, 13.5, 14.5, 15.5])
                stroke(at + off, 0.32 + (off - 12) * 0.09);
        }
    }

    // Brief, quiet chord accents only. Each player tongues the note at a
    // different instant and settles into pitch as the breath builds.
    if (brass) {
        for (const step of [28, 60, 62, 108]) {
            for (const [part, hz] of [293.66, 440].entries()) {
                const start = Math.round(rate * (step / 8 + 0.012 * part + variation() * 0.006));
                const duration = 0.19 + 0.03 * variation();
                let phase = 0,
                    breath = 0;
                for (let i = 0; i < rate * duration; i++) {
                    const t = i / rate;
                    breath += 0.08 * (variation() - breath);
                    const air = Math.min(1, t / 0.027, (duration - t) / 0.085);
                    const pitch =
                        1 -
                        0.048 * Math.exp(-85 * t) +
                        0.004 * breath +
                        0.003 * Math.sin(33 * t + part);
                    phase += (tau * hz * pitch) / rate;
                    const buzz = Math.sin(phase + air * 0.64 * Math.sin(phase));
                    const bell =
                        Math.sin(phase * 2 + 0.45 * air * Math.sin(phase)) +
                        0.43 * Math.sin(phase * 3);
                    mix(start, i, 0.033 * air * (buzz + 0.66 * air * bell + 0.12 * breath));
                }
            }
        }
    }
    // Short outdoor reflections, wrapped across the end of the loop.
    for (const delay of [973, 1709, 2621]) {
        for (let i = 0; i < samples.length; i++) mix(delay, i, samples[i] * 0.085);
    }
    return samples;
}
