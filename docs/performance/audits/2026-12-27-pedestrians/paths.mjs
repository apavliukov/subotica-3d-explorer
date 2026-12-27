// World metres, seconds. The first walker starts at the near turn.
export const period = 15;
export const radius = 3;
export const centres = [
    [66, -17],
    [71, -17],
    [66, -22],
    [71, -22],
];
export const control = { x: 66, z: -11, bearing: -75, pitch: -12 };
export function pose(index, t) {
    const [x, z] = centres[index];
    const angle = Math.PI / 2 + index * 0.5 + (t * 2 * Math.PI) / period;
    return {
        x: x + radius * Math.cos(angle),
        z: z + radius * Math.sin(angle),
        bearing: angle + Math.PI / 2,
    };
}
