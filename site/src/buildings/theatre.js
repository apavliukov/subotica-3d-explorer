import { Mesh, Shape, ShapeGeometry, Vector2 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { detailGeometry, detailMaterial, taperedRod } from '../kit/detail-mesh.js';
import { arch, reliefGeometry } from '../kit/facade-relief.js';
import { masonry } from '../kit/materials.js';
import { pinnedRing, sameRing } from '../kit/pinned-footprint.js';

/** @import { BufferGeometry, ColorRepresentation } from 'three' */
/** @import { Draw } from '../kit/facade-relief.js' */
/** @import { SceneBuilding } from '../types' */

/**
 * The theatre mesh, with the paved forecourt for world.js to add as a surface.
 * @typedef {Mesh & { forecourt?: BufferGeometry }} TheatreMesh
 */

/** @typedef {(point: readonly number[]) => number[]} PointMap */

// docs/p3/THEATRE.md records the 2013 envelope, assumed datum and inferred roof breaks.
const square = 22.43;
const korzo = 18.3;
const eaves = 9;
// ADR 0003: visual estimate from the December 29 field views, not a survey.
// D40: ground to apex ~201 px against ~188 px across the 14.9 m cornice.
// Perspective and the assumed span leave roughly ±2 m uncertainty. D42 puts
// the pediment rise at ~60/450 of the span and the frieze at ~70/450.
const ridge = 15.9;
const cornice = 13.8;
const beam = 11.4;
const ochre = '#dfbd82';
const wood = '#c58d52';
const roof = '#8d9fa8';
const limestone = '#eee5d2';
const plaster = '#d9c5a1';
const frames = '#39494e';
const porticoWidth = 14.9;
const recess = 3.2;
const wingHeight = 9.5;
const hipHeight = 10.4;
const setback = 4.65;
const columns = Array.from({ length: 6 }, (_, k) => 0.75 + (k * (porticoWidth - 1.5)) / 5);

const snapshot = [
    [97.17, -42.2],
    [106.86, -40.07],
    [106.21, -37.16],
    [120.51, -23.59],
    [138.99, -42.75],
    [133.91, -65.71],
    [113.96, -61.4],
    [113.13, -57.62],
    [101.17, -60.26],
    [97.17, -42.2],
];

// Frame 099 shows the pale glass turning along the shared G–F edge.
// The aerial view places the taller glazing farther back. Its setback
// along G–F is estimated. Both meshes must use the same junction.
function korzoReturn(g, f) {
    return g.map((v, k) => v + 0.55 * (f[k] - v));
}

/** @param {SceneBuilding} building */
export function theatreZones(building) {
    const ring = pinnedRing(building, {
        id: 77810121,
        version: 15,
        height: { value: eaves, origin: 'estimated', rule: '9 m fallback' },
    });
    if (!ring || !sameRing(ring, snapshot)) return null;

    // The colour break is estimated. Both facades follow the same D–E line.
    const [b, c, d, e, f, g, h, i, a] = ring;
    const join = d.map((v, k) => v + 0.38 * (e[k] - v));
    // Keep the square side on its original plane through the ridge.
    // Only the left roof slope extends back to meet the Korzo return.
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    /** @type {(point: readonly number[]) => number} */
    const along = ([x, z]) => ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / length;
    const t = (porticoWidth / 2 - along(g)) / (along(join) - along(g));
    const peak = g.map((v, n) => v + t * (join[n] - v));
    const k = korzoReturn(g, f);
    const fraction = along(k) / (along(k) - along(peak));
    const j = k.map((v, n) => v + fraction * (peak[n] - v));
    return {
        historic: [a, b, c, d, join, peak, j, i],
        lower: [i, j, k, g, h],
        upper: [join, e, f, k, j, peak],
    };
}

function wall(top, shade, bottom = 0) {
    return (length, rect) => rect(0, bottom, length, top - bottom, shade, 0);
}

function historicWall(length, rect, polygon) {
    rect(0, 0, length, eaves, plaster, 0);
    rect(0, 0, length, 0.47, masonry.stone, 0.035);
    rect(0, 3.85, length, 0.19, limestone, 0.06);
    rect(0, 8.22, length, 0.12, masonry.stone, 0.05);
    rect(0, 8.42, length, 0.58, limestone, 0.09);
    // Frames 100–102 show a banded base and smooth upper plaster.
    rect(0, 4.04, length, 4.18, ochre, 0.01);
    for (let y = 0.6; y < 3.85; y += 0.28) rect(0, y, length, 0.022, '#aa9475', 0.02);
    const bays = Math.round(length / 2.65);
    for (let k = 0; k < bays; k++) {
        const x = ((k + 0.5) * length) / bays;
        for (const y of [1, 4.7]) {
            const height = y === 1 ? 2 : 2.65;
            rect(x - 0.76, y - 0.13, 1.52, height + 0.26, limestone, 0.04);
            rect(x - 0.61, y, 1.22, height, masonry.glass, 0.065);
            rect(x - 0.04, y, 0.08, height, wood, 0.085);
            rect(x - 0.61, y + height * 0.7, 1.22, 0.08, wood, 0.085);
            if (y > 1)
                polygon(
                    [
                        [x - 0.92, 7.53],
                        [x + 0.92, 7.53],
                        [x, 7.92],
                    ],
                    limestone,
                    0.08,
                );
        }
    }
}

// Frame 046 shows a dark opening below the projecting pale panel courses.
function cladding(length, rect, shutter = false) {
    const sill = 9.6;
    rect(0, 0, length, square, '#d1c6af', shutter ? 0.01 : 0);
    for (let y = 1; y < sill - 0.5; y++) rect(0, y, length, 0.035, '#b9ae99', 0.02);
    if (shutter) {
        rect(length - 12, 0.06, 10.6, 9.04, frames, 0.06);
        for (let y = 0.14; y < 8.9; y += 0.32) rect(length - 11.8, y, 10.2, 0.29, '#687277', 0.08);
    }
    rect(0, sill - 0.48, length, 0.48, frames, 0.05);
    const pitch = (square - sill) / 12;
    for (let row = 0; row < 12; row++) {
        const y = sill + row * pitch;
        rect(0, y, length, pitch - 0.035, row % 3 ? limestone : '#e8dfcb', 0.1);
        for (let x = row % 2 ? 1.18 : 2.36; x < length; x += 2.36) {
            rect(x, y, 0.032, pitch, '#d5ccb9', 0.115);
        }
    }
}

function glazing(bottom, top, shade, depth = 0, trimStart = 0) {
    return (length, rect) => {
        rect(0, bottom, length, top - bottom, shade, depth);
        // Keep the existing mullion grid when clipping a run at the ridge.
        const span = length + trimStart;
        const bays = Math.ceil(span / 1.38);
        for (let k = 0; k < bays; k++) {
            const x = (k * span) / bays - trimStart;
            if (x >= 0) rect(x, bottom, 0.075, top - bottom, frames, depth + 0.04);
        }
        for (let y = top - 0.17; y > bottom; y -= 3.6) {
            rect(0, y, length, 0.12, frames, depth + 0.05);
        }
    };
}

// Frames 098–099, looking east along Korzo. The curtain wall reaches
// the pavement only at the far end, beside the Laguna frontage.
function korzoFront(length, rect, polygon) {
    const strip = 5.2;
    const width = length - strip;
    const pitch = width / 9;
    const inset = -0.32;
    glazing(eaves, korzo, '#8faeb5')(length, rect);
    glazing(0, eaves, '#8faeb5')(strip, rect);
    polygon(
        [
            [strip, 0, 0],
            [strip, 0, inset],
            [strip, eaves, inset],
            [strip, eaves, 0],
        ],
        frames,
    );
    rect(strip, 0, width, eaves, frames, inset);
    for (const [bottom, top] of [
        [0, 0.4],
        [3.7, 5],
        [7.9, eaves],
    ]) {
        rect(strip, bottom, width, top - bottom, limestone, 0);
        rect(strip, top - 0.09, width, 0.09, masonry.archStone, 0.05);
    }
    for (const [bottom, top] of [
        [0.4, 3.7],
        [5, 7.9],
    ]) {
        let start = strip;
        for (let bay = 0; bay < 9; bay++) {
            const left = strip + (bay + 0.19) * pitch;
            const right = left + 0.62 * pitch;
            rect(start, bottom, left - start, top - bottom, limestone, 0);
            rect(
                left + 0.06,
                bottom,
                right - left - 0.12,
                top - bottom - 0.06,
                masonry.glass,
                inset + 0.01,
            );
            rect(left, bottom + 0.57, right - left, 0.08, frames, inset + 0.02);
            polygon(
                [
                    [left, bottom, 0],
                    [left, bottom, inset],
                    [left, top, inset],
                    [left, top, 0],
                ],
                masonry.archStone,
            );
            polygon(
                [
                    [right, bottom, inset],
                    [right, bottom, 0],
                    [right, top, 0],
                    [right, top, inset],
                ],
                masonry.archStone,
            );
            polygon(
                [
                    [left, bottom, 0],
                    [right, bottom, 0],
                    [right, bottom, inset],
                    [left, bottom, inset],
                ],
                limestone,
            );
            polygon(
                [
                    [left, top, inset],
                    [right, top, inset],
                    [right, top, 0],
                    [left, top, 0],
                ],
                masonry.stone,
            );
            start = right;
        }
        rect(start, bottom, length - start, top - bottom, limestone, 0);
    }
}

// Stroke paths on a 4 × 6 grid, with two extra rows for accents.
// Keep the three inscriptions in the same opaque batch as the stone.
const letters = {
    Н: '0006 4046 0343',
    А: '002640 1232',
    Р: '00063645443303',
    О: '103041453616050110',
    Т: '0646 2620',
    Е: '46060040 0333',
    H: '0006 4046 0343',
    A: '002640 1232',
    P: '00063645443303',
    O: '103041453616050110',
    Д: '01163641 0141 0100 4140',
    П: '00064640',
    З: '05163645443313 334241301001',
    И: '06004640',
    Ш: '06004046 2026',
    T: '0646 2620',
    E: '46060040 0333',
    N: '00064046',
    É: '46060040 0333 1738',
    S: '453616050413334241301001',
    Z: '06460040',
    Í: '0646 2620 0040 1738',
    Á: '002640 1232 1738',
    R: '00063645443303 2340',
    D: '00062645412000',
    K: '0006 4602 1340',
    L: '060040',
    I: '0646 2620 0040',
    Š: '453616050413334241301001 082748',
};

function inscription(polygon) {
    const lines = ['НАРОДНО ПОЗОРИШТЕ', 'NÉPSZÍNHÁZ', 'NARODNO KAZALIŠTE'];
    const pitch = 0.59;
    for (const [row, line] of lines.entries()) {
        const bottom = beam + 0.14 + (2 - row) * 0.72;
        for (const [i, letter] of [...line].entries()) {
            if (letter === ' ') continue;
            const x = porticoWidth / 2 + (i - (line.length - 1) / 2) * pitch;
            for (const path of letters[letter].split(' ')) {
                for (let j = 2; j < path.length; j += 2) {
                    const a = x + (path[j - 2] - 2) * 0.095;
                    const b = bottom + path[j - 1] * 0.071;
                    const u = x + (path[j] - 2) * 0.095;
                    const v = bottom + path[j + 1] * 0.071;
                    const scale = 0.044 / Math.hypot(u - a, v - b);
                    const dx = (u - a) * scale,
                        dy = (v - b) * scale;
                    polygon(
                        [
                            [a - dx + dy, b - dy - dx],
                            [u + dx + dy, v + dy - dx],
                            [u + dx - dy, v + dy + dx],
                            [a - dx - dy, b - dy + dx],
                        ],
                        '#30272a',
                        0.1,
                    );
                }
            }
        }
    }
}

function entrance(_, rect, polygon) {
    const span = porticoWidth;
    const mid = span / 2;
    rect(0, 0, span, beam, plaster, -recess);
    rect(0, 4.4, span, beam - 4.4, ochre, 0.01 - recess);
    rect(0, 4.22, span, 0.2, limestone, 0.13 - recess);
    for (let k = 1; k < columns.length; k++) {
        const x = (columns[k - 1] + columns[k]) / 2;
        rect(x - 0.97, 0, 1.94, 3.2, limestone, 0.04 - recess);
        rect(x - 0.83, 0, 1.66, 3, wood, 0.08 - recess);
        for (const offset of [-0.72, 0.06]) {
            rect(x + offset, 0.69, 0.66, 2.18, masonry.shadow, 0.1 - recess);
            rect(x + offset, 0.12, 0.66, 0.45, '#986738', 0.1 - recess);
        }
        polygon(arch(x, 5, 1.78, 9.06, 0.89), limestone, 0.04 - recess);
        polygon(arch(x, 5.12, 1.56, 9.06, 0.78), wood, 0.07 - recess);
        polygon(arch(x, 5.23, 1.34, 9.06, 0.67), masonry.glass, 0.09 - recess);
        rect(x - 0.055, 5.2, 0.11, 4.5, wood, 0.11 - recess);
        for (const y of [6.48, 7.75, 9.02]) rect(x - 0.75, y, 1.5, 0.11, wood, 0.11 - recess);
    }
    rect(0, beam, span, cornice - beam, limestone, 0);
    inscription(polygon);
    rect(0, cornice - 0.27, span, 0.12, masonry.stone, 0.04);
    rect(0, cornice - 0.15, span, 0.15, limestone, 0.13);
    for (let x = 0.14; x < span - 0.14; x += 0.43)
        rect(x, cornice - 0.34, 0.18, 0.19, limestone, 0.1);
    polygon(
        [
            [0, cornice],
            [span, cornice],
            [mid, ridge],
        ],
        limestone,
        0,
    );
    polygon(
        [
            [0.9, cornice + 0.1],
            [span - 0.9, cornice + 0.1],
            [mid, ridge - 0.2],
        ],
        '#c6bdab',
        0.02,
    );
    polygon(
        [
            [0, beam, 0],
            [0, beam, -recess],
            [span, beam, -recess],
            [span, beam, 0],
        ],
        masonry.stone,
    );
    polygon(
        [
            [span, beam, 0],
            [span, beam, -recess],
            [span, cornice, -recess],
            [span, cornice, 0],
        ],
        limestone,
    );
}

// Two staggered crowns of folded acanthus leaves and projecting scrolls.
// Each leaf has a raised centre rib and a tip curled back over the bell.
/** @type {Draw} */
function capitals(_, rect, polygon) {
    for (const u of columns) {
        for (let i = 0; i < 8; i++) {
            const angle = (i * Math.PI) / 4;
            for (const upper of [false, true]) {
                const theta = angle + (upper ? Math.PI / 8 : 0);
                const point = (offset, radius, height) => [
                    u + radius * Math.sin(theta + offset),
                    height + (upper ? 0.39 : 0),
                    -0.61 + radius * Math.cos(theta + offset),
                ];
                const root = point(0, upper ? 0.46 : 0.4, 10.17);
                const left = point(-0.36, 0.55, 10.51);
                const right = point(0.36, 0.55, 10.51);
                const rib = point(0, 0.64, 10.56);
                const tip = point(0, 0.58, 10.81);
                polygon([root, rib, left], masonry.archStone);
                polygon([root, right, rib], limestone);
                polygon([left, rib, tip], limestone);
                polygon([rib, right, tip], '#d1c4ac');
            }
        }
        rect(u - 0.69, 11.23, 1.38, beam - 11.23, limestone, 0.06);
    }
}

// Frames 048 and 101–102. The first upper surround on the long side
// is blind. The notice case below the fourth bay is also opaque.
function wingWall(length, rect, bays) {
    rect(0, 0, length, 3.94, plaster, 0);
    rect(0, 3.94, length, wingHeight - 3.94, ochre, 0);
    rect(0, 0, length, 0.4, masonry.stone, 0.03);
    for (let y = 0.55; y < 3.9; y += 0.31) rect(0, y, length, 0.023, '#aa9475', 0.02);
    rect(0, 3.86, length, 0.16, limestone, 0.08);
    rect(0, wingHeight - 0.23, length, 0.23, limestone, 0.12);
    for (let k = 0; k < bays; k++) {
        const x = (length * (k + 0.5)) / bays;
        const door = bays === 5 && [1, 2, 4].includes(k);
        for (const upper of [false, true]) {
            const bottom = upper ? 5.1 : door ? 0.08 : 1.02;
            const top = upper ? 7.95 : 2.75;
            const height = top - bottom;
            rect(x - 0.67, bottom - 0.06, 1.34, height + 0.12, limestone, 0.04);
            rect(x - 0.78, top + 0.08, 1.56, 0.14, limestone, 0.1);
            if (upper && bays === 5 && k === 0) {
                rect(x - 0.53, bottom, 1.06, height, '#ded8c9', 0.06);
            } else if (!upper && k === 3) {
                rect(x - 0.53, bottom, 1.06, height, wood, 0.06);
                rect(x - 0.45, bottom + 0.08, 0.9, height - 0.16, plaster, 0.08);
            } else {
                rect(x - 0.55, bottom, 1.1, height, wood, 0.06);
                rect(x - 0.47, bottom + 0.08, 0.94, height - 0.16, masonry.glass, 0.08);
                rect(x - 0.035, bottom, 0.07, height, wood, 0.1);
                rect(x - 0.5, top - 0.54, 1, 0.075, wood, 0.1);
                if (!upper && door) rect(x - 0.5, bottom, 1, 0.52, wood, 0.11);
            }
        }
    }
}

function cap(ring, height) {
    const shape = new Shape(ring.map(([x, z]) => new Vector2(x, -z)));
    const geometry = new ShapeGeometry(shape);
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(0, height, 0);
    return geometry;
}

// Extend the stage frontage back to the short front bay. The mapped
// B–C–D notch lies behind this straight wall in frame 102.
/** @param {number[][]} historic */
function porticoBasis([a, b, , d, join]) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = (b[0] - a[0]) / length,
        dz = (b[1] - a[1]) / length;
    const inset = (u, depth) => [a[0] + u * dx + depth * dz, a[1] + u * dz - depth * dx];
    /** @param {readonly number[]} point */
    const inward = ([x, z]) => (x - a[0]) * dz - (z - a[1]) * dx;
    const t = (setback - inward(d)) / (inward(join) - inward(d));
    const corner = d.map((v, k) => v + t * (join[k] - v));
    return { length, dx, dz, inset, corner };
}

