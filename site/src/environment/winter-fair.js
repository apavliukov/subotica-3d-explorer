import { Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { detailGeometry, detailMaterial } from '../kit/detail-mesh.js';
import { hitsRectangle } from './collision.js';
import { buildFairBody } from './winter-fair-bodies.js';
import { fairGarlands } from './winter-fair-garlands.js';
import { stalls } from './winter-fair-layout.js';

/** @import { Stall } from './winter-fair-layout.js' */
/** @typedef {ReturnType<typeof buildFairBody>['anchors']} Anchors */

// Keep the palette and all construction detail in the lazy chunk.
const finishes = {
    14: { variant: 'grey', colours: { wall: 0xdfb77f } },
    23: { colours: { wall: 0x987452 } },
    25: { variant: 'grey', colours: { wall: 0xb68858 } },
    29: { colours: { wall: 0xd6a96c } },
};

/** @param {Stall} stall */
function footprint({ body, width, depth, x, z, turn }) {
    const cos = Math.cos(turn),
        sin = Math.sin(turn);
    function rect(w, d, across = 0, forward = 0) {
        return {
            width: w,
            depth: d,
            cos,
            sin,
            x: x + across * cos + forward * sin,
            z: z - across * sin + forward * cos,
        };
    }
    const shelf = (w, d) => rect(w, d, 0, (depth + d) / 2);
    const shell = rect(width, depth);
    switch (body) {
        case 'log':
            return [rect(width + 0.14, depth + 0.14), shelf(1.95, 0.52)];
        case 'tent':
            return [shell, shelf(width - 0.16, 0.25)];
        case 'plank':
            return [
                rect(width, depth + 0.1),
                shelf(1.7, 0.38),
                rect(0.41, 0.8, width / 2 + 0.205, depth / 2 - 0.48),
            ];
        case 'trailer':
            // Two steps follow the taper of the tow bar. The raised lid is overhead.
            return [
                rect(width, depth + 0.1),
                shelf(2.72, 0.21),
                rect(0.45, 1.36, width / 2 + 0.225),
                rect(0.7, 0.85, width / 2 + 0.8),
            ];
        default:
            return [shell];
    }
}

const footprints = stalls.flatMap(footprint);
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
 * @param {(stall: Stall, anchors: Anchors) => void} [onBody] Local XYZ, +Z towards the aisle.
 */
export function addWinterFair(scene, season, obstacles, installed, onBody) {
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
        /** @type {import('three').BufferGeometry[]} */
        const parts = [];
        const garlands = fairGarlands(scene);
        let index = 0;
        /** @type {Mesh | undefined} */
        let mesh;
        /** @type {(() => void) | undefined} */
        let remove;
        function releaseParts() {
            for (const part of parts) part.dispose();
            parts.length = 0;
        }
        function build() {
            if (index < stalls.length) {
                const stall = stalls[index++];
                const body = buildFairBody({ ...stall, ...finishes[stall.number] });
                garlands.dress(stall, body.anchors);
                onBody?.(stall, body.anchors);
                const geometry = detailGeometry(body.parts);
                parts.push(geometry.rotateY(stall.turn).translate(stall.x, 0, stall.z));
                frame = requestAnimationFrame(build);
                return;
            }
            // The strings take a frame of their own before the merge, which reports the fair.
            if (index++ === stalls.length) {
                garlands.hang();
                frame = requestAnimationFrame(build);
                return;
            }
            mesh = new Mesh(mergeGeometries(parts), detailMaterial);
            releaseParts();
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
            releaseParts();
            ready();
            remove?.();
            garlands.remove();
            mesh?.removeFromParent();
            mesh?.geometry.dispose();
        };
    });
    return initial;
}
