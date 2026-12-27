// One full pedestrian cycle, tracking the centre of the four paths.
export const duration = 15;
export function pose(t) {
    const x = 74.5 - t;
    return {
        x,
        z: -10.5,
        bearing: (Math.atan2(-9, 68.5 - x) * 180) / Math.PI,
        pitch: -10,
    };
}
