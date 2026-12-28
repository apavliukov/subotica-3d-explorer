import { hiddenYard, passagePlan } from '../buildings/street-rows.js';
import { CITY_HALL, polygons } from '../world.js';

// The plan of the sound and places pages, in metres east and south. Keep each
// polygon with its own holes so overlaps between buildings stay filled.
const land = '#fffdf8';
const colors = {
    plaza: '#f5f0e5',
    path: '#ebe6d9',
    road: '#dedcd5',
    cycleway: '#e4cec0',
    grass: '#cedebc',
    planter: '#adbf97',
    seat: '#bd976e',
    fountain: '#3984aa',
};

export function streetPlan(data) {
    const [west, north, east, south] = data.bounds;
    const width = east - west;
    const height = south - north;
    const paths = [{ d: `M${west} ${north}h${width}v${height}h${-width}Z`, fill: land }];
    function add(geometry, fill) {
        for (const rings of polygons(geometry)) {
            const d = rings
                .map((ring) => `M${ring.map(([x, z]) => `${x} ${z}`).join('L')}Z`)
                .join('');
            paths.push({ d, fill });
        }
    }
    for (const surface of data.surfaces) add(surface.geometry, colors[surface.kind] ?? land);
    for (const building of data.buildings) {
        if (!hiddenYard(building))
            add(building.geometry, building.osm_id === CITY_HALL ? '#ac603d' : '#d2c7b2');
    }
    const passage = passagePlan(data);
    if (passage) add({ type: 'Polygon', coordinates: [passage] }, land);
    return { west, north, width, height, paths };
}

/** @param {SVGSVGElement} map */
export function drawStreetPlan(map, plan) {
    const { west, north, width, height, paths } = plan;
    map.setAttribute('viewBox', `${west} ${north} ${width} ${height}`);
    const base = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    base.setAttribute('fill-rule', 'evenodd');
    base.setAttribute('pointer-events', 'none');
    for (const { d, fill } of paths) {
        const path = document.createElementNS(base.namespaceURI, 'path');
        path.setAttribute('d', d);
        path.setAttribute('fill', fill);
        base.append(path);
    }
    map.prepend(base);
}

/** @param {SVGSVGElement} map */
export async function loadStreetPlan(map) {
    const response = await fetch(new URL('scene.json', document.baseURI));
    if (!response.ok) throw new Error(`scene.json: HTTP ${response.status}`);
    const scene = await response.json();
    drawStreetPlan(map, streetPlan(scene));
    return scene;
}
