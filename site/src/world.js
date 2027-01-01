import { arcadeAccess, courtyardGates, hiddenYard } from './buildings/street-rows.js';
import { createTheatre, theatreAccess } from './buildings/theatre.js';
import { createCityHallRoof } from './buildings/city-hall-roof.js';
import { streetWindows } from './kit/facade-relief.js';
import {
    BufferGeometry,
    Color,
    ExtrudeGeometry,
    Float32BufferAttribute,
    LineBasicMaterial,
    LineLoop,
    Mesh,
    MeshLambertMaterial,
    MeshStandardMaterial,
    Path,
    PlaneGeometry,
    Scene,
    Shape,
    ShapeGeometry,
    Vector2,
    Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
    CITY_HALL_MAIN_BLOCK,
    createCityHallFacade,
    createTowerGeometry,
} from './buildings/city-hall-facade.js';
import { createLandmarkFacade } from './buildings/landmark-facades.js';
import { squareEdges } from './environment/fountain-square.js';
import { addFountains } from './environment/fountains.js';
import {
    applyFinishes,
    facadeMaterial,
    createCityHallMaterial,
    createSurfaceMaterials,
    masonry,
} from './kit/materials.js';
import { splitIntoCells } from './kit/split-cells.js';
import { addStreetFurniture } from './environment/street-furniture.js';

export const CITY_HALL = 1180039;
const CITY_HALL_TOWER = 21304031;
export const EYE_HEIGHT = 1.65;
// Side of the squares the surrounding buildings are drawn in, in metres.
// Smaller cells add draw calls without saving more GPU time (docs/PERFORMANCE.md).
const CONTEXT_CELL = 50;

export function polygons(geometry) {
    return geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
}

function points(ring) {
    // Shape Y maps to world -Z after rotating the extrusion onto the ground.
    return ring.slice(0, -1).map(([east, south]) => new Vector2(east, -south));
}

function makeShapes(geometry) {
    return polygons(geometry).map(([outline, ...holes]) => {
        const shape = new Shape(points(outline));
        shape.holes = holes.map((ring) => new Path(points(ring)));
        return shape;
    });
}

function buildingGeometry(building, height = building.height_m.value) {
    const geometry = new ExtrudeGeometry(makeShapes(building.geometry), {
        depth: height,
        bevelEnabled: false,
    });
    geometry.rotateX(-Math.PI / 2);
    return geometry;
}

/**
 * @param {HTMLImageElement} [arms]
 * @param {((update: (date: Date) => void) => void)} [registerClock]
 * @param {import('./environment/season.js').SeasonState} [season]
 * @param {import('./environment/seasonal-obstacles.js').SeasonalObstacles} [obstacles]
 * @param {typeof import("./environment/winter-decorations.js").addWinterDecorations} [addWinterDecorations]
 */
