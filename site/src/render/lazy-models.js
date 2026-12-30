// Heavy models that the first frame does not need. They download and unpack
// after it, one after another, so they delay neither the start nor each other.
// A model that fails to arrive is left out and the walk goes on.
import { Box3, Mesh, Vector3 } from 'three';

/** @import { Object3D } from 'three' */

/**
 * @typedef {object} LazyModel
 * @property {string} name
 * @property {string} parent Name of the object it belongs to. Without that object in the
 *   scene, nothing downloads.
 * @property {number} range Metres from the camera beyond which a walking frame leaves it out.
 * @property {() => Promise<Object3D>} load Returns the finished model in the space of its parent,
 *   with every vertex attribute that its material reads: finishes and night light were
 *   given to the rest of the scene at the start. Long work belongs in several tasks, because the visitor may already walk.
 */

/** @type {LazyModel[]} */
const MODELS = [
    {
        name: 'City Library sculptures',
        parent: 'City Library facade',
        range: 150,
        load: async () =>
            (await import('../buildings/library-sculptures.js')).createLibrarySculptures(),
    },
];

// Metres a hidden model must come inside its range, so it cannot flicker there.
const SLACK = 5;

/**
 * @param {Object3D} scene
 * @param {() => void} [onAdded] Runs after each model joins the scene. The sun shadows are
 *   out of date then. A full warm-up frame is not needed for one model.
 * @param {LazyModel[]} [models]
 */
export function createLazyModels(scene, onAdded = () => {}, models = MODELS) {
    /** @type {{ object: Object3D, center: Vector3, range: number }[]} */
    const added = [];
    /** @type {() => void} */
    let finish;
    /** @type {Promise<void>} */
    const ready = new Promise((resolve) => (finish = resolve));

    /** @param {LazyModel} model */
    async function add({ name, parent, range, load }) {
        const place = scene.getObjectByName(parent);
        if (!place) return;
        const object = await load();
        object.name = name;
        // The same flags that world.js gives every model.
        object.traverse((part) => {
            if (part instanceof Mesh) part.castShadow = part.receiveShadow = true;
        });
        place.add(object);
        const center = new Box3().setFromObject(object).getCenter(new Vector3());
        added.push({ object, center, range });
        onAdded();
    }

    return {
        /** Resolves when every model has arrived or failed. It never rejects. */
        ready,
        /** Loads the models. Call it once, after the first drawn frame. */
        async start() {
            for (const model of models) {
                try {
                    await add(model);
                } catch (error) {
                    console.warn(`${model.name} unavailable, continuing without.`, error);
                }
            }
            finish();
        },
        /**
         * Call before each frame.
         * @param {Vector3} eye
         * @param {boolean} all Shows far models too.
         */
        show(eye, all) {
            for (const { object, center, range } of added) {
                const limit = object.visible ? range : range - SLACK;
                object.visible = all || eye.distanceTo(center) <= limit;
            }
        },
    };
}
