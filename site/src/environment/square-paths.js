import { CatmullRomCurve3, Vector3 } from 'three';

// Clockwise around the open paving beside the Blue Fountain. Distances
// along the centre line keep companions together through a turn.
const route = new CatmullRomCurve3(
    [
        [-29, -44],
        [-25, -42.6],
        [-22.8, -39],
        [-16, -35],
        [-15, -32],
        [-21, -30],
        [-26, -30.5],
        [-28, -34],
        [-31.5, -40],
        [-32, -43],
    ].map(([x, z]) => new Vector3(x, 0, z)),
    true,
);
const length = route.getLength();
const lanes = [
    { start: 1, speed: 1.12, offset: 0 },
    { start: 0.42, speed: 1.12, offset: 0.95 },
    { start: 6, speed: -1.31, offset: -1 },
    { start: 10.8, speed: -1.31, offset: -0.9 },
];

export function pose(index, t) {
    const { start, speed, offset } = lanes[index];
    const u = ((((start + speed * t) % length) + length) % length) / length;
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
        bearing: Math.atan2(tangent.z, tangent.x) + (speed < 0 ? Math.PI : 0),
    };
}
