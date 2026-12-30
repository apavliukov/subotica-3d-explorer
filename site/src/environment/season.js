// The season of the walk: one value that every seasonal part of the scene follows.
//
// A part subscribes with a function that builds it for the given season and
// returns how to remove it. Only the current season is ever in the scene:
//
//   season.subscribe((name) => {
//       if (name !== 'winter') return;
//       const fair = addFair(scene);
//       return () => fair.dispose();
//   });
//
// A part that only switches something returns nothing.

/** @typedef {ReturnType<typeof createSeason>} SeasonState */

export function createSeason(initial = 'winter') {
    let current = initial;
    /** @type {Map<(season: string) => unknown, unknown>} The parts and their clean-up. */
    const parts = new Map();
    function leave(part) {
        const cleanUp = parts.get(part);
        parts.set(part, undefined);
        if (typeof cleanUp === 'function') cleanUp();
    }
    return {
        get value() {
            return current;
        },
        /**
         * Builds the part at once and again on each change.
         * @param {(season: string) => unknown} part
         * @returns {() => void} Removes the part for good.
         */
        subscribe(part) {
            parts.set(part, part(current));
            return () => {
                leave(part);
                parts.delete(part);
            };
        },
        /** @param {string} next */
        set(next) {
            if (next === current) return;
            current = next;
            // Everything old goes first, so two seasons never share the memory.
            for (const part of parts.keys()) leave(part);
            for (const part of parts.keys()) parts.set(part, part(next));
        },
    };
}
