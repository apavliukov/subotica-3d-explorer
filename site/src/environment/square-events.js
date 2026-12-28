/**
 * Staged events, such as the kiosk workers and the local finds, run in the
 * morning, by day and in the evening. At night the square keeps only its
 * passers-by. Every event asks here, so the rule stays the same for all.
 * @param {string} time A time preset.
 */
export const eventsRun = (time) => time !== 'night';
