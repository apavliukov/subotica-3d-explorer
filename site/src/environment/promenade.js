import section from './promenade.json' with { type: 'json' };

// Трг републике. Keep the estimated x stations as the section changes.
/** @returns {[number, number]} */
export function promenadePoint(x, distance) {
    return [x, (section.wall + distance + section.sin * x) / section.cos];
}

export const promenadeLamps = [-42.37, -20.6, 1.28].map((x) => promenadePoint(x, section.lamps));
