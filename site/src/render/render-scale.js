// Adaptive resolution: keeps continuous frames near the frame-rate target
// by lowering the pixel ratio of the scene, and raises it again when
// frames have room to spare. A still scene draws one full-resolution frame,
// so a pause or a view to study is always sharp.
//
// `scale` is a fraction of the full pixel ratio, between MIN_SCALE and 1.

export const MIN_SCALE = 0.55;
// Lower the scale when frames average slower than this (about 36 FPS),
// raise it when they average faster than this (about 52 FPS).
export const SLOW = 1 / 36;
export const FAST = 1 / 52;
// Seconds of continuous frames behind each decision.
export const WINDOW = 1;
// Intervals longer than this are presentation stalls, not drawing cost.
const STALL = 0.1;
const DOWN = 0.85;
const UP = 1.08;

// The most pixels the effect chain draws per frame in motion. Its cost follows
// the pixel count: on Intel Iris Xe 2.9 MP took 14 ms at golden and dusk, and
// a full screen of 4.1 MP took 21 ms, over the 16.7 ms of a 60 Hz display
// (docs/PERFORMANCE.md). A fixed limit keeps the sharpness steady, where the
// adaptive scale would swing between 60 FPS and full resolution.
export const EFFECTS_PIXELS = 2.9e6;

// `ratio` lowered so a `width` × `height` view stays inside the limit.
export function effectsRatio(ratio, width, height) {
    return Math.min(ratio, Math.sqrt(EFFECTS_PIXELS / Math.max(width * height, 1)));
}

// The pixel ratios of a frame in motion: `ratio` lowered by the adaptive `scale`.
// Resizing the canvas makes the page wait for the GPU, twice, once for each side:
// 50 to 120 ms on Intel graphics. Resizing the targets of the effect chain takes
// under 1 ms. So the canvas keeps its size when the chain draws the scene, and the
// last pass stretches the picture. Direct drawing has only the canvas to resize.
export function frameRatios(ratio, scale, chained) {
    const scene = ratio * scale;
    return { canvas: chained ? ratio : scene, scene };
}

export function createRenderScale({ min = MIN_SCALE } = {}) {
    let scale = 1;
    let total = 0;
    let count = 0;
    return {
        get scale() {
            return scale;
        },
        // Records the interval between two consecutive drawn frames, in seconds.
        // Returns true when the scale changed.
        frame(interval) {
            if (interval <= 0 || interval > STALL) return false;
            total += interval;
            count++;
            if (total < WINDOW) return false;
            const mean = total / count;
            total = 0;
            count = 0;
            const next =
                mean > SLOW
                    ? Math.max(min, scale * DOWN)
                    : mean < FAST
                      ? Math.min(1, scale * UP)
                      : scale;
            // Ignore steps too small to change the picture by a few pixels.
            if (Math.abs(next - scale) < 0.01) return false;
            scale = next;
            return true;
        },
        // A new run of frames starts its own window.
        restart() {
            total = 0;
            count = 0;
        },
    };
}
