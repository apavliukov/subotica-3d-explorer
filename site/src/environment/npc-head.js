// Local +X faces forward. Each oval stores its centre, radii and colour.
// Keep the proportions of the square's event figures.
export function headOvals(skin, hair, style = 'short') {
    const long = style === 'long';
    const curls = style === 'curls';
    const ovals = [
        [0.015, 0, 0, 0.121, 0.153, 0.122, skin],
        [-0.018, 0.084, 0, 0.132, curls ? 0.14 : 0.106, curls ? 0.154 : 0.132, hair],
        [-0.071, long ? -0.085 : 0.019, 0, 0.08, long ? 0.255 : 0.124, long ? 0.155 : 0.13, hair],
        [0.132, -0.015, 0, 0.018, 0.022, 0.018, skin],
    ];
    for (const side of [-1, 1]) {
        ovals.push([0.127, 0.011, side * 0.045, 0.009, 0.011, 0.008, 0x292735]);
        if (long) ovals.push([0, -0.07, side * 0.115, 0.065, 0.19, 0.035, hair]);
        if (curls) ovals.push([-0.038, 0.048, side * 0.1, 0.099, 0.101, 0.069, hair]);
    }
    if (style === 'bun') ovals.push([-0.133, 0.097, 0, 0.081, 0.083, 0.083, hair]);
    return ovals;
}
