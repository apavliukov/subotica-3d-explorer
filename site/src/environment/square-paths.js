import { CatmullRomCurve3, Vector3 } from 'three';

// Clockwise around the open paving beside the Blue Fountain. Distances
// along the centre line keep companions together through a turn.
function loop(points) {
    const curve = new CatmullRomCurve3(
        points.map(([x, z]) => new Vector3(x, 0, z)),
        true,
    );
    return { curve, length: curve.getLength() };
}
const crossing = loop([
    [-29, -44],
    [-25, -42.6],
    [-22.8, -39],
    [-17, -35],
    [-16.5, -32.6],
    [-21, -30.6],
    [-26, -30.5],
    [-28, -34],
    [-31.5, -40],
    [-32, -43],
]);
const west = loop([
    [-35.2, -42.8],
    [-42, -43.6],
    [-49, -46],
    [-54, -54],
    [-55, -61],
    [-51, -54],
    [-47, -49],
    [-42.6, -45.7],
    [-38, -44.5],
]);
const north = loop([
    [-31, -58],
    [-32, -64],
    [-37, -69],
    [-41, -73],
    [-35, -72],
    [-29, -67],
    [-28, -61],
]);
// Follow the east facade, passing between the lamps and the monument.
const liberty = loop([
    [31, -56],
    [36, -46],
    [41, -39],
    [47, -30],
    [54, -21],
    [58, -19],
    [63, -20],
    [61, -26],
    [57, -32],
    [51, -40],
    [45, -47],
    [39, -56],
]);
// One rider stays on the open paving between the Blue Fountain and the
// restorer, in front of the wedding and never behind it. The other circles
// the New Fountain and the square north of it.
const rides = [
    {
        // Rides past the wedding in the first seconds of the walk.
        start: -16,
        path: loop([
            [-13, -38],
            [-11.3, -35],
            [-7, -33.6],
            [0, -34],
            [8, -36],
            [11.5, -42],
            [12, -52],
            // Pass the trunks on the City Hall side of the row.
            [10, -54],
            [6, -52],
            [0, -48],
            [-6, -44],
            [-9, -41],
        ]),
    },
    {
        start: 0,
        path: loop([
            [60, -40],
            [61, -34],
            [66, -27.5],
            [74, -25.5],
            [81, -29],
            [84, -38],
            [84, -50],
            [76, -60],
            [64, -66],
            [54, -65],
            [53, -57],
            [58, -48],
        ]),
    },
];
const lanes = [
    { path: crossing, start: 1, speed: 1.12, offset: 0 },
    { path: crossing, start: 0.42, speed: 1.12, offset: 0.95 },
    { path: crossing, start: 6, speed: -1.31, offset: -1 },
    { path: crossing, start: 10.8, speed: -1.31, offset: -0.9 },
    { path: west, start: 0, speed: 1.19, offset: 0 },
    { path: west, start: 17, speed: 1.19, offset: 0 },
    { path: north, start: 2, speed: 1.04, offset: 0 },
    { path: north, start: 16, speed: 1.04, offset: 0 },
    ...[0, 1.2, 23, 54].map((start, i) => ({
        path: liberty,
        start,
        speed: 1.28,
        offset: i === 1 ? 1.3 : 0.3,
    })),
    ...[12, 36, 49, 73].map((start) => ({ path: liberty, start, speed: -1.16, offset: -1.15 })),
];
export const population = lanes.length;

// Ramp to rest at a whole stride, then resume from the same planted feet.
export function gait(i, t) {
    const cadence = [1, 0.96, 1.07, 1.03, 1, 1, 1, 1, 1.08, 1.12, 1.02, 1, 1.04, 0.98, 1, 1.03][i];
    if (![4, 5, 6, 7].includes(i)) return { time: t, cadence, offset: i * 0.23 };
    const local = t + i * 3;
    const lap = Math.floor(local / 24);
    const u = local - lap * 24;
    const time =
        lap * 21 +
        Math.min(u, 20) +
        (u > 20
            ? u < 21
                ? (u - 20) * (1 - (u - 20) / 2)
                : 0.5 + Math.max(0, u - 23) ** 2 / 2
            : 0);
    return { time: time - i * 3, cadence, offset: 0.03 };
}

export function bicyclePose(index, t) {
    const { path, start } = rides[index];
    const distance = start + t * 3.45;
    return { ...along(path, distance, 0), distance };
}

export function pose(index, t) {
    const { path, start, speed, offset } = lanes[index];
    const p = along(path, start + speed * t, offset);
    if (speed < 0) p.bearing += Math.PI;
    return p;
}

function along({ curve: route, length }, distance, offset) {
    const u = (((distance % length) + length) % length) / length;
    const p = route.getPointAt(u);
    // Look a couple of strides ahead and behind to round the inside lane.
    const span = 2.2 / length;
    const tangent = route
        .getPointAt((u + span) % 1)
        .sub(route.getPointAt((u + 1 - span) % 1))
        .normalize();
    return {
        x: p.x - offset * tangent.z,
        z: p.z + offset * tangent.x,
        bearing: Math.atan2(tangent.z, tangent.x),
    };
}
