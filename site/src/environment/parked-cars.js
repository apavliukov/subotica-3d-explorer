import {
    BoxGeometry,
    BufferGeometry,
    CircleGeometry,
    Color,
    CylinderGeometry,
    Float32BufferAttribute,
    InstancedMesh,
    Matrix4,
    MeshBasicMaterial,
    MeshLambertMaterial,
} from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { detailGeometry, detailMaterial } from '../kit/detail-mesh.js';

/** @import { Scene } from 'three' */
/** @import { DetailPart } from '../kit/detail-mesh.js' */
/** @typedef {(x: number, z: number) => boolean} CollisionCheck */
/** @typedef {{ x: number, z: number, yaw: number, length_m: number, width_m: number }} ParkingBay */
/** @typedef {[number, number, number]} Point */

// A small five-door hatchback without a badge or a readable plate. Sizes are
// estimates for the class seen in frame 20261219_133307. The model stands on
// y = 0 and faces local +Z, like the yaw of a parking bay.
export const carLength = 3.98;
export const carWidth = 1.7;
const axles = [-1.24, 1.22];
const wheelRadius = 0.31;
const archRadius = 0.37;
const sill = 0.21;
// The widest line of the side, just above the wheel arches.
const waist = 0.69;

const tyre = '#1d1e20';
const plastic = '#2a2c2f';
const glass = '#36434b';
const alloy = '#aeb3b5';
const lamp = '#e6eaea';
const tail = '#a3211c';
const plate = '#dcdcd4';

// Which bays are taken, by position in the scene's `parking_bays`. `offset`
// moves the car along the bay, because nobody parks exactly in the middle.
/** @type {readonly { bay: number, paint: string, reverse?: boolean, offset: number }[]} */
export const parkedCars = [
    // Along City Hall.
    { bay: 3, paint: '#a5abae', offset: 0.12 },
    { bay: 5, paint: '#2b2e33', offset: -0.22 },
    { bay: 8, paint: '#d3d3cd', offset: 0.18 },
    // The two middle rows. The profiler route crosses bays 18 to 23 and 26 to 28.
    { bay: 17, paint: '#8f2a24', offset: -0.08 },
    { bay: 24, paint: '#6d7376', offset: 0.09, reverse: true },
    { bay: 30, paint: '#d3d3cd', offset: -0.12 },
    { bay: 31, paint: '#34495c', offset: 0.1, reverse: true },
    { bay: 33, paint: '#a5abae', offset: 0.04 },
    { bay: 34, paint: '#2f7078', offset: -0.1 },
    // Along the music school.
    { bay: 13, paint: '#34495c', offset: 0.15 },
];

// Half width, shoulder height and deck height from the tail to the nose.
const outline = [
    [-1.97, 0.7, 0.84, 0.87],
    [-1.9, 0.79, 0.88, 0.92],
    [-1.7, 0.835, 0.9, 0.94],
    [-0.9, 0.85, 0.9, 0.94],
    [0.8, 0.85, 0.87, 0.93],
    [1.3, 0.835, 0.82, 0.88],
    [1.72, 0.79, 0.75, 0.8],
    [1.9, 0.7, 0.67, 0.71],
    [1.97, 0.6, 0.6, 0.63],
];

/** Interpolates one column of `outline` at z. */
function outlineAt(z, column) {
    let i = 1;
    while (i < outline.length - 1 && z > outline[i][0]) i++;
    const [a, b] = [outline[i - 1], outline[i]];
    return a[column] + ((b[column] - a[column]) * (z - a[0])) / (b[0] - a[0]);
}

/** The lower edge of the side, which rises over each wheel. */
function edgeAt(z) {
    for (const axle of axles) {
        const d = Math.abs(z - axle);
        if (d <= archRadius) return wheelRadius + Math.sqrt(archRadius ** 2 - d ** 2);
    }
    return sill;
}

