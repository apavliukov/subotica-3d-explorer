import { creditBank } from './credit-bank.js';
import { gardenFrontage, gardenToilet } from './garden-frontages.js';
import { goldenLambFacade } from './golden-lamb.js';
import { hausbrandtFacade } from './hausbrandt.js';
import { korzoCorner } from './korzo-roof.js';
import { libraryFacade } from './library.js';
import { republicRow } from './republic-row.js';
import { squareApartments } from './square-apartments.js';
import { streetRow } from './street-rows.js';
import { strosmajerova } from './strosmajerova.js';
import { theatreAnnex } from './theatre.js';
import { vojnichFacade } from './vojnich.js';
import { westJunction } from './west-junction.js';

/** @import { BufferGeometry, ColorRepresentation, Mesh } from 'three' */
/** @import { SceneBuilding } from '../types' */

/**
 * A modeled facade. world.js merges `geometry` into the context mesh, or adds
 * `mesh` as is, and colours the extruded walls with `palette` (roof, wall).
 * @typedef {object} Facade
 * @property {BufferGeometry} [geometry]
 * @property {Mesh} [mesh]
 * @property {ColorRepresentation[]} palette
 * @property {number} [wallHeight] Replaces the imported height of the extruded walls.
 * @property {number} [lift] Raises the extruded walls above an open ground storey.
 */

/** @typedef {(building: SceneBuilding) => Facade | null} FacadeBuilder */

// Every facade builder takes a scene building and returns its model, or null
// unless the building is the pinned footprint it was surveyed against (see
// kit/pinned-footprint.js). At most one builder accepts a given building.
// A new building module adds its builder here.
/** @type {FacadeBuilder[]} */
const builders = [
    gardenToilet,
    theatreAnnex,
    streetRow,
    republicRow,
    westJunction,
    strosmajerova,
    creditBank,
    gardenFrontage,
    squareApartments,
    korzoCorner,
    goldenLambFacade,
    hausbrandtFacade,
    vojnichFacade,
    libraryFacade,
];

/**
 * @param {SceneBuilding} building
 * @returns {Facade | null}
 */
export function createLandmarkFacade(building) {
    for (const build of builders) {
        const facade = build(building);
        if (facade) return facade;
    }
    return null;
}
