// What stands in the visitor's way for part of the year only: the fountain
// tent, and any decoration or stall of one season. Permanent furniture keeps
// its own fixed check in street-furniture.js.
//
//   season.subscribe((name) => {
//       if (name !== 'winter') return;
//       return obstacles.add((x, z, clearance) => hitsStall(x, z, clearance));
//   });

/** @typedef {(x: number, z: number, clearance: number) => boolean} Obstacle */
/** @typedef {ReturnType<typeof createSeasonalObstacles>} SeasonalObstacles */

export function createSeasonalObstacles() {
    /** @type {Set<Obstacle>} */
    const standing = new Set();
    return {
        /**
         * @param {Obstacle} obstacle
         * @returns {() => void} Clears the way again. Fits the clean-up of a season.
         */
        add(obstacle) {
            standing.add(obstacle);
            return () => {
                standing.delete(obstacle);
            };
        },
        /** @type {Obstacle} */
        hits(x, z, clearance) {
            for (const obstacle of standing) if (obstacle(x, z, clearance)) return true;
            return false;
        },
    };
}

const STEP = 0.25;
const FARTHEST = 40;
// Free space around the new place, so nobody lands in a gap they cannot leave.
const ELBOW_ROOM = 0.4;

/**
 * Moves a visitor whom a new season has shut in to the nearest open place.
 * @param {{ x: number, z: number }} position Changed in place.
 * @param {(x: number, z: number) => boolean} blocked
 * @returns {boolean} Whether they had to move.
 */
export function stepAside(position, blocked) {
    const { x, z } = position;
    if (!blocked(x, z)) return false;
    const roomy = (east, south) => {
        if (blocked(east, south)) return false;
        for (let i = 0; i < 8; i++) {
            const turn = (i * Math.PI) / 4;
            if (blocked(east + ELBOW_ROOM * Math.cos(turn), south + ELBOW_ROOM * Math.sin(turn)))
                return false;
        }
        return true;
    };
    for (let distance = STEP; distance <= FARTHEST; distance += STEP) {
        const count = Math.ceil((2 * Math.PI * distance) / STEP);
        for (let i = 0; i < count; i++) {
            const turn = (i * 2 * Math.PI) / count;
            const [east, south] = [x + distance * Math.cos(turn), z + distance * Math.sin(turn)];
            if (!roomy(east, south)) continue;
            position.x = east;
            position.z = south;
            return true;
        }
    }
    return false;
}
