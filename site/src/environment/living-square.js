import { addLightSticks } from './light-sticks.js';
import { createSeason } from './season.js';
import { leafMaterial, leafMesh, squareBreeze } from './square-breeze.js';
import { eveningLights } from './evening-lights.js';
import { cyclists } from './cyclists.js';
import { makeFlock } from './flock.js';
import { walkers } from './walkers.js';

export function addLivingSquare(
    scene,
    clock,
    season = createSeason(),
    stateFlag = /** @type {HTMLImageElement | undefined} */ (undefined),
    cityArms = /** @type {HTMLImageElement | undefined} */ (undefined),
) {
    const people = walkers(scene);
    const birds = makeFlock(scene);
    const riders = cyclists(scene);
    const breeze = squareBreeze(scene, season, stateFlag, cityArms);
    const sticks = addLightSticks(scene, season, clock);
    const light = eveningLights(scene, [leafMaterial]);
    let landing = clock.elapsed.value;
    let stop;
    return {
        light(time) {
            light(time);
            sticks(time);
        },
        // Compile against the same lights and output as the walk, without a draw.
        prepareLeaves(renderer, camera, target) {
            if (season.value !== 'winter') return;
            const previous = renderer.getRenderTarget();
            renderer.setRenderTarget(target);
            try {
                renderer.compile(leafMesh(), camera, scene);
            } finally {
                renderer.setRenderTarget(previous);
            }
        },
        // A skip and a complete flight both open on the same crossing.
        reset(secondsToLanding = 0) {
            landing = clock.elapsed.value + secondsToLanding;
            birds.reset();
        },
        /** @param {import("three").Vector3 | null} visitor */
        show(view, playing, warm, visitor = null, eye = visitor) {
            const time = clock.elapsed.value - landing;
            const pedestrians = people(time, view, warm);
            const flock = birds.show(time, view, warm, playing && view ? visitor : null);
            const cycling = riders(time, view, warm);
            const wind = breeze(time, view, eye, warm);
            const animate = playing && (pedestrians || flock || cycling || wind);
            if (animate && !stop) stop = clock.add({});
            if (!animate && stop) {
                stop();
                stop = undefined;
            }
        },
    };
}
