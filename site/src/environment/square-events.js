/**
 * Staged events stop at night. The cat and glove remain discoverable.
 * @param {string} time A time preset.
 */
export const eventsRun = (time) => time !== 'night';