export function createWorld(
    data,
    arms = undefined,
    registerClock = undefined,
    season = undefined,
    obstacles = undefined,
    addWinterDecorations = undefined,
) {
    const scene = new Scene();

    // Smaller triangles keep the base plane below paving and grass at grazing angles.
    const ground = new Mesh(
        new PlaneGeometry(1100, 1100, 44, 44),
        new MeshLambertMaterial({ color: 0xa7a58e }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.02;
    // Draw after opaque streets and buildings, before the sky (order 1).
    // Depth testing then skips snow and lighting on the ground they hide.
    ground.renderOrder = 0.5;
    ground.userData.surface = 'ground';
    /** @type {Set<import('three').Object3D>} */
    const flatSurfaces = new Set([ground]);
    scene.add(ground);

    const surfaceMaterial = createSurfaceMaterials();
    for (const surface of data.surfaces) {
        const shapes = makeShapes(surface.geometry);
        if (['seat', 'planter'].includes(surface.kind)) {
            scene.add(squareEdges(surface.kind, shapes));
            continue;
        }
        if (surface.kind === 'fountain') {
            addFountains(scene, surface, shapes, surfaceMaterial, season, obstacles);
            continue;
        }
        const geometry = new ShapeGeometry(shapes);
        geometry.rotateX(-Math.PI / 2);
        const paving = new Mesh(geometry, surfaceMaterial(surface));
        paving.userData.surface = surface.kind;
        flatSurfaces.add(paving);
        scene.add(paving);
    }
    addStreetFurniture(scene, data);
    addWinterDecorations?.(scene, season, obstacles);

    const contextColors = [new Color(0x777e71), new Color(0x9a9e8e)];
    const hallWall = new MeshStandardMaterial({ color: masonry.civicWall, roughness: 0.88 });
    const hallRoof = new MeshStandardMaterial({ color: masonry.civicRoof, roughness: 0.53 });
    const hallMaterials = [hallRoof, hallWall];
    const towerMaterials = [
        new MeshStandardMaterial({ color: masonry.towerRoof, roughness: 0.45, metalness: 0.72 }),
        hallWall,
    ];
    const replacedParents = new Set(data.building_parts.map((part) => part.parent));
    const contextGeometries = [];
    const gate = courtyardGates(data);
    if (gate) contextGeometries.push(gate.geometry());
    const blocked = createCollisionCheck(data, { frontage: true });

    for (const building of data.buildings) {
        if (hiddenYard(building)) continue;
        if (replacedParents.has(`${building.osm_type}/${building.osm_id}`)) continue;
        const theatre = createTheatre(building);
        if (theatre) {
            scene.add(theatre);
            if (theatre.forecourt) {
                const paving = new Mesh(
                    theatre.forecourt,
                    surfaceMaterial({ kind: 'plaza', material: 'stone' }),
                );
                paving.userData.surface = 'plaza';
                flatSurfaces.add(paving);
                scene.add(paving);
            }
            continue;
        }
        const landmark = createLandmarkFacade(building);
        const buildingColors = landmark
            ? landmark.palette.map((shade) => new Color(shade))
            : contextColors;
        if (landmark?.mesh) scene.add(landmark.mesh);
        if (landmark?.geometry) contextGeometries.push(landmark.geometry);
        if (!landmark) {
            const windows = streetWindows(building, blocked);
            if (windows) contextGeometries.push(windows);
        }
        const lift = landmark?.lift ?? 0;
        const geometry = buildingGeometry(
            building,
            (landmark?.wallHeight ?? building.height_m.value) - lift,
        );
        if (lift) geometry.translate(0, lift, 0);
        // Context walls and window relief share only positions, normals and vertex colors.
        delete geometry.attributes.uv;
        const colors = new Float32Array(geometry.getAttribute('position').count * 3);
        for (const { start, count, materialIndex } of geometry.groups) {
            const color = buildingColors[materialIndex ?? 0];
            for (let vertex = start; vertex < start + count; vertex++) {
                color.toArray(colors, vertex * 3);
            }
        }
        geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
        contextGeometries.push(geometry);
    }
    if (contextGeometries.length) {
        const merged = mergeGeometries(contextGeometries);
        for (const geometry of splitIntoCells(merged, CONTEXT_CELL)) {
            scene.add(new Mesh(geometry, facadeMaterial));
        }
    }
    const cityHallMaterial = createCityHallMaterial();
    cityHallMaterial.userData.snowMosaic = true;
    for (const part of data.building_parts) {
        const materials = part.osm_id === CITY_HALL_TOWER ? towerMaterials : hallMaterials;
        const tower = createTowerGeometry(part, registerClock);
        const mesh = tower
            ? new Mesh(tower, cityHallMaterial)
            : new Mesh(buildingGeometry(part), materials);
        mesh.name = `${part.osm_type}/${part.osm_id}`;
        scene.add(mesh);
        if (part.osm_type === 'relation' && part.osm_id === CITY_HALL_MAIN_BLOCK) {
            const facade = createCityHallFacade(part);
            if (facade) scene.add(facade);
            const roof = createCityHallRoof(part, cityHallMaterial, arms);
            if (roof) scene.add(roof);
        }
    }
    scene.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        if (object.material === facadeMaterial || object.material === cityHallMaterial) {
            applyFinishes(object.geometry);
        }
        // Flat ground and paving need no depth pass.
        object.castShadow = !flatSurfaces.has(object);
        object.receiveShadow = true;
    });
    return scene;
}

export function studyOutline(bounds) {
    const [west, north, east, south] = bounds;
    const corners = [
        [west, north],
        [east, north],
        [east, south],
        [west, south],
    ];
    const geometry = new BufferGeometry().setFromPoints(
        corners.map(([x, z]) => new Vector3(x, 0.03, z)),
    );
    return new LineLoop(geometry, new LineBasicMaterial({ color: 0xf4efd9 }));
}

function containsPoint(ring, x, z) {
    let inside = false;
    for (let i = 1; i < ring.length; i++) {
        const [ax, az] = ring[i - 1];
        const [bx, bz] = ring[i];
        if (az > z !== bz > z && x < ax + ((bx - ax) * (z - az)) / (bz - az)) {
            inside = !inside;
        }
    }
    return inside;
}

export function createCollisionCheck(data, { frontage = false } = {}) {
    const [west, north, east, south] = data.bounds;
    const radius = data.player_radius_m;
    const walkable = polygons(frontage ? data.street_frontage : data.walkable);
    const underPortico = !frontage && theatreAccess(data);
    const underArcade = !frontage && arcadeAccess(data);
    const gate = courtyardGates(data);

    return (x, z) => {
        if (x < west + radius || x > east - radius || z < north + radius || z > south - radius) {
            return true;
        }
        if (gate?.blocks(x, z)) return true;
        if (underPortico) {
            const accessible = underPortico(x, z);
            if (accessible !== null) return !accessible;
        }
        if (underArcade && underArcade(x, z)) return false;
        return !walkable.some(
            ([outline, ...holes]) =>
                containsPoint(outline, x, z) && !holes.some((ring) => containsPoint(ring, x, z)),
        );
    };
}

export function movePlayer(position, dx, dz, blocked) {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.15));
    dx /= steps;
    dz /= steps;
    for (let step = 0; step < steps; step++) {
        if (!blocked(position.x + dx, position.z)) position.x += dx;
        if (!blocked(position.x, position.z + dz)) position.z += dz;
    }
}

/** @param {Parameters<typeof import('./environment/winter-fair.js').addWinterFair>} args */
export async function loadWinterFair(...args) {
    try {
        const { addWinterFair } = await import('./environment/winter-fair.js');
        await addWinterFair(...args);
    } catch (error) {
        console.warn('Winter fair unavailable, continuing without.', error);
    }
}
