import { BoxGeometry, Mesh } from 'three';
import { detailGeometry, detailMaterial } from '../kit/detail-mesh.js';
import { hitsRectangle } from './collision.js';
import { stalls } from './winter-fair-layout.js';

/** @import { Stall } from './winter-fair-layout.js' */
/** @import { DetailPart } from '../kit/detail-mesh.js' */

/**
 * @param {Stall} stall
 * @returns {DetailPart[]}
 */
function buildBody({ width, height, depth }) {
    return [[new BoxGeometry(width, height, depth).translate(0, height / 2, 0), 0x888888]];
}

const footprints = stalls.map((stall) => ({
    ...stall,
    cos: Math.cos(stall.turn),
    sin: Math.sin(stall.turn),
}));
/** @type {import('./seasonal-obstacles.js').Obstacle} */
export function hitsFair(x, z, radius) {
    return footprints.some((s) =>
        hitsRectangle(x - s.x, z - s.z, s.cos, s.sin, s.width, s.depth, radius),
    );
}

/**
 * @param {import('three').Scene} scene
 * @param {import('./season.js').SeasonState} season
 * @param {import('./seasonal-obstacles.js').SeasonalObstacles} obstacles
 * @param {() => void} installed
 */
export function addWinterFair(scene, season, obstacles, installed) {
    /** @type {() => void} */
    let ready;
    const initial = new Promise((resolve) => {
        ready = () => resolve(undefined);
    });
    season.subscribe((name) => {
        if (name !== 'winter') {
            ready();
            return;
        }
        /** @type {DetailPart[]} */
        const parts = [];
        let index = 0;
        /** @type {Mesh | undefined} */
        let mesh;
        /** @type {(() => void) | undefined} */
        let remove;
        function build() {
            for (const end = Math.min(index + 5, stalls.length); index < end; index++) {
                const stall = stalls[index];
                for (const [geometry, shade] of buildBody(stall)) {
                    parts.push([
                        geometry.rotateY(stall.turn).translate(stall.x, 0, stall.z),
                        shade,
                    ]);
                }
            }
            if (index < stalls.length) {
                frame = requestAnimationFrame(build);
                return;
            }
            mesh = new Mesh(detailGeometry(parts), detailMaterial);
            parts.length = 0;
            mesh.name = 'Winter fair';
            mesh.castShadow = mesh.receiveShadow = true;
            scene.add(mesh);
            remove = obstacles.add(hitsFair);
            installed();
            ready();
        }
        let frame = requestAnimationFrame(build);
        return () => {
            cancelAnimationFrame(frame);
            ready();
            remove?.();
            mesh?.removeFromParent();
            mesh?.geometry.dispose();
        };
    });
    return initial;
}