// Override the walk mask at the porch and the filled B–C–D notch.
// Return null elsewhere to defer to the imported mask.
/**
 * @param {{ buildings: SceneBuilding[], player_radius_m: number }} data
 * @returns {((x: number, z: number) => boolean | null) | null}
 */
export function theatreAccess(data) {
    const building = data.buildings.find((b) => b.osm_id === 77810121);
    const zones = building && theatreZones(building);
    if (!zones) return null;
    const [a, , , d, join] = zones.historic;
    const { length, dx, dz } = porticoBasis(zones.historic);
    const margin = data.player_radius_m + 0.12;
    const sideLength = Math.hypot(join[0] - d[0], join[1] - d[1]);
    return (x, z) => {
        const u = (x - a[0]) * dx + (z - a[1]) * dz;
        const v = (x - a[0]) * dz - (z - a[1]) * dx;
        if (u < -margin || v < -margin || v > setback + sideLength) return null;
        const outside =
            ((z - d[1]) * (join[0] - d[0]) - (x - d[0]) * (join[1] - d[1])) / sideLength;
        if (v >= setback - margin && outside <= margin) return false;
        if (u > length + margin || v >= setback - margin) return null;
        if (v > recess - margin && u < porticoWidth + margin) return false;
        return columns.every(
            (center) => Math.hypot(center - u, v - 0.61) > 0.57 + data.player_radius_m,
        );
    };
}

