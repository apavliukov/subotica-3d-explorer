import { EYE_HEIGHT } from '../world.js';

/** @import { PerspectiveCamera } from 'three' */

// vite.config.js reads this key too.
const STORAGE_KEY = 'dev-kept-view';

let save = () => {};

/** Keeps the view for the next load of the page, and only for that one. */
export function saveView() {
    save();
}

/**
 * Keeps the walking position and look direction when an edit reloads the
 * page. A reload by hand starts over, like a visit, with the loading poster.
 * Only the dev server calls this; production builds drop it.
 *
 * @param {PerspectiveCamera} camera
 * @param {{
 *     blocked: (x: number, z: number) => boolean,
 *     flying: () => boolean,
 * }} options
 */
export function keepView(camera, { blocked, flying }) {
    const start = camera.clone();
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null');
    sessionStorage.removeItem(STORAGE_KEY);
    // An edit can put a wall where the player stood: start from the spawn then.
    if (saved && !blocked(saved.x, saved.z)) {
        camera.position.set(saved.x, EYE_HEIGHT, saved.z);
        camera.quaternion.fromArray(saved.look);
    }
    save = () => {
        // The opening flight moves the camera through the air.
        if (flying()) return;
        // At the start there is nothing to keep, and the loading poster fits.
        if (
            camera.position.distanceTo(start.position) < 0.01 &&
            camera.quaternion.angleTo(start.quaternion) < 0.001
        )
            return;
        const { x, z } = camera.position;
        const look = camera.quaternion.toArray();
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ x, z, look }));
    };
    import.meta.hot?.on('vite:beforeFullReload', saveView);
}