function stations() {
    const zs = outline.map(([z]) => z);
    for (const axle of axles)
        for (const side of [-1, 1])
            for (const d of [archRadius + 0.002, archRadius, 0.34, 0.26, 0.14, 0])
                if (d || side > 0) zs.push(axle + side * d);
    return zs.sort((a, b) => a - b);
}

/** Collects triangles on the left half and mirrors them to the right. */
function shell() {
    /** @type {number[]} */
    const positions = [];
    const triangle = (/** @type {Point[]} */ ...points) => {
        for (const point of points) positions.push(...point);
        for (const [x, y, z] of points.toReversed()) positions.push(-x, y, z);
    };
    return {
        /** Corners run counterclockwise as seen from outside. */
        quad(/** @type {Point} */ a, /** @type {Point} */ b, /** @type {Point} */ c, d) {
            triangle(a, b, c);
            triangle(a, c, d);
        },
        /** Shades round panels smoothly and keeps the folds of the body sharp. */
        geometry() {
            const geometry = new BufferGeometry();
            geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
            return toCreasedNormals(geometry, 0.55);
        },
    };
}

/** The painted panels, and the panels with their own colour. */
function bodyParts() {
    const paint = shell();
    const [lamps, tails, windows, bumpers] = [shell(), shell(), shell(), shell()];

    // Five points from the lower edge over the shoulder to the centre line.
    /** @returns {Point[]} */
    const section = (z) => {
        const [half, shoulder, deck] = [1, 2, 3].map((column) => outlineAt(z, column));
        return [
            [half - 0.02, edgeAt(z), z],
            [half, Math.min(waist, shoulder - 0.17), z],
            [half - 0.03, shoulder, z],
            [half - 0.13, deck, z],
            [0, deck + 0.02, z],
        ];
    };
    const zs = stations();
    for (let i = 1; i < zs.length; i++) {
        const [back, front] = [section(zs[i - 1]), section(zs[i])];
        const middle = (zs[i - 1] + zs[i]) / 2;
        for (let row = 0; row < 4; row++) {
            let target = paint;
            if (row === 1 && middle > 1.72) target = lamps;
            if (row === 1 && middle < -1.7) target = tails;
            target.quad(front[row], back[row], back[row + 1], front[row + 1]);
        }
    }
    // Close the nose and the tail. The lowest strip is bare plastic.
    for (const [z, out] of [
        [zs[0], -1],
        [zs[zs.length - 1], 1],
    ]) {
        const points = section(z);
        const split = /** @type {Point} */ ([points[0][0], 0.36, z]);
        const levels = [points[0], split, ...points.slice(1, 4)];
        for (let i = 1; i < levels.length; i++) {
            const [low, high] = [levels[i - 1], levels[i]];
            const target = i === 1 ? bumpers : paint;
            /** @type {Point} */
            const lowCentre = [0, low[1], z];
            /** @type {Point} */
            const highCentre = [0, i === levels.length - 1 ? points[4][1] : high[1], z];
            if (out > 0) target.quad(lowCentre, low, high, highCentre);
            else target.quad(low, lowCentre, highCentre, high);
        }
    }

    // The cabin: base and roof corners at the windscreen, then at the hatch.
    const base = 0.9;
    const roof = 1.41;
    /** @type {Point[]} */
    const [screenLow, screenHigh, hatchHigh, hatchLow] = [
        [0.74, base, 0.93],
        [0.56, roof, 0.16],
        [0.56, roof, -1.42],
        [0.74, base, -1.86],
    ];
    const crown = roof + 0.045;
    /** @type {(p: Point, y?: number) => Point} */
    const centre = ([, y, z], height = y) => [0, height, z];
    paint.quad(screenLow, hatchLow, hatchHigh, screenHigh);
    paint.quad(centre(screenLow), screenLow, screenHigh, centre(screenHigh, crown));
    paint.quad(hatchLow, centre(hatchLow), centre(hatchHigh, crown), hatchHigh);
    paint.quad(centre(screenHigh, crown), screenHigh, hatchHigh, centre(hatchHigh, crown));

    // Glass sits just proud of the cabin planes.
    const proud = 0.012;
    /** @type {(z: number, y: number) => Point} */
    const onSide = (z, y) => [0.74 - ((y - base) * 0.18) / (roof - base) + proud, y, z];
    const [low, high] = [0.96, 1.345];
    /** @type {(from: number, to: number, topFrom: number, topTo: number) => void} */
    const sideWindow = (from, to, topFrom, topTo) =>
        windows.quad(
            onSide(from, low),
            onSide(to, low),
            onSide(topTo, high),
            onSide(topFrom, high),
        );
    sideWindow(0.71, -0.24, 0.16, -0.24);
    sideWindow(-0.32, -1.12, -0.32, -1.12);
    sideWindow(-1.18, -1.62, -1.18, -1.34);
    /** @type {(foot: Point, top: Point, k: number, inset: number, out: number) => Point} */
    const onEnd = (foot, top, k, inset, out) => [
        foot[0] + (top[0] - foot[0]) * k - inset,
        foot[1] + (top[1] - foot[1]) * k + proud,
        foot[2] + (top[2] - foot[2]) * k + out * proud,
    ];
    const screen = [0.05, 0.92].map((k) => onEnd(screenLow, screenHigh, k, 0.055, 1));
    windows.quad(centre(screen[0]), screen[0], screen[1], centre(screen[1], screen[1][1] + 0.036));
    const hatch = [0.18, 0.9].map((k) => onEnd(hatchLow, hatchHigh, k, 0.08, -1));
    windows.quad(hatch[0], centre(hatch[0]), centre(hatch[1], hatch[1][1] + 0.036), hatch[1]);

    return { paint, lamps, tails, windows, bumpers };
}

