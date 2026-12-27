// Times in seconds. The last leaf finishes at 1.85 s.
export const count = 8;
export const duration = 1.5 + (count - 1) * 0.05;

export function leaf(i, time) {
    const age = time - i * 0.05;
    if (age < 0 || age >= 1.5) return null;
    const t = age / 1.5;
    const phase = i * 2.4 + t * 7;
    return {
        x: 42.55 + i * 0.14 + 0.16 * Math.sin(phase),
        y: 2.85 - 2.7 * t,
        z: 41.8 + 0.15 * Math.cos(phase),
        scale: Math.min(1, 10 * t, 10 * (1 - t)),
    };
}
