// The automatic walk of the profiler: the same street-level route on every
// machine, so two runs differ only in what is being compared. It holds still
// where the water keeps drawing and passes the slow places recorded in
// docs/PERFORMANCE.md. Coordinates are scene metres: x east, z south.

/**
 * @typedef {{ name: string, at: number[], look: number[], seconds: number, pitch?: number }} Stand
 * @typedef {{ name: string, along: number[][], look?: number[], speed?: number }} Leg
 */

export const TOUR_SPEED = 8;
// Seconds a walk takes to turn from the previous view into its direction.
const TURN = 1;
// A walk looks at the point this far ahead on its route, so corners are smooth.
const LOOK_AHEAD = 10;

/** @type {(Stand | Leg)[]} */
export const TOUR = [
    { name: 'New Fountain, standing', at: [78, -18], look: [96.16, -9.37], seconds: 5 },
    {
        name: 'New Fountain to Blue Fountain',
        along: [
            [78, -18],
            [40, -41],
            [30, -51],
            [26, -55],
            [-8, -48],
            [-17, -39],
            [-20, -37],
            [-24, -41],
            [-29, -47],
        ],
    },
    { name: 'Blue Fountain, standing', at: [-29, -47], look: [-40.82, -58.8], seconds: 5 },
    { name: 'Opening view, standing', at: [-28.26, -55.83], look: [-20.06, -26.99], seconds: 5 },
    {
        name: 'Park to Strossmayerova',
        along: [
            [52, -4],
            [20, 48],
            [-20, 50],
            [-23, 53],
            [-26, 55],
            [-40, 48],
            [-56, 73],
        ],
    },
];

// Reuse the verified cross-square and park legs. The close pass faces
// the three entrance arches while walking parallel to the facade.
const portal = [-18.505, -24.06];
/** @type {(Stand | Leg)[]} */
export const DETAIL_TOUR = [
    TOUR[0],
    { ...TOUR[1], name: 'Yellow corner to Blue Fountain' },
    TOUR[2],
    {
        name: 'Portal approach',
        along: [
            [-29, -47],
            [-26, -37],
            [-22, -29],
        ],
        look: portal,
        speed: 4,
    },
    {
        name: 'Along the facade',
        along: [
            [-28, -25],
            [-15, -35],
        ],
        look: portal,
        speed: 4,
    },
    {
        name: 'Tower clock',
        at: [-15, -35],
        look: [1.3, -24.2],
        pitch: Math.atan2(48 - 1.7, Math.hypot(16.3, 10.8)),
        seconds: 5,
    },
    TOUR[4],
];

/** The camera yaw that looks along (dx, dz). */
export const yawAlong = (dx, dz) => Math.atan2(-dx, -dz);

function polyline(points) {
    const starts = [0];
    for (let i = 1; i < points.length; i++) {
        const [[ax, az], [bx, bz]] = [points[i - 1], points[i]];
        starts.push(starts[i - 1] + Math.hypot(bx - ax, bz - az));
    }
    const length = starts[starts.length - 1];
    return {
        length,
        at(distance) {
            const d = Math.min(Math.max(distance, 0), length);
            let i = 1;
            while (i < points.length - 1 && d > starts[i]) i++;
            const [[ax, az], [bx, bz]] = [points[i - 1], points[i]];
            const k = (d - starts[i - 1]) / (starts[i] - starts[i - 1]);
            return [ax + (bx - ax) * k, az + (bz - az) * k];
        },
    };
}

/** @param {(Stand | Leg)[]} [stages] */
export function createTourPath(stages = TOUR) {
    let duration = 0;
    const timed = stages.map((stage) => {
        const start = duration;
        if ('at' in stage) {
            const [x, z] = stage.at;
            const yaw = yawAlong(stage.look[0] - x, stage.look[1] - z);
            duration += stage.seconds;
            return {
                name: stage.name,
                start,
                end: duration,
                pose: () => ({ x, z, yaw, ...(stage.pitch ? { pitch: stage.pitch } : {}) }),
            };
        }
        const route = polyline(stage.along);
        const speed = stage.speed ?? TOUR_SPEED;
        duration += route.length / speed;
        const pose = (seconds) => {
            // Near the end the point ahead stops moving; keep the last direction.
            const distance = Math.min(seconds * speed, route.length);
            const [x, z] = route.at(distance);
            if (stage.look) return { x, z, yaw: yawAlong(stage.look[0] - x, stage.look[1] - z) };
            const from = Math.min(distance, route.length - 1);
            const [ax, az] = route.at(from);
            const [bx, bz] = route.at(from + LOOK_AHEAD);
            return { x, z, yaw: yawAlong(bx - ax, bz - az) };
        };
        return { name: stage.name, start, end: duration, pose };
    });
    return {
        duration,
        stages: timed.map(({ name, start, end }) => ({ name, start, end })),
        /** The view at `seconds` and the name of its stage. */
        at(seconds) {
            const t = Math.min(Math.max(seconds, 0), duration);
            const index = timed.findIndex((stage) => t < stage.end);
            const i = index < 0 ? timed.length - 1 : index;
            const stage = timed[i];
            const pose = stage.pose(t - stage.start);
            const turned = (t - stage.start) / TURN;
            const previous = timed[i - 1];
            if (previous && turned < 1) {
                const last = previous.pose(previous.end - previous.start);
                // Only a view that continues from the same spot turns; a cut jumps.
                const start = stage.pose(0);
                if (Math.hypot(last.x - start.x, last.z - start.z) < 0.01) {
                    const difference = pose.yaw - last.yaw;
                    const shortest = Math.atan2(Math.sin(difference), Math.cos(difference));
                    pose.yaw = last.yaw + shortest * turned;
                    if ('pitch' in pose && typeof pose.pitch === 'number') pose.pitch *= turned;
                }
            }
            return { ...pose, stage: stage.name };
        },
    };
}
