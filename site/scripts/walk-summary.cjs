const round = (x) => Math.round(x * 10) / 10;

function summarize(frames, firstInterval = 0) {
    const times = frames
        .slice(firstInterval)
        .map((item) => item.dt)
        .filter((time) => time !== null)
        .sort((a, b) => a - b);
    return {
        frames: frames.length,
        p95: times.length ? round(times[Math.ceil(times.length * 0.95) - 1]) : null,
        avgFps: times.length
            ? round((1000 * times.length) / times.reduce((a, b) => a + b, 0))
            : null,
        maxGap: times.length ? round(times.at(-1)) : null,
        gaps100: times.filter((t) => t > 100).length,
        peakCalls: Math.max(0, ...frames.map((item) => item.draws)),
        peakTriangles: Math.max(0, ...frames.map((item) => item.triangles)),
    };
}

function summarizeWalk(legs) {
    // The first draw can span idle. Keep its counters and all later leg boundaries.
    return summarize(
        legs.flatMap((leg) => leg.frames),
        1,
    );
}

module.exports = { summarize, summarizeWalk };
