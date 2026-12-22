import { EYE_HEIGHT } from '../world.js';

/** @import { PerspectiveCamera } from 'three' */

const STORAGE_KEY = 'dev-walk-view';

/**
 * Keeps the walking position and look direction when the dev server reloads
 * the page. Only the dev server calls this; production builds drop it.
 *
 * @param {PerspectiveCamera} camera
 * @param {{
 *     blocked: (x: number, z: number) => boolean,
 *     flying: () => boolean,
 * }} options
 */
export function keepView(camera, { blocked, flying }) {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null');
    // An edit can put a wall where the player stood: start from the spawn then.
    if (saved && !blocked(saved.x, saved.z)) {
        camera.position.set(saved.x, EYE_HEIGHT, saved.z);
        camera.quaternion.fromArray(saved.look);
    }
    window.addEventListener('pagehide', () => {
        // The opening flight moves the camera through the air.
        if (flying()) return;
        const { x, z } = camera.position;
        const look = camera.quaternion.toArray();
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ x, z, look }));
    });
}
