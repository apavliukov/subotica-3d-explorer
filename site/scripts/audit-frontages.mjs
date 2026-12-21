// P3.3a plan-view visibility screen. Run after the building import.
import { hiddenYard } from '../src/buildings/street-rows.js';
import scene from '../../build/import/scene.json' with { type: 'json' };
import { createLandmarkFacade } from '../src/buildings/landmark-facades.js';
import { theatreZones } from '../src/buildings/theatre.js';
import { streetWindows } from '../src/kit/facade-relief.js';
import { createFurnitureCollisionCheck } from '../src/environment/street-furniture.js';
import { createCollisionCheck, polygons } from '../src/world.js';

const blocked = createCollisionCheck(scene);
const pavementBlocked = createCollisionCheck(scene, { frontage: true });
const furniture = createFurnitureCollisionCheck(scene);
const results = new Map();
const replaced = new Set(scene.building_parts.map((part) => part.parent));
const edges = [];
const scores = new Map();
for (const building of scene.buildings) {
    const key = `${building.osm_type}/${building.osm_id}`;
    if (hiddenYard(building)) continue;
    const custom = replaced.has(key) || theatreZones(building) || createLandmarkFacade(building);
    const windows = custom
        ? 'custom'
        : streetWindows(building, pavementBlocked)
          ? 'generic'
          : 'none';
    results.set(key, { ref: building.ref, key, version: building.osm_version, windows, span: 0 });
    for (const [outline] of polygons(building.geometry)) {
        for (let i = 1; i < outline.length; i++) {
            edges.push({ key, start: outline[i - 1], end: outline[i] });
        }
    }
}

// Rasterize each segment into a 360-degree depth buffer. Only test rays
// in its angular interval, unwrapping segments across the bearing origin.
const degree = Math.PI / 180;
const rays = Array.from({ length: 360 }, (_, i) => [Math.cos(i * degree), Math.sin(i * degree)]);
function sample(x, z) {
    const depth = new Float64Array(360).fill(Infinity);
    const hits = new Array(360);
    for (const edge of edges) {
        const {
            start: [a, b],
            end: [c, d],
        } = edge;
        const dx = c - a,
            dz = d - b;
        const from = Math.atan2(b - z, a - x) / degree;
        let to = Math.atan2(d - z, c - x) / degree;
        if (to - from > 180) to -= 360;
        if (to - from < -180) to += 360;
        for (let i = Math.ceil(Math.min(from, to)); i <= Math.max(from, to); i++) {
            const index = (i + 360) % 360;
            const [u, v] = rays[index];
            const distance = ((a - x) * dz - (b - z) * dx) / (u * dz - v * dx);
            if (distance > 0 && distance < depth[index]) {
                depth[index] = distance;
                hits[index] = edge;
            }
        }
    }

    // Count consecutive rays on the same edge, including runs across 0°.
    let run = 0;
    for (let i = 0; i < 540; i++) {
        const edge = hits[i % 360];
        run = edge && edge === hits[(i + 359) % 360] ? run + 1 : 1;
        if (!edge) continue;
        const result = results.get(edge.key);
        // Prefer a view across the street to a close-up that fills the frame.
        const bearing = (i - Math.floor(run / 2)) % 360;
        const score = run * Math.min(1, depth[bearing] / 14);
        if (score > (scores.get(edge.key) ?? 0)) {
            scores.set(edge.key, score);
            Object.assign(result, {
                span: run,
                x,
                z,
                bearing,
                distance: Math.round(depth[bearing] * 10) / 10,
            });
        }
    }
}

let samples = 0;
for (let x = -148; x <= 148; x += 2) {
    for (let z = -148; z <= 148; z += 2) {
        if (blocked(x, z) || furniture(x, z)) continue;
        sample(x, z);
        samples++;
    }
}
console.log(
    JSON.stringify(
        { samples, buildings: [...results.values()].sort((a, b) => a.ref - b.ref) },
        null,
        2,
    ),
);