/**
 * @param {SceneBuilding} building
 * @returns {TheatreMesh | null}
 */
export function createTheatre(building) {
    if (building.osm_id === 673392490) return theatreKorzo(building);
    const zones = theatreZones(building);
    if (!zones) return null;
    const [a, b, , , join, peak, j, i] = zones.historic;
    const [, e, f, k] = zones.upper;
    const [, , , g, h] = zones.lower;
    const { dx, dz, inset, corner } = porticoBasis(zones.historic);
    /** @type {[BufferGeometry, ColorRepresentation][]} */
    const parts = [
        [cap(zones.upper, square), masonry.stone],
        [cap(zones.lower, eaves), roof],
    ];
    for (const u of columns) {
        const [x, z] = inset(u, 0.61);
        const column = (bottom, top, r1, r2) => taperedRod([x, bottom, z], [x, top, z], r1, r2, 12);
        // Two rounded mouldings above the pedestal, visible in frame 100.
        parts.push(
            [column(0, 0.22, 0.57, 0.57), masonry.stone],
            [column(0.22, 0.31, 0.51, 0.55), limestone],
            [column(0.31, 0.4, 0.55, 0.46), limestone],
            [column(0.4, 0.51, 0.46, 0.43), masonry.stone],
            [column(0.51, 0.58, 0.43, 0.5), limestone],
            [column(0.58, 0.66, 0.5, 0.48), limestone],
            [column(0.66, 10.1, 0.48, 0.39), limestone],
            [column(10.1, 10.2, 0.44, 0.44), masonry.archStone],
            [column(10.2, 11.23, 0.4, 0.58), limestone],
            [column(11.23, beam, 0.66, 0.66), limestone],
        );
        for (const side of [-1, 1]) {
            const scroll = (offset, depth) => {
                const [x, z] = inset(u + side * offset, depth);
                return [x, 11.06, z];
            };
            parts.push(
                [taperedRod(scroll(0.34, 0.38), scroll(0.48, 0.08), 0.12, 0.18, 8), limestone],
                [taperedRod(scroll(0.48, 0.1), scroll(0.48, 0.02), 0.1, 0.09, 8), masonry.stone],
            );
        }
    }

    // Clip the pediment slopes to the glazed wall.
    /** @type {PointMap} */
    const local = ([x, z]) => [
        (x - a[0]) * dx + (z - a[1]) * dz,
        (z - a[1]) * dx - (x - a[0]) * dz,
    ];
    const [start, near] = local(peak),
        [end, far] = local(join);
    const depth = (u) => near + ((far - near) * (u - start)) / (end - start);
    // Keep the column line inside the survey outline. The wing steps back
    // behind the doors before meeting the square frontage.
    const porch = inset(porticoWidth, recess);
    const inner = inset(porticoWidth, setback);
    const hip = inset(porticoWidth, setback + local(corner)[0] - porticoWidth);
    const roofJoin = inset(porticoWidth, -depth(porticoWidth));
    /** @type {Draw} */
    const wingRoof = (_, rect, polygon) => {
        /** @param {readonly number[]} point */
        const low = ([x, z]) => [x, wingHeight, z];
        /** @param {readonly number[]} point */
        const high = ([x, z]) => [x, hipHeight, z];
        polygon([low(inner), low(corner), high(hip)], roof);
        polygon([high(hip), low(corner), low(join), high(roofJoin)], roof);
    };
    const pitchedRoof = (_, rect, polygon) => {
        const mid = porticoWidth / 2;
        for (const [left, right, low, high] of [
            [0, mid, cornice, ridge],
            [mid, porticoWidth, ridge, cornice],
        ]) {
            polygon(
                [
                    [left, low, 0],
                    [right, high, 0],
                    [right, high, depth(right)],
                    [left, low, left === 0 ? local(j)[1] : depth(left)],
                ],
                roof,
            );
        }
    };
    const walls = reliefGeometry([
        [a, b, pitchedRoof],
        [a, b, entrance],
        [a, b, capitals],
        [porch, inner, (length, rect) => wingWall(length, rect, 0)],
        [inner, corner, (length, rect) => wingWall(length, rect, 1)],
        [corner, join, (length, rect) => wingWall(length, rect, 5)],
        [porch, roofJoin, wall(cornice, limestone, wingHeight)],
        [[0, 0], [1, 0], wingRoof],
        [join, e, (length, rect) => cladding(length, rect)],
        [e, f, wall(square, limestone, korzo)],
        [f, k, wall(square, limestone, korzo)],
        [g, h, historicWall],
        [h, i, historicWall],
        [i, inset(0, recess), historicWall],
        [j, inset(0, recess), wall(cornice, limestone, eaves)],
        [inset(0, recess), a, wall(cornice, limestone, beam)],
        [k, peak, glazing(eaves, square, '#52727e')],
        [
            peak,
            join,
            glazing(eaves, square, '#52727e', 0, Math.hypot(peak[0] - g[0], peak[1] - g[1])),
        ],
    ]);
    /** @type {TheatreMesh} */
    const mesh = new Mesh(mergeGeometries([detailGeometry(parts), walls]), detailMaterial);
    mesh.name = 'National Theatre';
    mesh.forecourt = cap(
        [a, b, inset(local(b)[0], setback), corner, inner, porch, inset(0, recess)],
        0,
    );
    return mesh;
}

