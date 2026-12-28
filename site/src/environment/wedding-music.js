// An original eight-bar duet. Each entry gives the eighth-note offset,
// length in eighths, and pitches in semitones above D4. The second horn
// leaves space between answers. The sticks move at 120 bpm in wedding-band.
const duet = [
    [0, 1, 7, 3],
    [1, 1, 10],
    [2, 2, 14, 7],
    [5, 1, 12, 8],
    [6, 1, 10, 7],
    [7, 1, 8],
    [8, 3, 7, 3],
    [12, 1, 3, 0],
    [13, 1, 5],
    [14, 1, 7, 3],
    [16, 1, 8, 5],
    [17, 1, 12],
    [18, 2, 15, 8],
    [21, 1, 14, 10],
    [22, 2, 12, 8],
    [24, 2, 10, 7],
    [27, 1, 8, 5],
    [28, 1, 7],
    [29, 2, 5, 1],
    [32, 1, 7, 3],
    [33, 1, 10],
    [34, 1, 14, 7],
    [35, 1, 15],
    [36, 2, 17, 12],
    [39, 1, 15, 12],
    [40, 3, 14, 10],
    [44, 1, 12, 8],
    [45, 1, 8],
    [46, 1, 10, 7],
    [48, 2, 12, 8],
    [50, 1, 8, 5],
    [51, 1, 7],
    [52, 1, 5, 1],
    [54, 1, 8, 5],
    [55, 1, 5],
    [56, 1, 3, 0],
    [57, 1, 5],
    [58, 2, 7, 3],
    [61, 2, 0, -5],
];

export const rate = 24000;
const tau = 2 * Math.PI;
export function weddingMusic() {
    const samples = new Float32Array(rate * 16);
    // Separate bright attacks and softer sustained tones. A small pitch
    // scoop and delayed vibrato keep the two players slightly independent.
    for (const [beat, length, ...notes] of duet) {
        notes.forEach((pitch, part) => {
            const start = (beat * rate) / 4 + part * 288;
            const duration = length * 0.25 - 0.041;
            const hz = 293.665 * 2 ** (pitch / 12) * (part ? 0.997 : 1);
            let phase = 0;
            for (let i = 0; i < duration * rate; i++) {
                const t = i / rate;
                const attack = Math.min(1, t / 0.019);
                const env = attack * Math.min(1, (duration - t) / 0.055);
                const vibrato = 0.004 * Math.min(1, t * 5) * Math.sin(tau * (5.4 + part * 0.4) * t);
                phase += ((tau * hz) / rate) * (1 + vibrato - 0.025 * (1 - attack));
                const bright = env * (1 - (0.32 * t) / duration);
                const tone =
                    Math.sin(phase) +
                    bright *
                        (0.72 * Math.sin(phase * 2) +
                            0.53 * Math.sin(phase * 3) +
                            0.34 * Math.sin(phase * 4) +
                            0.18 * Math.sin(phase * 5) +
                            0.12 * Math.sin(phase * 6));
                samples[start + i] += env * tone * (part ? 0.058 : 0.084);
            }
        });
    }
    // Skin resonance and a short burst of wire noise. Reuse each hit
    // with different accents, leaving a short roll before the repeat.
    const bass = new Float32Array(rate * 0.38);
    const snare = new Float32Array(rate * 0.17);
    let last = 0;
    for (let i = 0; i < bass.length; i++) {
        const t = i / rate;
        const noise = Math.random() * 2 - 1;
        const phase = tau * (79 * t + 1.35 * (1 - Math.exp(-46 * t)));
        bass[i] =
            0.28 * Math.exp(-13 * t) * (Math.sin(phase) + 0.35 * Math.sin(phase * 1.84)) +
            0.08 * noise * Math.exp(-140 * t);
        if (i < snare.length)
            snare[i] = 0.09 * Math.exp(-29 * t) * (0.7 * (noise - last) + Math.sin(tau * 197 * t));
        last = noise;
    }
    function hit(buffer, beat, level) {
        const start = (beat * rate) / 4;
        for (let i = 0; i < buffer.length; i++) samples[start + i] += buffer[i] * level;
    }
    for (let bar = 0; bar < 8; bar++) {
        const at = bar * 8;
        hit(bass, at, 1);
        hit(bass, at + 4, 0.83);
        if (bar % 2 === 0) hit(bass, at + 6, 0.53);
        for (const off of [1, 2, 3, 5, 6, 7]) hit(snare, at + off, off % 2 ? 0.34 : 1);
        if (bar % 4 === 3) for (const off of [5.5, 6.5]) hit(snare, at + off, 0.65);
    }
    // Two quiet reflections from the facade, wrapped across the loop seam.
    for (const delay of [1320, 2424]) {
        for (let i = 0; i < samples.length; i++)
            samples[(i + delay) % samples.length] += samples[i] * 0.095;
    }
    return samples;
}
