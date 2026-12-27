// Seconds from the first frame. Bearings increase from +X toward +Z.
export const duration = 10;
export function pose(t) {
    return { x: 70 + 1.6 * t, z: -18, bearing: -130 + 22 * t, pitch: 26 };
}