// The Korzo glass wing occupies ref 50. G–F is shared with the stage.
function theatreKorzo(building) {
    const ring = pinnedRing(building, {
        id: 673392490,
        version: 6,
        height: { origin: 'estimated', rule: '9 m fallback', value: 9 },
    });
    if (!ring) return null;
    const outline = [
        snapshot[5],
        snapshot[4],
        [159.77, -63.95],
        [171.94, -69.22],
        [171.04, -72.6],
        snapshot[5],
    ];
    if (!sameRing(ring, outline)) return null;
    const [g, f, , lane, end] = ring;
    const geometry = reliefGeometry([
        [end, g, korzoFront],
        [g, korzoReturn(g, f), glazing(eaves, korzo, '#8faeb5')],
        // The annex extrusion already closes the two shared segments from F to the lane.
        [lane, end, glazing(0, korzo, '#8faeb5', 0.03)],
    ]);
    const mesh = new Mesh(
        mergeGeometries([detailGeometry([[cap(ring, korzo), roof]]), geometry]),
        detailMaterial,
    );
    mesh.name = 'National Theatre · Korzo';
    return mesh;
}

// Frames 046, 056 and 057. The stage frontage continues across the OSM seam.
// Only the street strip rises to the high roof. Its depth is inferred.
/** @param {SceneBuilding} building */
export function theatreAnnex(building) {
    const ring = pinnedRing(building, {
        id: 673392489,
        version: 4,
        height: { rule: '9 m fallback', value: 9 },
    });
    if (!ring) return null;
    const outline = [
        snapshot[3],
        [140.8, -3.05],
        [151.39, -12.77],
        [153.97, -11.69],
        [189.23, -32.37],
        [171.94, -69.22],
        [159.77, -63.95],
        snapshot[4],
        snapshot[3],
    ];
    if (!sameRing(ring, outline)) return null;
    const [a, b, c, d, e] = ring;
    const back = a.map((v, i) => v + (snapshot[4][i] - v) * 0.54);
    const geometry = reliefGeometry([
        [a, b, (length, rect) => cladding(length, rect, true)],
        [
            b,
            c,
            (length, rect) => {
                for (let y = 1; y < 9; y++) rect(0, y, length, 0.04, '#b9ae99', 0.03);
                glazing(9.6, square, '#496170', 0.09)(length, rect);
                rect(0, 9.1, length, 0.5, frames, 0.13);
                rect(length - 1.8, 0.05, 1.6, 3.2, frames, 0.06);
            },
        ],
        [c, back, wall(square, limestone, korzo)],
        [
            [0, 0],
            [1, 0],
            (_, rect, poly) =>
                poly(
                    [a, b, c, back].map(([x, z]) => [x, square, z]),
                    limestone,
                ),
        ],
        [
            d,
            e,
            (length, rect) => {
                rect(11, 0.05, 8, 4.5, frames, 0.06);
                for (const start of [3, 9, 20, 26]) {
                    for (const y of [6, 10, 14]) {
                        for (const x of [start, start + 2]) {
                            rect(x, y, 1.48, 2, '#bdb29d', 0.04);
                            rect(x + 0.21, y, 1.27, 1.87, frames, 0.07);
                        }
                    }
                }
            },
        ],
    ]);
    return { geometry, wallHeight: korzo, palette: [roof, limestone] };
}
