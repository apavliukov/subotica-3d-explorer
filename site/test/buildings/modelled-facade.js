import { createLandmarkFacade } from '../../src/buildings/landmark-facades.js';
import { must } from '../must.js';

/** @import { SceneBuilding } from '../../src/types' */

/**
 * The facade model of `building` with its geometry, whether the builder
 * returns the geometry itself or a finished mesh. Fails when there is none.
 * @param {SceneBuilding} building
 */
export function modelledFacade(building) {
    const facade = must(createLandmarkFacade(building));
    return { ...facade, geometry: must(facade.geometry ?? facade.mesh?.geometry) };
}
