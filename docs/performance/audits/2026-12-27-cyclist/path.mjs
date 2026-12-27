// World metres and elapsed active seconds. Bearing runs from +X toward +Z.
export const period = 12,
    radius = 5;
export function pose(t) {
    const angle = Math.PI / 2 + (2 * Math.PI * (t % period)) / period;
    return {
        x: 68 + radius * Math.cos(angle),
        z: -18 + radius * Math.sin(angle),
        bearing: angle + Math.PI / 2,
    };
}
