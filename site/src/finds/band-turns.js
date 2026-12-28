import { WEDDING_BAND } from '../environment/soundscape.js';

/** Seconds of quiet, as long as a turn, so that the drums do not wear out the square. */
export const REST = WEDDING_BAND.turn;

/**
 * The band plays the tune twice, rests and plays it again. The first turn
 * starts with the walk. Real time counts, not frames: a still view draws none.
 * @param {{
 *     wake: () => void,
 *     setTimer?: (callback: () => void, ms: number) => unknown,
 *     clearTimer?: (id: any) => void,
 * }} options `wake` asks for a frame when a turn begins or ends.
 */
export function createBandTurns({
    wake,
    setTimer = (callback, ms) => setTimeout(callback, ms),
    clearTimer = (id) => clearTimeout(id),
}) {
    const { turn } = WEDDING_BAND;
    let at = 0;
    /** @type {number | null} */
    let last = null;
    /** @type {unknown} */
    let timer = null;
    return {
        /**
         * @param {number} now In seconds.
         * @param {boolean} on False on a pause and at night: the turn waits.
         * @param {number | null} heard Seconds into the music, which leads the players.
         * @returns {number | null} Seconds into the turn, or null while the band rests.
         */
        at(now, on, heard = null) {
            clearTimer(timer);
            if (!on) {
                last = null;
                return null;
            }
            if (last !== null) at += now - last;
            last = now;
            if (at < turn && heard !== null) at = heard;
            at %= turn + REST;
            const playing = at < turn;
            timer = setTimer(wake, ((playing ? turn : turn + REST) - at) * 1000 + 20);
            return playing ? at : null;
        },
    };
}
