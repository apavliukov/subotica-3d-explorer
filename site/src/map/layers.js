// The layers of the map page, in the order of its switch. Each draws its own
// marks on the shared plan and fills its own panel beside it. To add one, see
// docs/MAP_PAGE.md.
import { createPlacesLayer } from './places-layer.js';
import { createScenesLayer } from './scenes-layer.js';
import { createSoundsLayer } from './sounds-layer.js';

/** @import { StringKey } from '../ui/strings.js' */
/** @import { PlanMap, PlanPoint } from '../ui/plan-map.js' */

/**
 * What the page gives a layer. `group` (SVG, in scene metres) and `pins` (HTML,
 * for plan.pin) show only while the layer is active, and so does `panel`.
 * @typedef {object} LayerContext
 * @property {PlanMap} plan
 * @property {SVGGElement} group
 * @property {HTMLElement} pins
 * @property {HTMLElement} panel
 * @property {{ bounds: number[], spawn: number[] }} scene
 * @property {(layer: LayerId, item: string) => void} open Switches to an item of another layer.
 * @property {() => void} claimSound Call before playing: silences the map in other frames.
 */

/**
 * @typedef {object} Layer
 * @property {PlanPoint} selected Zooming keeps it in place.
 * @property {(item: string) => void} [select]
 * @property {(point: PlanPoint) => void} [tap] A click on the map itself.
 * @property {() => void} [silence] Stops all sound; runs when the layer closes too.
 */

/** @typedef {'sounds' | 'places' | 'scenes'} LayerId */

/** @type {{ id: LayerId, tab: StringKey, title: StringKey, create: (context: LayerContext) => Layer }[]} */
export const layers = [
    { id: 'sounds', tab: 'soundsLayer', title: 'soundsTitle', create: createSoundsLayer },
    { id: 'places', tab: 'placesLayer', title: 'placesTitle', create: createPlacesLayer },
    { id: 'scenes', tab: 'scenesLayer', title: 'scenesTitle', create: createScenesLayer },
];

/** The layer that a link such as `?layer=scenes` opens; the first one by default. */
export function pickLayer(search) {
    const linked = new URLSearchParams(search).get('layer');
    return layers.find(({ id }) => id === linked) ?? layers[0];
}
