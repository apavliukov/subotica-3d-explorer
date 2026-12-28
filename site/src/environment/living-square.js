import { cyclists } from './cyclists.js';
import { makeFlock } from './flock.js';
import { walkers } from './walkers.js';

export function addLivingSquare(scene, clock) {
    const people = walkers(scene);
    const birds = makeFlock(scene);
    const riders = cyclists(scene);
    let landing = clock.elapsed.value;
    let stop;
    return {
        // A skip and a complete flight both open on the same crossing.
        reset(secondsToLanding = 0) {
            landing = clock.elapsed.value + secondsToLanding;
            birds.reset();
        },
        /** @param {import("three").Vector3 | null} visitor */
        show(view, playing, warm, visitor = null) {
            const time = clock.elapsed.value - landing;
            const pedestrians = people(time, view, warm);
            const flock = birds.show(time, view, warm, playing && view ? visitor : null);
            const cycling = riders(time, view, warm);
            const animate = playing && (pedestrians || flock || cycling);
            if (animate && !stop) stop = clock.add({});
            if (!animate && stop) {
                stop();
                stop = undefined;
            }
        },
    };
}
