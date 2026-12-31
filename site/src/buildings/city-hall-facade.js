import { BufferGeometry, Color, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { suboticaTime } from '../environment/subotica-time.js';
import { arch, createFacadeRelief, reliefGeometry } from '../kit/facade-relief.js';
import { masonry } from '../kit/materials.js';
import { pinnedRing, runsAlong } from '../kit/pinned-footprint.js';

/** @import { Draw, Frontage } from '../kit/facade-relief.js' */
/** @import { SceneBuildingPart } from '../types' */

export const CITY_HALL_MAIN_BLOCK = 21304032;

// Exterior edges of relation/21304032 v3 facing the Blue Fountain.
// The overlaps in frames 005–007 fix the entrance. Counts in obscured bays are estimates.
/** @type {[start: number[], end: number[], bays: number, entrance?: boolean][]} */
const frontage = [
    [[25.12, -53.66], [13.18, -45.21], 3],
    [[16.42, -35.04], [4.26, -26.13], 4],
    [[-9.61, -30.55], [-27.4, -17.57], 3, true],
    [[-23.17, -12.18], [-30.38, -6.7], 2],
    [[-27.32, -2.36], [-39.13, 5.99], 4],
    [[-47.69, 0.39], [-59.32, 8.63], 3],
];

function addStorefront(bay, width, rectangle, polygon) {
    polygon(arch(bay, 0.06, width, 2.54, 1.27), masonry.stone, 0.04);
    polygon(arch(bay, 0.1, width - 0.48, 2.49, 1.01), masonry.shadow, 0.06);
    const glazing = width - 0.76;
    rectangle(bay - glazing / 2, 0.2, glazing, 2.2, masonry.glass, 0.08);
    rectangle(bay - glazing / 2, 2.36, glazing, 0.1, masonry.wood, 0.1);
    rectangle(bay - 0.055, 0.2, 0.11, 2.22, masonry.wood, 0.1);
    rectangle(bay - glazing / 2, 0.2, glazing, 0.42, masonry.wood, 0.1);
}

function addEntrance(length, rectangle, polygon) {
    const center = length / 2;
    const balconyStart = center - 8.2;
    rectangle(balconyStart, 0.03, 16.4, 4.35, masonry.stone, 0.03);
    rectangle(balconyStart, 0.03, 16.4, 0.58, masonry.plinth, 0.04);
    for (const [offset, width] of [
        [-5.65, 3.05],
        [0, 4.3],
        [5.65, 3.05],
    ]) {
        const x = center + offset;
        polygon(arch(x, 0.59, width + 1.08, 2.64, 1.7), masonry.archStone, 0.05);
        polygon(arch(x, 0.045, width + 0.28, 2.59, 1.34), masonry.plinth, 0.07);
        polygon(arch(x, 0.045, width, 2.54, 1.23), masonry.shadow, 0.09);
        for (let bar = -width / 2 + 0.23; bar < width / 2 - 0.15; bar += 0.28) {
            rectangle(x + bar, 0.1, 0.045, 2.45, masonry.plinth, 0.11);
        }
        rectangle(x - width / 2, 2.48, width, 0.09, masonry.plinth, 0.11);
    }

    rectangle(balconyStart, 4.38, 16.4, 0.27, masonry.plinth, 0.13);
    rectangle(balconyStart, 4.65, 16.4, 0.49, masonry.stone, 0.13);
    rectangle(balconyStart, 5.14, 16.4, 0.13, masonry.trim, 0.14);
    for (let bay = balconyStart + 0.42; bay < balconyStart + 16.1; bay += 0.56) {
        rectangle(bay, 4.77, 0.19, 0.24, masonry.plinth, 0.15);
    }
    for (let bracket = balconyStart + 0.6; bracket < balconyStart + 16; bracket += 1.5) {
        rectangle(bracket, 4.15, 0.28, 0.26, masonry.trim, 0.14);
    }
}

function addUpperWindows(bay, width, entrance, rectangle, polygon) {
    const sill = entrance ? 5.65 : 4.7;
    const bank = width * (entrance ? 0.83 : 0.62);
    const panes = entrance ? 3 : 2;
    const paneWidth = bank / panes;
    const left = bay - bank / 2;
    rectangle(left - 0.15, sill, bank + 0.3, 2.5, masonry.trim, 0.03);
    rectangle(left - 0.22, sill - 0.14, bank + 0.44, 0.14, masonry.stone, 0.05);
    rectangle(left - 0.15, sill + 2.46, bank + 0.3, 0.11, masonry.copper, 0.05);
    for (let pane = 0; pane < panes; pane++) {
        const x = left + (pane + 0.5) * paneWidth;
        polygon(arch(x, sill + 0.18, paneWidth * 0.72, sill + 1.85, 0.25), masonry.glass, 0.05);
        rectangle(x - 0.035, sill + 0.18, 0.07, 1.87, masonry.wood, 0.07);
        rectangle(x - paneWidth * 0.36, sill + 1.55, paneWidth * 0.72, 0.075, masonry.wood, 0.07);
        rectangle(x - paneWidth * 0.45, 9.37, paneWidth * 0.9, 2.49, masonry.trim, 0.04);
        rectangle(x - paneWidth * 0.31, 9.54, paneWidth * 0.62, 2.17, masonry.glass, 0.06);
        rectangle(x - 0.03, 9.54, 0.06, 2.17, masonry.wood, 0.08);
    }
}

function drawFrontage(length, rectangle, polygon, bays, entrance) {
    rectangle(0.02, 0.03, length - 0.04, 1.35, masonry.plinth, 0.02);
    rectangle(0.02, 1.38, length - 0.04, 0.38, masonry.stone, 0.02);
    rectangle(0.02, 12.55, length - 0.04, 0.26, masonry.trim, 0.04);
    if (entrance) {
        addEntrance(length, rectangle, polygon);
        // Narrow lights on the piers outside the balcony, clear of its brackets.
        for (const side of [-1, 1]) {
            const x = length / 2 + side * 9.52;
            windowBank(x, 1.94, 1, rectangle, polygon);
        }
        pediment(length / 2, 5.65, rectangle, polygon);
    }

    const bayWidth = entrance ? 5.65 : (length - 0.5) / bays;
    for (let i = 0; i < bays; i++) {
        const bay = length / 2 + (i - (bays - 1) / 2) * bayWidth;
        if (!entrance) addStorefront(bay, bayWidth * 0.82, rectangle, polygon);
        addUpperWindows(bay, bayWidth, entrance, rectangle, polygon);
    }
}

// Frames 021 and 078 show three scalloped gables above the principal bays.
function pediment(center, width, rectangle, polygon) {
    for (const offset of [-1, 0, 1]) {
        const x = center + offset * width;
        const rise = offset === 0 ? 2.35 : 1.62;
        polygon(arch(x, 11.98, width, 12.63, rise), masonry.civicRoof, 0.12);
        polygon(arch(x, 12.07, width - 0.46, 12.58, rise - 0.32), masonry.civicWall, 0.14);
        const count = offset === 0 ? 3 : 1;
        for (let i = 0; i < count; i++) {
            const pane = x + (i - (count - 1) / 2) * width * 0.19;
            polygon(arch(pane, 12.1, width * 0.19, 12.47, 0.38), masonry.trim, 0.16);
            polygon(arch(pane, 12.12, width * 0.15, 12.46, 0.26), masonry.glass, 0.18);
        }
        if (!offset) oval(x, 13.66, 0.77, 0.83, masonry.civicWall, polygon);
    }
    rectangle(center - width * 1.5, 11.92, width * 3, 0.17, masonry.stone, 0.2);
}

function oval(x, y, width, height, fill, polygon) {
    for (const [scale, color, depth] of [
        [1, masonry.trim, 0.19],
        [0.72, fill, 0.21],
    ]) {
        const points = [];
        for (let i = 0; i < 16; i++) {
            const angle = (i * Math.PI) / 8;
            points.push([
                x + (scale * width * Math.cos(angle)) / 2,
                y + (scale * height * Math.sin(angle)) / 2,
            ]);
        }
        polygon(points, color, depth);
    }
}

// Park portal, stone surround, grille and oval lights in frames 039–043.
function parkPortal(x, rectangle, polygon) {
    polygon(arch(x, 0.04, 5.42, 2.63, 2.13), masonry.archStone, 0.09);
    polygon(arch(x, 0.05, 4.31, 2.58, 1.72), masonry.shadow, 0.11);
    for (let i = -7; i <= 7; i++) {
        const offset = i * 0.27;
        const top = 2.58 + 1.63 * Math.sqrt(1 - (offset / 2.1) ** 2);
        rectangle(x + offset - 0.035, 0.07, 0.07, top - 0.07, masonry.plinth, 0.13);
    }
    for (const y of [0.56, 2.38, 2.64]) rectangle(x - 2.12, y, 4.24, 0.09, masonry.plinth, 0.15);
    for (const side of [-1, 1]) {
        for (const y of [4.45, 7.28]) oval(x + side * 3.04, y, 0.97, 1.38, masonry.glass, polygon);
    }
}

// Projecting corner bay with a green canopy, frames 084–085.
function cornerBay(x, rectangle, polygon) {
    polygon(arch(x, 4.29, 3.33, 7.57, 1.54), masonry.copper, 0.13);
    rectangle(x - 1.68, 4.17, 3.36, 3.45, masonry.stone, 0.15);
    for (const offset of [-1, 0, 1]) {
        rectangle(x + offset - 0.41, 4.76, 0.82, 2.47, masonry.glass, 0.17);
        rectangle(x + offset - 0.41, 6.43, 0.82, 0.11, masonry.wood, 0.19);
    }
    rectangle(x - 1.77, 4.31, 3.54, 0.18, masonry.trim, 0.21);
}

// Frames 076–077 show straight lower lintels and arched upper lights.
function windowBank(x, width, count, rectangle, polygon) {
    const span = width * (count === 3 ? 0.78 : 0.55);
    const step = span / count;
    rectangle(x - span / 2 - 0.14, 5.02, span + 0.28, 2.41, masonry.trim, 0.05);
    rectangle(x - span / 2 - 0.24, 4.89, span + 0.48, 0.16, masonry.stone, 0.08);
    for (let i = 0; i < count; i++) {
        const pane = x - span / 2 + (i + 0.5) * step;
        const glass = step * 0.85;
        rectangle(pane - glass / 2, 5.14, glass, 2.14, masonry.glass, 0.07);
        polygon(arch(pane, 9.03, step, 10.67, 0.64), masonry.trim, 0.05);
        polygon(arch(pane, 9.16, glass, 10.67, 0.48), masonry.glass, 0.07);
        for (const y of [5.14, 9.16]) {
            rectangle(pane - 0.035, y, 0.07, 1.93, masonry.wood, 0.09);
            rectangle(pane - glass / 2, y + 1.29, glass, 0.08, masonry.wood, 0.09);
        }
    }
}

function squareDoor(x, rectangle, polygon) {
    polygon(arch(x, 0.04, 4.75, 2.34, 1.79), masonry.archStone, 0.05);
    polygon(arch(x, 0.04, 4.05, 2.34, 1.47), masonry.shadow, 0.07);
    rectangle(x - 1.87, 0.05, 3.74, 2.27, masonry.wood, 0.09);
    polygon(arch(x, 0.05, 1.74, 1.48, 0.75), masonry.trim, 0.11);
    polygon(arch(x, 0.05, 1.48, 1.48, 0.61), masonry.shadow, 0.13);
    rectangle(x - 0.045, 0.05, 0.09, 1.98, masonry.wood, 0.15);
}

// Seven glazed facets follow a half ellipse. Course offsets scale the same
// outline about the wall, closing the underside and tapering the copper cap.
function oriel(x, polygon) {
    for (let i = 0; i < 7; i++) {
        function point(t, y, scale) {
            const angle = ((i + t) * Math.PI) / 7;
            return [x - 2.05 * scale * Math.cos(angle), y, -0.01 + 1.35 * scale * Math.sin(angle)];
        }
        function strip(bottom, top, from, to, shade, left = 0, right = 1) {
            polygon(
                [
                    point(left, bottom, from),
                    point(right, bottom, from),
                    point(right, top, to),
                    point(left, top, to),
                ],
                shade,
            );
        }
        const { stone, trim, copper, glass, wood, plinth } = masonry;
        polygon([[x, 4.4, 0], point(1, 4.4, 0.45), point(0, 4.4, 0.45)], plinth);
        strip(4.4, 4.65, 0.45, 0.94, plinth);
        strip(4.65, 4.88, 0.94, 1, stone);
        strip(4.88, 4.95, 1, 0.96, plinth);
        strip(4.95, 5.2, 0.96, 1.04, trim);
        strip(5.2, 5.28, 1.04, 1, stone);
        strip(5.28, 7.8, 1, 1, stone);
        strip(5.29, 7.77, 1.02, 1.02, glass, 0.12, 0.88);
        strip(5.29, 7.77, 1.04, 1.04, wood, 0.46, 0.54);
        strip(7, 7.1, 1.06, 1.06, wood, 0.12, 0.88);
        strip(7.8, 8, 1, 1.07, trim);
        strip(8, 8.22, 1.07, 1, stone);
        strip(8.22, 8.3, 1, 1.1, copper);
        strip(8.3, 9, 1.1, 0.9, copper);
        polygon([point(0, 9, 0.9), point(1, 9, 0.9), [x, 10.5, 0]], copper);
        strip(8.3, 9, 1.12, 0.92, masonry.towerRoof, 0, 0.05);
        polygon([point(0, 9, 0.92), point(0.05, 9, 0.92), [x, 10.5, 0]], masonry.towerRoof);
    }
}

// Stations from the park return. Only the backgrounds bend at vertex 12.
// The broad shop and its three lights share one axis across that joint.
const stations = [0, 5.46, 10.05, 14.37, 20.04, 28.56, 34.27, 38.03, 42.42, 46.97, 54.83];
const charcoal = '#58575a';

/** @returns {Draw} */
function eastWall(origin) {
    return (length, rectangle, polygon) => {
        const { plinth, stone, archStone, civicWall, trim, shadow } = masonry;
        for (let i = 0; i < stations.length - 1; i++) {
            const start = stations[i] - origin;
            const end = stations[i + 1] - origin;
            const left = Math.max(0, start);
            const right = i === 9 ? length : Math.min(length, end);
            if (right <= left) continue;
            const width = end - start;
            const x = (start + end) / 2;
            const pale = i >= 3 && i <= 5;
            const corner = i === 9;
            rectangle(left, 0.03, right - left, 1.62, plinth, 0.012);
            rectangle(left, 1.65, right - left, 3, pale || corner ? archStone : charcoal, 0.012);
            rectangle(left, 4.65, right - left, 8.55, charcoal, 0.012);
            const inset = Math.max(0, start + 0.45);
            rectangle(inset, 6.55, Math.min(length, end - 0.45) - inset, 5.35, civicWall, 0.023);
            if (x < 0 || x >= length) continue;
            if (corner) {
                // Temporary closed end under the bow, independent of the shell.
                polygon(arch(x, 0.04, 5.25, 2.2, 2.15), plinth, 0.04);
                polygon(arch(x, 0.05, 4.15, 2.2, 1.6), shadow, 0.06);
                oriel(x, polygon);
                continue;
            }
            if (i === 3) {
                squareDoor(x, rectangle, polygon);
                for (let j = -6; j <= 6; j++)
                    rectangle(
                        x + j * 0.28 - 0.03,
                        2.34,
                        0.06,
                        1.43 * Math.sqrt(1 - (j / 7) ** 2),
                        plinth,
                        0.1,
                    );
            } else {
                const span = width * 0.83;
                addStorefront(x, span, rectangle, polygon);
                // Iron fanlight within the inner arch.
                for (let j = -7; j <= 7; j++) {
                    const t = j / 8;
                    rectangle(
                        x + (t * (span - 0.48)) / 2 - 0.02,
                        2.49,
                        0.04,
                        0.97 * Math.sqrt(1 - t * t),
                        masonry.wood,
                        0.08,
                    );
                }
            }
            windowBank(x, width, i === 4 ? 3 : 1, rectangle, polygon);
            if (i === 4) pediment(x, 6.64, rectangle, polygon);
            for (const side of [-1, 1]) {
                const edge = x + side * (width / 2 - 0.45);
                oval(edge, 7.68, 0.29, 0.46, civicWall, polygon);
                rectangle(edge - 0.025, 6.55, 0.05, 5.35, trim, 0.034);
                for (let j = 0; j < 44; j++) {
                    const y = 6.55 + j * 0.12;
                    polygon(
                        [
                            [edge, y],
                            [edge + 0.12, y + 0.06],
                            [edge, y + 0.12],
                        ],
                        trim,
                        0.032,
                    );
                }
            }
            for (const j of [-1, 0, 1])
                rectangle(x + j * width * 0.22 - 0.09, 4.62, 0.18, 0.27, stone, 0.06);
            if (i === 3 || i === 5) {
                const u = x + (i === 3 ? -1 : 1) * (width / 2 - 0.45);
                rectangle(u - 0.42, 4.65, 0.84, 2.1, archStone, 0.035);
                polygon(
                    [
                        [u - 0.3, 5.5],
                        [u, 5.24],
                        [u + 0.3, 5.5],
                        [u + 0.3, 6.28],
                        [u - 0.3, 6.28],
                    ],
                    stone,
                    0.048,
                );
            }
        }
    };
}

/**
 * @param {number} bays
 * @param {{ gable?: number, portal?: number, corner?: number, pale?: boolean }} [features]
 *   Bay indices of the gable, park portal, and corner bay.
 * @returns {Draw}
 */
function elevation(bays, { gable, portal, corner, pale = false } = {}) {
    return (length, rectangle, polygon) => {
        rectangle(0, 0.03, length, 4.14, masonry.plinth, 0.015);
        rectangle(0, 4.17, length, 0.16, masonry.stone, 0.025);
        rectangle(0, 12.02, length, 1.18, masonry.civicRoof, 0.03);
        rectangle(0, 11.88, length, 0.17, masonry.copper, 0.09);
        const width = length / bays;
        for (let i = 0; i < bays; i++) {
            const x = (i + 0.5) * width;
            if (pale) rectangle(x - width * 0.45, 4.34, width * 0.9, 7.54, masonry.trim, 0.022);
            if (i === portal) {
                parkPortal(x, rectangle, polygon);
            } else {
                addStorefront(x, width * 0.83, rectangle, polygon);
            }
            windowBank(x, width, i === gable ? 3 : 2, rectangle, polygon);
            if (i === corner) cornerBay(x, rectangle, polygon);
        }
        if (gable !== undefined) pediment((gable + 0.5) * width, width, rectangle, polygon);
    };
}

// The long street and square walls each have an intermediate mapped vertex.
// Continue the arcade across it and place the central gable on the longer run.
/** @type {Frontage[]} */
const elevations = [
    // Strossmayerova, frames 018–021.
    [[-59.32, 8.63], [-33.28, 43.81], elevation(8, { gable: 4, corner: 0 })],
    [[-33.28, 43.81], [-26.41, 53.1], elevation(2)],
    // Park, frames 032–038.
    [[-26.41, 53.1], [-16.11, 45.57], elevation(3, { pale: true })],
    [[-18.03, 42.93], [-5.69, 34.03], elevation(3)],
    [[-4.3, 35.78], [35.94, 6.29], elevation(9, { gable: 4, portal: 4 })],
    [[34.24, 3.87], [46.69, -4.71], elevation(3)],
    [[48.07, -2.73], [57.98, -9.77], elevation(3, { pale: true })],
    // Liberty Square, frames 076–085.
    [[57.98, -9.77], [41.82, -31.29], eastWall(0)],
    [[41.82, -31.29], [25.12, -53.66], eastWall(Math.hypot(16.16, 21.52))],
];

// North returns, frames 002, 005–007 and 009–010. The two middle
// facets of each rounded bay carry the paired lights. Keep the short
// shoulders solid and follow each bend with the plinth and cornice.
function returnBay(start, length, rectangle, polygon, panes) {
    const inset = 0.025;
    const x = start + length / 2;
    rectangle(start + inset, 0.03, length - 2 * inset, 1.35, masonry.plinth, 0.02);
    rectangle(start + inset, 1.38, length - 2 * inset, 0.38, masonry.stone, 0.02);
    rectangle(start + inset, 4.32, length - 2 * inset, 0.12, masonry.stone, 0.045);
    rectangle(start + inset, 12.55, length - 2 * inset, 0.26, masonry.trim, 0.04);
    if (!panes) return;
    if (panes === 1) {
        windowBank(x, (length - 0.62) / 0.55, 1, rectangle, polygon);
    } else {
        addStorefront(x, Math.min(3.65, length - 1.1), rectangle, polygon);
        windowBank(x, length - 0.65, panes, rectangle, polygon);
    }
}

/** @returns {Draw} */
function side(panes) {
    return (length, rectangle, polygon) => returnBay(0, length, rectangle, polygon, panes);
}

/** @type {Frontage[]} */
const northReturns = [
    [[13.18, -45.21], [16.9, -40.19], side(2)],
    [[16.9, -40.19], [15.71, -38.8], side(0)],
    [[15.71, -38.8], [15.38, -37.27], side(1)],
    [[15.38, -37.27], [15.72, -35.73], side(1)],
    [[15.72, -35.73], [16.42, -35.04], side(0)],
    [[-5.85, -24.97], [-9.61, -30.55], side(3)],
    [[-27.4, -17.57], [-23.17, -12.18], side(3)],
    [[-30.38, -6.7], [-27.32, -2.36], side(2)],
    [[-39.13, 5.99], [-39.91, 5.25], side(0)],
    [[-39.91, 5.25], [-40.9, 4.86], side(1)],
    [[-40.9, 4.86], [-42.8, 4.76], side(1)],
    [[-42.8, 4.76], [-44.24, 5.41], side(0)],
    [[-44.24, 5.41], [-47.69, 0.39], side(2)],
];

/** @param {SceneBuildingPart} part */
export function createCityHallFacade(part) {
    /** @type {Frontage[]} */
    const north = frontage.map(([start, end, bays, entrance]) => [
        start,
        end,
        (length, rectangle, polygon) => drawFrontage(length, rectangle, polygon, bays, entrance),
    ]);
    return createFacadeRelief(part, 3, 13.2, 'City Hall facades', [
        ...north,
        ...northReturns,
        ...elevations,
    ]);
}

// Frame 033 gives the order of the gallery, clock and spire. Heights below
// the mapped 76 m tip are visual estimates. Keep the footprint at the base.
// Join successive counterclockwise outlines. Stepping back toward the wall
// after narrowing the outline creates the inside faces of a recess.
function profile(polygon, outline, depth, courses, fill) {
    for (const [next, offset, shade] of courses) {
        for (let i = 0; i < outline.length; i++) {
            const j = (i + 1) % outline.length;
            polygon(
                [
                    [...outline[i], depth],
                    [...outline[j], depth],
                    [...next[j], offset],
                    [...next[i], offset],
                ],
                shade,
            );
        }
        outline = next;
        depth = offset;
    }
    polygon(outline, fill, depth);
}

function block(polygon, x, y, width, height, back, front, shade) {
    const left = x - width / 2;
    const right = x + width / 2;
    const points = [
        [left, y],
        [right, y],
        [right, y + height],
        [left, y + height],
    ];
    profile(polygon, points, back, [[points, front, shade]], shade);
    polygon(points.reverse(), shade, back);
}

function shaftBay(x, spacing, rectangle, polygon) {
    const width = spacing * 0.72;
    // The red shaft backs the openings in the projecting plaster strips.
    const frame = arch(x, 32.7, width, 36, 0.84);
    const opening = arch(x, 33, spacing * 0.42, 36, 0.52);
    profile(
        polygon,
        frame,
        0,
        [
            [frame, 0.28, masonry.stone],
            [opening, 0.28, masonry.trim],
            [opening, 0.035, masonry.wood],
        ],
        masonry.glass,
    );
    rectangle(x - 0.045, 33, 0.09, 3.45, masonry.wood, 0.07);
    rectangle(x - spacing * 0.21, 35.8, spacing * 0.42, 0.09, masonry.wood, 0.07);

    for (const side of [-1, 1]) {
        block(
            polygon,
            x + (side * (width + 0.32)) / 4,
            21,
            (width - 0.32) / 2,
            11.7,
            0,
            0.28,
            masonry.trim,
        );
    }
    let bottom = 21;
    for (const sill of [23, 26, 29, 32]) {
        block(polygon, x, bottom, 0.32, sill - bottom, 0, 0.28, masonry.trim);
        rectangle(x - 0.16, sill, 0.32, 0.48, masonry.shadow, 0.03);
        bottom = sill + 0.48;
    }
    block(polygon, x, bottom, 0.32, 32.7 - bottom, 0, 0.28, masonry.trim);
    block(polygon, x, 20.84, width + 0.12, 0.16, 0, 0.34, masonry.stone);
}

/** @type {Draw} */
function gallery(length, rectangle, polygon) {
    const bays = Math.round(length / 1.6);
    const span = length / bays;
    for (let i = 0; i < bays; i++) {
        const x = i * span;
        // Each corner post belongs to the face starting at that corner.
        block(polygon, x, 39, 0.34, 4, -0.17, 0.17, masonry.wood);
        block(polygon, x, 39, 0.46, 0.38, -0.23, 0.23, masonry.stone);
        block(polygon, x, 42.58, 0.52, 0.42, -0.26, 0.26, masonry.trim);
        for (let j = 1; j < 5; j++) {
            block(polygon, x + (span * j) / 5, 39.14, 0.07, 0.96, -0.035, 0.035, masonry.towerRoof);
        }
    }
    block(polygon, length / 2, 39, length, 0.15, -0.08, 0.08, masonry.stone);
    block(polygon, length / 2, 39.48, length, 0.07, 0.04, 0.09, masonry.copper);
    block(polygon, length / 2, 40.24, length, 0.07, -0.11, 0.11, masonry.copper);
    block(polygon, length / 2, 40.1, length, 0.14, -0.1, 0.1, masonry.trim);
}

/** @type {Draw} */
function galleryWindow(length, rectangle, polygon) {
    const x = length / 2;
    // Red arched wall projects through the lower edge of the copper hood.
    profile(
        polygon,
        arch(x, 44, 2.86, 45.1, 1.28),
        0,
        [
            [arch(x, 44, 2.86, 45.1, 1.28), 0.62, masonry.wood],
            [arch(x, 44, 2.59, 45.08, 1.12), 0.68, masonry.copper],
        ],
        masonry.civicWall,
    );
    polygon(arch(x, 44.1, 1.55, 45, 0.7), masonry.trim, 0.7);
    for (const side of [-1, 1]) {
        rectangle(x + side * 0.32 - 0.23, 44.13, 0.46, 0.8, masonry.shadow, 0.72);
    }
}

/**
 * @param {number} count
 * @returns {Draw}
 */
function ventBand(count) {
    return (length, rectangle, polygon) => {
        const span = length / count;
        for (let row = 0; row < 3; row++) {
            const base = 47.2 + row * 0.57;
            rectangle(0, base, length, 0.07, masonry.wood, 0.06);
            for (let i = 0; i < count; i++) {
                const x = (i + 0.5) * span;
                polygon(arch(x, base + 0.1, span * 0.79, base + 0.18, 0.31), masonry.shadow, 0.035);
            }
        }
    };
}

function radial(polygon, x, turn, start, end, width, depth) {
    const angle = turn * Math.PI * 2;
    const sin = Math.sin(angle),
        cos = Math.cos(angle);
    const point = (r, w) => [x + r * sin + w * cos, 51 + r * cos - w * sin];
    polygon(
        [point(start, -width), point(start, width), point(end, width), point(end, -width)],
        masonry.shadow,
        depth,
    );
}

/** @type {Draw} */
function clockFace(length, rectangle, polygon) {
    const x = length / 2;
    const circle = (radius) =>
        Array.from({ length: 32 }, (_, i) => {
            const angle = (i * Math.PI) / 16;
            return [x + radius * Math.cos(angle), 51 + radius * Math.sin(angle)];
        });
    profile(
        polygon,
        circle(1.96),
        0,
        [
            [circle(1.88), 0.22, masonry.shadow],
            [circle(1.72), 0.32, masonry.copper],
            [circle(1.52), 0.32, masonry.trim],
            [circle(1.48), 0.19, masonry.wood],
        ],
        masonry.archStone,
    );
    for (let i = 0; i < 12; i++) {
        const major = i % 3 === 0;
        radial(polygon, x, i / 12, major ? 1.07 : 1.16, 1.39, major ? 0.085 : 0.055, 0.22);
    }
    polygon(circle(0.13), masonry.copper, 0.31);
}

/**
 * @param {SceneBuildingPart} part
 * @param {((update: (date: Date) => void) => void)} [registerClock]
 */
export function createTowerGeometry(part, registerClock) {
    const ring = pinnedRing(part, {
        type: 'relation',
        id: 21304031,
        version: 1,
        height: { value: 76 },
    });
    if (!ring) return null;
    const anchors = [
        [-5.85, -24.97],
        [-0.11, -17.2],
        [7, -22.42],
        [4.26, -26.13],
        [1.27, -30.18],
    ];
    if (ring.length !== anchors.length + 1 || !runsAlong(ring, anchors)) return null;
    // The fourth point subdivides a straight side of the shaft.
    const corners = [ring[0], ring[1], ring[2], ring[4]];

    /** @type {Frontage[]} */
    const faces = corners.map((start, index) => {
        const end = corners[(index + 1) % corners.length];
        return [
            start,
            end,
            (length, rectangle, polygon) => {
                const center = length / 2;
                rectangle(0, 0, length, 38, masonry.civicWall, 0);
                if (index === 3) {
                    rectangle(0, 0, length, 4.1, masonry.plinth, 0.02);
                    for (const x of [0.42, length - 0.42]) {
                        block(polygon, x, 0, 0.72, 4.1, 0, 0.16, masonry.stone);
                        block(polygon, x, 4.1, 0.56, 8.7, 0, 0.12, masonry.civicWall);
                    }
                    block(polygon, center, 4.1, length, 0.22, 0, 0.24, masonry.stone);
                    block(polygon, center, 12.8, length, 0.4, 0, 0.28, masonry.trim);
                    addStorefront(center, 4.12, rectangle, polygon);
                    // Stone courses, glazed fanlight and a copper drip edge above the shop.
                    for (const side of [-1, 1]) {
                        for (let y = 0.68; y < 4.1; y += 0.68) {
                            rectangle(
                                center + side * 2.92 - 0.85,
                                y,
                                1.7,
                                0.035,
                                masonry.stone,
                                0.05,
                            );
                        }
                    }
                    polygon(arch(center, 2.47, 3.32, 2.49, 0.87), masonry.glass, 0.08);
                    for (const offset of [-0.82, 0, 0.82]) {
                        rectangle(
                            center + offset - 0.04,
                            2.47,
                            0.08,
                            offset ? 0.74 : 0.89,
                            masonry.wood,
                            0.1,
                        );
                    }
                    block(polygon, center, 4.32, length, 0.09, 0, 0.27, masonry.copper);
                    windowBank(center, 6.5, 3, rectangle, polygon);
                }
                if (index === 2) {
                    // The wing hides the first part up to the split at ring[3].
                    const join = Math.hypot(ring[3][0] - start[0], ring[3][1] - start[1]);
                    returnBay(join, length - join, rectangle, polygon, 2);
                }
                // Small stair lights below the four tall strips. The rear roof
                // rises to 20 m, so only the outer ends of the sides are clear.
                if (index !== 1) {
                    const bay = index === 3 ? center : index === 2 ? length - 2.45 : 2.45;
                    for (const offset of [-0.62, 0.62]) {
                        const x = bay + offset;
                        rectangle(x - 0.39, 18.04, 0.78, 1.22, masonry.stone, 0.035);
                        rectangle(x - 0.29, 18.15, 0.58, 1, masonry.glass, 0.055);
                        rectangle(x - 0.03, 18.15, 0.06, 1, masonry.wood, 0.07);
                    }
                }
                const spacing = length / 4.8;
                for (const offset of [-1.5, -0.5, 0.5, 1.5]) {
                    shaftBay(center + offset * spacing, spacing, rectangle, polygon);
                }
            },
        ];
    });

    // Each course ends at a height and a fraction of the mapped shaft width.
    // Equal heights form horizontal ledges. See docs/CITY_HALL_MODEL.md.
    /** @type {[height: number, scale: number, shade: string][]} */
    const courses = [
        [38, 1.05, masonry.stone],
        [38.18, 1.05, masonry.trim],
        [38.55, 1.13, masonry.stone],
        [38.55, 1.16, masonry.shadow],
        [38.86, 1.16, masonry.trim],
        [39, 1.16, masonry.stone],
        [39, 0.66, masonry.plinth],
        [43, 0.66, masonry.civicWall],
        [43, 1.19, masonry.wood],
        [43.14, 1.19, masonry.shadow],
        [43.27, 1.08, masonry.wood],
        [43.6, 0.94, masonry.wood],
        [44, 0.83, masonry.wood],
        [45.18, 0.83, masonry.civicWall],
        [45.18, 0.95, masonry.shadow],
        [45.32, 0.95, masonry.copper],
        [45.6, 0.91, masonry.copper],
        [46.43, 0.89, masonry.copper],
        [46.72, 0.87, masonry.copper],
        [46.95, 0.82, masonry.copper],
        [47.2, 0.75, masonry.copper],
        [48.91, 0.75, '#534d41'],
        [48.91, 0.84, masonry.shadow],
        [49.05, 0.84, masonry.copper],
        [49.42, 0.79, masonry.copper],
        [49.88, 0.77, masonry.copper],
        [51.65, 0.77, masonry.copper],
        // The clock shoulders flow directly into the taper of the copper spire.
        [52.25, 0.76, masonry.copper],
        [52.75, 0.735, masonry.copper],
        [53.1, 0.7, masonry.copper],
        [53.4, 0.655, masonry.copper],
        [53.7, 0.6, masonry.copper],
        [54, 0.55, masonry.copper],
        [54.3, 0.51, masonry.copper],
        [54.6, 0.477, masonry.copper],
        [54.9, 0.451, masonry.copper],
        [55.2, 0.431, masonry.copper],
        [55.6, 0.412, masonry.copper],
        [56, 0.398, masonry.copper],
        [56.6, 0.382, masonry.copper],
        [57.4, 0.363, masonry.copper],
        [59, 0.328, masonry.copper],
        [62, 0.264, masonry.copper],
        [66, 0.18, masonry.copper],
        [66.35, 0.2, masonry.wood],
        [67, 0.12, masonry.shadow],
        [71, 0.035, masonry.shadow],
        [71.4, 0.08, masonry.wood],
        [71.8, 0.035, masonry.wood],
        [72, 0.025, masonry.shadow],
    ];
    const positions = [];
    const colors = [];
    const color = new Color();
    const centerX = (corners[0][0] + corners[2][0]) / 2;
    const centerZ = (corners[0][1] + corners[2][1]) / 2;
    // Clip each corner over the projecting stone cornice. Even edges follow
    // the four shaft walls and odd edges are the narrower diagonal faces.
    function ringAt(height, scale) {
        const cut = Math.min(0.2, Math.max(0, height - 38) * 0.2);
        return corners.flatMap(([x, z], i) => {
            const [u, v] = corners[(i + 1) % 4];
            return [cut, 1 - cut].map((t) => [
                centerX + (x + (u - x) * t - centerX) * scale,
                height,
                centerZ + (z + (v - z) * t - centerZ) * scale,
            ]);
        });
    }
    let lower = ringAt(38, 1);
    for (const [height, scale, shade] of courses) {
        const upper = ringAt(height, scale);
        color.set(shade);
        for (let i = 0; i < upper.length; i++) {
            const next = (i + 1) % upper.length;
            // At the square base the short sides collapse to a single point.
            if (i % 2 === 0 || lower[i][1] > 38)
                positions.push(...lower[i], ...lower[next], ...upper[next]);
            if (i % 2 === 0 || height > 38)
                positions.push(...lower[i], ...upper[next], ...upper[i]);
        }
        while (colors.length < positions.length) colors.push(color.r, color.g, color.b);
        lower = upper;
    }

    /** @type {Frontage[]} */
    const hands = [];
    let time = suboticaTime(new Date());
    /** @type {Draw} */
    function drawHands(length, rectangle, polygon) {
        radial(polygon, length / 2, (time.hour + time.minute / 60) / 12, -0.14, 0.82, 0.085, 0.25);
        radial(polygon, length / 2, time.minute / 60, -0.17, 1.09, 0.055, 0.28);
    }
    for (const [scale, broad, narrow] of /** @type {[number, Draw, Draw?][]} */ ([
        [1.08, gallery, gallery],
        [0.83, galleryWindow],
        [0.75, ventBand(3), ventBand(2)],
        [0.77, clockFace],
    ])) {
        const outline = ringAt(39, scale).map(([x, , z]) => [x, z]);
        outline.forEach((start, i) => {
            const draw = i % 2 === 0 ? broad : narrow;
            const end = outline[(i + 1) % outline.length];
            if (draw) faces.push([start, end, draw]);
            if (draw === clockFace) hands.push([start, end, drawHands]);
        });
    }
    const axis = [corners[3], corners[0]].map(([x, z], i) => [
        (x + corners[2 - i][0]) / 2,
        (z + corners[2 - i][1]) / 2,
    ]);
    faces.push([
        axis[0],
        axis[1],
        (length, rectangle, polygon) => {
            const half = length / 2;
            block(polygon, half, 71.9, 0.23, 4.1, -0.135, 0.135, masonry.shadow);
            block(polygon, half, 74.3, 2, 0.18, -0.105, 0.105, masonry.shadow);
        },
    ]);
    const spire = new BufferGeometry();
    spire.setAttribute('position', new Float32BufferAttribute(positions, 3));
    spire.setAttribute('color', new Float32BufferAttribute(colors, 3));
    spire.computeVertexNormals();
    // Keep the hands in the tower draw. Only the last 48 vertices move each minute.
    const tower = mergeGeometries([reliefGeometry(faces), spire, reliefGeometry(hands)]);
    registerClock?.((date) => {
        time = suboticaTime(date);
        const vertices = reliefGeometry(hands).attributes.position.array;
        const position = /** @type {Float32BufferAttribute} */ (tower.attributes.position);
        const offset = position.array.length - vertices.length;
        position.array.set(vertices, offset);
        position.clearUpdateRanges();
        position.addUpdateRange(offset, vertices.length);
        position.needsUpdate = true;
    });
    // Sample the neutral swatch of the shared roof material on all metalwork.
    const plain = new Float32Array(tower.attributes.position.count * 2).fill(0.5);
    tower.setAttribute('uv', new Float32BufferAttribute(plain, 2));
    return tower;
}
