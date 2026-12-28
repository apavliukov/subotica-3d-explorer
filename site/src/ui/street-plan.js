/** @import { PolygonGeometry } from '../types' */

/** @param {{ geometry: PolygonGeometry }[]} features */
function outline(features) {
    return features
        .flatMap(({ geometry }) => geometry.coordinates)
        .map((ring) => `M${ring.map(([x, z]) => `${x} ${z}`).join('L')}Z`)
        .join('');
}

/** @param {SVGSVGElement} map */
export async function loadStreetPlan(map) {
    const response = await fetch(new URL('scene.json', document.baseURI));
    if (!response.ok) throw new Error(`scene.json: HTTP ${response.status}`);
    const scene = await response.json();
    map.querySelector('#houses')?.setAttribute('d', outline(scene.buildings));
    map.querySelector('#basins')?.setAttribute(
        'd',
        outline(scene.surfaces.filter((surface) => surface.kind === 'fountain')),
    );
    return scene;
}