function wheelParts() {
    /** @type {DetailPart[]} */
    const parts = [];
    for (const z of axles) {
        for (const side of [-1, 1]) {
            const x = side * 0.725;
            const turn = (side * Math.PI) / 2;
            parts.push([
                new CylinderGeometry(wheelRadius, wheelRadius, 0.19, 18)
                    .rotateZ(Math.PI / 2)
                    .translate(x, wheelRadius, z),
                tyre,
            ]);
            // Alternating wedges read as five spokes at the cost of a disc.
            for (let i = 0; i < 10; i++)
                parts.push([
                    new CircleGeometry(0.205, 1, (i * Math.PI) / 5, Math.PI / 5)
                        .rotateY(turn)
                        .translate(x + side * 0.103, wheelRadius, z),
                    i % 2 ? '#4b4f52' : alloy,
                ]);
        }
    }
    return parts;
}

/** Everything that keeps its colour whatever the paint. */
function fittingParts({ lamps, tails, windows, bumpers }) {
    /** @type {DetailPart[]} */
    const parts = [
        [lamps.geometry(), lamp],
        [tails.geometry(), tail],
        [windows.geometry(), glass],
        [bumpers.geometry(), plastic],
        // The floor also hides the ground behind the open wheel arches.
        [new BoxGeometry(1.2, 0.56, 3.36).translate(0, 0.47, 0), tyre],
        [new BoxGeometry(0.86, 0.1, 0.03).translate(0, 0.52, 1.975), plastic],
        ...wheelParts(),
    ];
    for (const [y, z] of [
        [0.41, 1.985],
        [0.6, -1.98],
    ])
        parts.push([new BoxGeometry(0.52, 0.11, 0.02).translate(0, y, z), plate]);
    for (const side of [-1, 1]) {
        parts.push([new BoxGeometry(0.17, 0.12, 0.09).translate(side * 0.84, 0.99, 0.64), plastic]);
        // Door seams and handles on the flat of the side.
        for (const z of [0.76, -0.28])
            parts.push([
                new BoxGeometry(0.006, 0.5, 0.014).translate(side * 0.846, 0.46, z),
                plastic,
            ]);
        for (const z of [-0.12, -1.0])
            parts.push([
                new BoxGeometry(0.02, 0.025, 0.15).translate(side * 0.842, 0.79, z),
                plastic,
            ]);
    }
    return parts;
}

