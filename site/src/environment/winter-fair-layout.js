import section from './promenade.json' with { type: 'json' };

// Map stations run east along the facade. Anchor each back to its own side
// of the street, including the deeper porch at 20.
const angle = Math.atan2(section.sin, section.cos);
function stall(number, body, u, width, depth, height) {
    const lawn = number >= 18;
    const v = section.wall + (lawn ? section.width - 1.6 - depth / 2 : 5.1 + depth / 2);
    return {
        number,
        body,
        width,
        depth,
        height,
        x: section.cos * u - section.sin * v,
        z: section.sin * u + section.cos * v,
        turn: (lawn ? Math.PI : 0) - angle,
    };
}

// Keep crossings at -62, -45, -38, -30 and -19 and fit between the actual pits.
export const stalls = [
    stall(1, 'tent', -80.3, 2.5, 2.5, 2.8),
    stall(9, 'log', -48.3, 2.8, 2.4, 2.79),
    stall(13, 'nativity', -32.3, 2.5, 2.5, 2.8),
    stall(14, 'log', -28.1, 2.8, 2.4, 2.79),
    stall(16, 'trailer', -15.8, 5.2, 2.3, 2.85),
    stall(20, 'cake', -64, 3.1, 2.85, 2.68),
    stall(22, 'plank', -55.6, 2.45, 2.3, 2.7),
    stall(23, 'tent', -52.1, 2.5, 2.5, 2.8),
    stall(25, 'log', -43.2, 2.8, 2.4, 2.79),
    stall(29, 'log', -27.9, 2.8, 2.4, 2.79),
];
/** @typedef {typeof stalls[number]} Stall */

// Eave, ridge, side, front and rear overhangs in metres.
export const gables = {
    log: [2.14, 2.79, 0.12, 0.48, 0.1],
    cake: [2.08, 2.68, 0.18, 0.16, 0.12],
    plank: [2.12, 2.7, 0.14, 0.3, 0.12],
};
