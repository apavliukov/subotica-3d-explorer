import {
    BoxGeometry,
    CylinderGeometry,
    ExtrudeGeometry,
    InstancedMesh,
    Mesh,
    Path,
    QuadraticBezierCurve3,
    Shape,
    ShapeGeometry,
    ShapeUtils,
    TubeGeometry,
    Vector2,
    Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { detailGeometry, detailMaterial } from '../kit/detail-mesh.js';
import { createFountainCeramic, masonry } from '../kit/materials.js';
import { createFountainTent } from './fountain-tent.js';
import { createSeasonalObstacles } from './seasonal-obstacles.js';
import { createSeason } from './season.js';
import { createWinterNewFountain } from './winter-new-fountain.js';
import {
    createJetMaterial,
    createSplashes,
    createWaterSurfaceMaterial,
    followSky,
    jetGeometry,
    registerWater,
} from './water.js';

/** @import { DetailPart } from '../kit/detail-mesh.js' */

/** @typedef {[number, number, number]} Vec3 */
/** @typedef {[center: Vec3, radius: number]} WaterBound */

const blue = { center: [-40.82, -58.8] };
const modern = { center: [96.16, -9.37] };
const waterJet = '#a2c5cf';
const brightJet = '#cfdedb';

function flatSurface(shape, material, height = 0) {
    const mesh = new Mesh(new ShapeGeometry(shape).rotateX(-Math.PI / 2), material);
    mesh.userData.surface = 'fountain';
    mesh.position.y = height;
    return mesh;
}

/**
 * @param {Vec3} from
 * @param {Vec3} control
 * @param {Vec3} to
 * @param {number} width
 * @param {number} segments
 */
function jet(from, control, to, width, segments) {
    const path = new QuadraticBezierCurve3(
        new Vector3(...from),
        new Vector3(...control),
        new Vector3(...to),
    );
    return new TubeGeometry(path, segments, width, 5);
}

/** @param {readonly [unknown, unknown]} part Geometry and shade. */
const isStream = ([, shade]) => shade === waterJet || shade === brightJet;

// Jets and their splash rings as animated meshes.
function createStreams(name, parts, splashes, splashRadius) {
    const streams = new Mesh(jetGeometry(parts.filter(isStream)), createJetMaterial());
    streams.name = `${name} jets`;
    const rings = createSplashes(splashes, { radius: splashRadius });
    rings.name = `${name} splashes`;
    return [streams, rings];
}

/**
 * Shows the parts of one season. All parts join the scene at the start, so its
 * lights, snow and shaders know them, but only visible ones hold GPU memory.
 * @param {Mesh[]} parts
 * @param {boolean} shown
 */
function setShown(parts, shown) {
    for (const part of parts) {
        part.visible = shown;
        if (shown) continue;
        part.geometry.dispose();
        if (part instanceof InstancedMesh) part.dispose();
    }
}

/**
 * @param {import('./season.js').SeasonState} season
 * @param {Mesh[]} parts Seen only while the water runs.
 * @param {WaterBound[]} bounds
 */
function runOutsideWinter(season, parts, bounds) {
    for (const part of parts) part.userData.seasonal = true;
    season.subscribe((name) => {
        const running = name !== 'winter';
        setShown(parts, running);
        if (!running) return;
        const stops = bounds.map(([center, radius]) => registerWater(center, radius));
        return () => {
            for (const stop of stops) stop();
        };
    });
}

/**
 * @param {import('three').Scene} scene
 * @param {import('./season.js').SeasonState} season
 * @param {import('./seasonal-obstacles.js').SeasonalObstacles} obstacles
 * @param {Mesh[]} parts Seen in winter only.
 * @param {import('./seasonal-obstacles.js').Obstacle} hits
 */
function standInWinter(scene, season, obstacles, parts, hits) {
    for (const part of parts) part.userData.seasonal = true;
    scene.add(...parts);
    season.subscribe((name) => {
        const winter = name === 'winter';
        setShown(parts, winter);
        if (winter) return obstacles.add(hits);
    });
}

/**
 * Moves every edge of a closed outline inward by `width`, so the rim between
 * the two outlines is equally wide all the way round.
 * @param {Vector2[]} outline
 * @param {number} width
 */
function insetOutline(outline, width) {
    const previous = (list, i) => list[(i + list.length - 1) % list.length];
    const points = outline.filter((point, i) => !point.equals(previous(outline, i)));
    const inward = ShapeUtils.isClockWise(points) ? -width : width;
    return points.map((point, i) => {
        const before = point.clone().sub(previous(points, i)).normalize();
        const after = points[(i + 1) % points.length].clone().sub(point).normalize();
        const miter = new Vector2(-before.y - after.y, before.x + after.x);
        return miter.multiplyScalar(inward / (1 + before.dot(after))).add(point);
    });
}

function blueFountain(scene, outline, season, obstacles) {
    const [x, z] = blue.center;
    const inset = insetOutline(outline, 0.4);
    const angle = (55 * Math.PI) / 180;
    /** @type {(distance: number, y: number, offset?: number) => Vec3} */
    const along = (distance, y, offset = 0) => [
        x + distance * Math.cos(angle) - offset * Math.sin(angle),
        y,
        z + distance * Math.sin(angle) + offset * Math.cos(angle),
    ];
    const ceramic = createFountainCeramic();
    const walls = [];
    const pools = [];
    function rim(outer, inner, bottom, height) {
        const shape = new Shape(outer);
        shape.holes.push(new Path(inner));
        walls.push(
            new ExtrudeGeometry(shape, { depth: height, bevelEnabled: false })
                .rotateX(-Math.PI / 2)
                .translate(0, bottom, 0),
        );
    }
    function oval(distance, length, width) {
        return Array.from({ length: 48 }, (_, i) => {
            const turn = (i * Math.PI) / 24;
            const [east, , south] = along(
                distance + length * Math.cos(turn),
                0,
                width * Math.sin(turn),
            );
            return new Vector2(east, -south);
        });
    }
    rim(outline, inset, 0, 0.43);
    pools.push(new ShapeGeometry(new Shape(inset)).rotateX(-Math.PI / 2).translate(0, 0.23, 0));

    /** @type {DetailPart[]} */

    const parts = [];
    // Raised end bowls feed a chain of smaller spill basins toward the centre.
    // Each bowl is a circle sharing its centre with the round end of the basin.
    const bowl = 11;
    const tiers = [
        [bowl, 2.35, 2.35, 1.15],
        [7.35, 1.9, 1.35, 0.9],
        [4.65, 1.5, 1.16, 0.67],
        [2.45, 1.15, 0.9, 0.45],
    ];
    for (const side of [-1, 1]) {
        for (const [i, [distance, length, width, crest]] of tiers.entries()) {
            const inside = oval(side * distance, length - 0.16, width - 0.16);
            rim(oval(side * distance, length, width), inside, 0.21, crest - 0.21);
            pools.push(
                new ShapeGeometry(new Shape(inside))
                    .rotateX(-Math.PI / 2)
                    .translate(0, crest - 0.075, 0),
            );
            const edge = distance - length;
            const lower = tiers[i + 1]?.[3] ?? 0.31;
            for (const offset of [-0.22, 0, 0.22]) {
                parts.push([
                    jet(
                        along(side * (edge + 0.18), crest + 0.012, offset),
                        along(side * (edge - 0.14), crest + 0.03, offset),
                        along(side * (edge - 0.45), lower - 0.035, offset),
                        0.039,
                        6,
                    ),
                    waterJet,
                ]);
            }
            if (i > 0) {
                for (const offset of [-2.04, 2.04]) {
                    const shoulder = new BoxGeometry(length * 1.42, crest - 0.3, 1.28)
                        .rotateY(-angle)
                        .translate(...along(side * distance, (crest + 0.11) / 2, offset));
                    parts.push([shoulder, i % 2 ? '#606fa5' : '#535f9b']);
                }
            }
        }
        const end = side * bowl;
        parts.push([
            new CylinderGeometry(0.22, 0.28, 0.25, 10).translate(...along(end, 1.12)),
            '#425794',
        ]);
        for (const offset of [-0.14, 0.14]) {
            parts.push([
                jet(
                    along(end, 1.25, offset),
                    along(side * (bowl - 0.7), 2.38, offset * 2.1),
                    along(side * (bowl - 1.25), 1.07, offset * 3.1),
                    0.046,
                    10,
                ),
                brightJet,
            ]);
        }
    }
    for (const side of [-1, 1]) {
        for (const distance of [-0.61, 0.61]) {
            parts.push([
                jet(
                    along(distance, 0.33, side * 5.25),
                    along(distance, 3.5, side * 4.56),
                    along(distance, 0.25, side * 3.45),
                    0.038,
                    14,
                ),
                brightJet,
            ]);
        }
    }
    parts.push(
        [new CylinderGeometry(0.66, 0.49, 0.28, 12).translate(x, 0.37, z), '#3e56a1'],
        [new CylinderGeometry(0.026, 0.12, 2.82, 9).translate(x, 1.9, z), brightJet],
    );
    for (let i = 0; i < 10; i++) {
        const angle = (i * Math.PI) / 5;
        /** @type {(r: number, y: number) => Vec3} */
        const point = (r, y) => [x + r * Math.cos(angle), y, z + r * Math.sin(angle)];
        parts.push([jet(point(0.6, 0.49), point(1.0, 1.6), point(1.53, 0.25), 0.03, 10), waterJet]);
    }
    const basin = new Mesh(mergeGeometries(walls), ceramic);
    basin.name = 'Blue Fountain basin';
    const surface = createWaterSurfaceMaterial();
    const water = new Mesh(mergeGeometries(pools), surface);
    water.name = 'Blue Fountain water';
    water.onBeforeRender = (renderer, scene) => followSky(surface, scene);
    const waterworks = new Mesh(
        detailGeometry(parts.filter((part) => !isStream(part))),
        detailMaterial,
    );
    waterworks.name = 'Blue Fountain cascades';

    // Splashes where jets land: the ten radial jets and four side arcs in the
    // central pool, and the end jets in the raised bowls.
    const splashes = [];
    for (let i = 0; i < 10; i++) {
        const turn = (i * Math.PI) / 5;
        splashes.push([x + 1.53 * Math.cos(turn), 0.24, z + 1.53 * Math.sin(turn)]);
    }
    for (const side of [-1, 1]) {
        for (const distance of [-0.61, 0.61]) splashes.push(along(distance, 0.24, side * 3.45));
        splashes.push(along(side * (bowl - 1.25), 1.085));
    }
    const works = [
        basin,
        water,
        waterworks,
        ...createStreams('Blue Fountain', parts, splashes, 0.14),
    ];
    scene.add(...works);
    // The basin is 28 m long and narrow. Three spheres cover all its water; one
    // around the whole basin would also animate it well outside the view.
    runOutsideWinter(season, works, [
        [[x, 1, z], 6.6],
        [along(-10, 1), 4.2],
        [along(10, 1), 4.2],
    ]);

    const tent = createFountainTent(x, z, angle);
    standInWinter(scene, season, obstacles, [tent.mesh], tent.hits);
}

function newFountain(scene, shape, paving, season, obstacles) {
    const [x, z] = modern.center;
    const pad = flatSurface(shape, paving);
    pad.name = 'New Fountain paving';
    scene.add(pad);

    // The report gives totals and ring counts. Radii, spacing and heights are estimates.
    const rings = [
        [5, 0.53, 2.4],
        [8, 1.25, 1.85],
        [12, 2.05, 1.45],
        [16, 3.0, 1.12],
        [20, 4.07, 0.76],
        [16, 5.69, 1.45],
    ];
    const plates = [];
    const jets = [];
    const splashes = [];
    for (const [ring, [count, radius, height]] of rings.entries()) {
        const arcs = ring === rings.length - 1;
        for (let i = 0; i < count; i++) {
            const angle = ((i + 0.25 * ring) * Math.PI * 2) / count;
            /** @type {(r: number, y: number) => Vec3} */
            const point = (r, y) => [x + r * Math.cos(angle), y, z + r * Math.sin(angle)];
            plates.push([
                new CylinderGeometry(0.095, 0.102, 0.016, 10).translate(...point(radius, 0.009)),
                masonry.archStone,
            ]);
            const stream = arcs
                ? jet(
                      point(radius, 0.022),
                      point(radius - 0.66, height * 2),
                      point(radius - 1.34, 0.025),
                      0.022,
                      10,
                  )
                : new CylinderGeometry(0.011, 0.022, height, 5).translate(
                      ...point(radius, height / 2 + 0.02),
                  );
            jets.push([stream, i % 3 ? waterJet : brightJet]);
            // Upright jets fall back on their plate; the outer arcs land inside.
            splashes.push(point(arcs ? radius - 1.34 : radius, 0.03));
        }
    }
    const nozzles = new Mesh(detailGeometry(plates), detailMaterial);
    nozzles.name = 'New Fountain nozzles';
    scene.add(nozzles);
    const streams = createStreams('New Fountain', jets, splashes, 0.1);
    scene.add(...streams);
    runOutsideWinter(season, streams, [[[x, 1, z], 7]]);
    // Winter leaves the dry pad with its nozzle plates to the decorations.
    const winter = createWinterNewFountain();
    standInWinter(scene, season, obstacles, winter.meshes, winter.hits);
}

export function addFountains(
    scene,
    surface,
    shapes,
    surfaceMaterial,
    season = createSeason(),
    obstacles = createSeasonalObstacles(),
) {
    const material = surfaceMaterial(surface);
    for (const shape of shapes) {
        if (surface.sources.includes('way/470321158'))
            blueFountain(scene, shape.getPoints(), season, obstacles);
        else if (surface.sources.includes('way/1088742036'))
            newFountain(scene, shape, material, season, obstacles);
        else scene.add(flatSurface(shape, material));
    }
}