export function carGeometries() {
    const { paint, ...panels } = bodyParts();
    return { paint: paint.geometry(), fittings: detailGeometry(fittingParts(panels)) };
}

/** A flat dark footprint with a soft edge, which grounds the car without sun. */
function footprint() {
    const [halfWidth, halfLength, soft] = [0.7, 1.82, 0.3];
    const positions = [];
    const colors = [];
    for (const [grow, alpha] of [
        [0, 0.55],
        [soft, 0],
    ])
        for (let corner = 0; corner < 4; corner++)
            for (const step of [0, 1, 2]) {
                const a = ((corner + step / 2) * Math.PI) / 2;
                const x = corner === 0 || corner === 3 ? halfWidth : -halfWidth;
                const z = corner < 2 ? halfLength : -halfLength;
                positions.push(x + grow * Math.cos(a), 0, z + grow * Math.sin(a));
                colors.push(0, 0, 0, alpha);
            }
    const index = [];
    for (let i = 0; i < 12; i++) {
        const next = (i + 1) % 12;
        index.push(i, next, next + 12, i, next + 12, i + 12);
        if (i > 0 && i < 11) index.push(0, next, i);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 4));
    return geometry.setIndex(index);
}

/**
 * Adds the parked cars and returns the collision check with their footprints.
 * They never move, so the cached sun shadow covers them.
 * @param {Pick<Scene, 'add'>} scene
 * @param {{ parking_bays?: ParkingBay[], player_radius_m: number }} data
 * @param {CollisionCheck} [hitsFurniture] The check to extend.
 * @returns {CollisionCheck}
 */
export function addParkedCars(scene, data, hitsFurniture = () => false) {
    const bays = data.parking_bays ?? [];
    const cars = parkedCars
        .filter(({ bay }) => bays[bay])
        .map(({ bay, paint, reverse, offset }) => {
            const { x, z, yaw } = bays[bay];
            const [sin, cos] = [Math.sin(yaw), Math.cos(yaw)];
            return {
                x: x + offset * sin,
                z: z + offset * cos,
                sin,
                cos,
                angle: yaw + (reverse ? Math.PI : 0),
                paint,
            };
        });
    if (!cars.length) return hitsFurniture;

    const { paint, fittings } = carGeometries();
    const body = new InstancedMesh(paint, new MeshLambertMaterial(), cars.length);
    body.name = 'Parked car paint';
    const fixed = new InstancedMesh(fittings, detailMaterial, cars.length);
    fixed.name = 'Parked car fittings';
    const soft = new MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        depthWrite: false,
    });
    const shade = new InstancedMesh(footprint(), soft, cars.length);
    shade.name = 'Parked car contact shadows';
    const matrix = new Matrix4();
    const color = new Color();
    for (const [i, { x, z, angle, paint }] of cars.entries()) {
        matrix.makeRotationY(angle).setPosition(x, 0, z);
        body.setMatrixAt(i, matrix);
        body.setColorAt(i, color.set(paint));
        fixed.setMatrixAt(i, matrix);
        shade.setMatrixAt(i, matrix.setPosition(x, 0.006, z));
    }
    for (const mesh of [body, fixed]) mesh.castShadow = mesh.receiveShadow = true;
    scene.add(body, fixed, shade);

    const radius = data.player_radius_m;
    return (px, pz) =>
        hitsFurniture(px, pz) ||
        cars.some(({ x, z, sin, cos }) => {
            const [dx, dz] = [px - x, pz - z];
            const across = Math.max(0, Math.abs(dx * cos - dz * sin) - carWidth / 2);
            const along = Math.max(0, Math.abs(dx * sin + dz * cos) - carLength / 2);
            return across ** 2 + along ** 2 < radius ** 2;
        });
}
