// Rotate the player offset into the obstacle's local axes, then measure
// the squared distance to the closest point on its footprint.
export function hitsRectangle(dx, dz, cos, sin, width, depth, radius) {
    const across = Math.max(0, Math.abs(dx * cos - dz * sin) - width / 2);
    const along = Math.max(0, Math.abs(dx * sin + dz * cos) - depth / 2);
    return across ** 2 + along ** 2 < radius ** 2;
}
