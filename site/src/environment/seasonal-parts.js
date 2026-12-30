// Meshes of one season: they join the scene at the start and only show in time.
import { InstancedMesh } from 'three';

/** @import { Mesh } from 'three' */

/**
 * Shows the parts of one season. All parts join the scene at the start, so its
 * lights, snow and shaders know them, but only visible ones hold GPU memory.
 * @param {Mesh[]} parts
 * @param {boolean} shown
 */
export function setShown(parts, shown) {
    for (const part of parts) {
        part.visible = shown;
        if (shown) continue;
        part.geometry.dispose();
        if (part instanceof InstancedMesh) part.dispose();
    }
}

/**
 * @param {import('three').Scene} scene
 * @param {import('./season.js').SeasonState} season
 * @param {Mesh[]} parts Seen in winter only.
 * @param {() => () => void} [block] Puts them in the way. Leave it out for parts beyond reach.
 */
export function standInWinter(scene, season, parts, block = undefined) {
    for (const part of parts) part.userData.seasonal = true;
    scene.add(...parts);
    season.subscribe((name) => {
        const winter = name === 'winter';
        setShown(parts, winter);
        if (winter) return block?.();
    });
}
