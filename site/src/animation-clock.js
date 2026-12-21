// Shared time for animated features: water, sway, camera flight.
//
// `elapsed` is a uniform-shaped object, so a shader material can hold it
// directly as `uniforms.uTime = clock.elapsed`. The clock only advances
// while the render loop draws continuous frames, so time stands still on a
// hidden tab and resumes without a jump.
//
// A feature is any object with an optional `update(elapsed, delta)` method.
// While at least one feature is added, the walk renders every frame.
export const MAX_STEP = 0.1;

export function createAnimationClock() {
    const elapsed = { value: 0 };
    const features = new Set();
    return {
        elapsed,
        get active() {
            return features.size > 0;
        },
        add(feature) {
            features.add(feature);
            return () => features.delete(feature);
        },
        advance(seconds) {
            const delta = Math.min(Math.max(seconds, 0), MAX_STEP);
            elapsed.value += delta;
            for (const feature of features) feature.update?.(elapsed.value, delta);
            return delta;
        },
    };
}
