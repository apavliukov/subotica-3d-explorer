import { streetRow } from './street-rows.js';
import { theatreAnnex } from './theatre.js';
import { strosmajerova } from './strosmajerova.js';
import { westJunction } from './west-junction.js';
import { republicRow } from './republic-row.js';
import { creditBank } from './credit-bank.js';
import { gardenFrontage, gardenToilet } from './garden-frontages.js';
import { squareApartments } from './square-apartments.js';
import { korzoCorner } from './korzo-roof.js';
import { goldenLambFacade } from './golden-lamb.js';
import { hausbrandtFacade } from './hausbrandt.js';
import { vojnichFacade } from './vojnich.js';
import { entrance, roofOrnaments } from './library-ornament.js';
import { arch, archedWindow, createFacadeRelief, framedWindow } from '../kit/facade-relief.js';
import { masonry } from '../kit/materials.js';

// Visual estimates above pavement. See docs/p3/LIBRARY.md.
const eaves = 13;
const plaster = '#e4bc77';
const limestone = '#eedebd';
const slate = '#565462';

function libraryBands(length, rectangle) {
    rectangle(0, 0, length, 4.8, '#848875', 0.025);
    rectangle(0, 0, length, 0.56, '#805e50', 0.04);
    for (let y = 0.65; y < 4.8; y += 0.34) {
        rectangle(0, y, length, 0.035, masonry.wood, 0.04);
    }
    rectangle(0, 2.2, length, 0.21, limestone, 0.045);
    rectangle(0, 4.72, length, 0.28, limestone, 0.06);
    rectangle(0, 12.58, length, 0.42, limestone, 0.055);
}

function libraryRoof(length, polygon) {
    // Offsets run inward from the square. Follow the two diverging returns.
    const a = [0, eaves, 0],
        b = [length, eaves, 0];
    const c = [length + 3.23, eaves, -9],
        d = [-3.08, eaves, -9];
    const left = [3.5, 16, -4.5],
        right = [length - 3.5, 16, -4.5];
    polygon([a, b, right, left], slate);
    polygon([b, c, right], slate);
    polygon([c, d, left, right], slate);
    polygon([d, a, left], slate);
}

function libraryFront(length, rectangle, polygon) {
    const center = length / 2;
    libraryRoof(length, polygon);
    roofOrnaments(center, rectangle, polygon);
    libraryBands(length, rectangle);
    for (const x of [length * 0.15, length * 0.85]) {
        archedWindow(x, 0.09, 2.1, 2.6, 0.94, rectangle, polygon);
        archedWindow(x, 5.85, 1.94, 9.1, 1, rectangle, polygon);
        rectangle(x - 1.22, 5.67, 2.44, 0.16, limestone, 0.12);
        rectangle(x - 1.23, 10.66, 2.46, 0.16, limestone, 0.1);
        polygon(
            [
                [x - 0.3, 4.7],
                [x - 0.17, 3.6],
                [x + 0.17, 3.6],
                [x + 0.3, 4.7],
            ],
            limestone,
            0.08,
        );
    }
    for (const x of [0.18, center - 3.51, center + 2.87, length - 0.82]) {
        rectangle(x, 5, 0.64, 7.58, plaster, 0.035);
        for (let y = 5.1; y < 12.5; y += 0.35) {
            rectangle(x, y, 0.64, 0.045, limestone, 0.055);
        }
    }

    rectangle(center - 1.6, 0, 3.2, 4.7, plaster, 0.05);
    archedWindow(center, 0.08, 1.32, 2.26, 0.68, rectangle, polygon);
    for (const sign of [-1, 1]) {
        const x = center + sign * 1.41;
        rectangle(x - 0.33, 0, 0.66, 2.03, plaster, 0.12);
        framedWindow(center + sign * 1.72, 5.18, 0.83, 2.96, rectangle);
    }
    entrance(center, rectangle, polygon);
    archedWindow(center, 5.14, 1.44, 8.42, 0.73, rectangle, polygon);

    // Chamfered balcony with a visible soffit and rails returning to the wall.
    const edge = [
        [-2.77, 0.12],
        [-1.88, 1.05],
        [1.88, 1.05],
        [2.77, 0.12],
    ];
    polygon(
        edge
            .slice()
            .reverse()
            .map(([u, depth]) => [center + u, 4.7, depth]),
        limestone,
    );
    for (let i = 1; i < edge.length; i++) {
        const [a, da] = edge[i - 1],
            [b, db] = edge[i];
        function rail(y, height) {
            polygon(
                [
                    [center + a, y, da],
                    [center + b, y, db],
                    [center + b, y + height, db],
                    [center + a, y + height, da],
                ],
                limestone,
            );
        }
        rail(4.7, 0.26);
        rail(5.65, 0.12);
        const count = Math.ceil((b - a) / 0.29);
        for (let j = 0; j < count; j++) {
            const t = (j + 0.5) / count;
            rectangle(
                center + a + (b - a) * t - 0.055,
                4.96,
                0.11,
                0.69,
                limestone,
                da + (db - da) * t,
            );
        }
    }

    polygon(
        [
            [center - 3.2, 12.58],
            [center + 3.2, 12.58],
            [center, 15.6],
        ],
        plaster,
        0.07,
    );
    polygon(arch(center, 9.52, 5.72, 10, 3.32), limestone, 0.08);
    polygon(arch(center, 9.67, 5.12, 10, 2.96), plaster, 0.09);
    polygon(arch(center, 9.94, 3.98, 10.15, 2.1), limestone, 0.1);
    polygon(arch(center, 10.28, 0.92, 11.12, 0.27), masonry.wood, 0.12);
    polygon(arch(center, 14.75, 1.58, 15.72, 0.78), limestone, 0.11);
    polygon(arch(center, 14.92, 1.03, 15.64, 0.54), masonry.wood, 0.12);
}

function libraryReturn(length, rectangle, polygon) {
    libraryBands(length, rectangle);
    // Edge 7 runs back toward the square. Frame 097 shows two arches by the corner.
    for (const x of [length - 2.1, length - 5.2]) {
        archedWindow(x, 0.42, 1.8, 2.68, 0.82, rectangle, polygon);
        polygon(
            [
                [x - 0.26, 4.72],
                [x - 0.14, 3.48],
                [x + 0.14, 3.48],
                [x + 0.26, 4.72],
            ],
            limestone,
            0.12,
        );
    }

    // Frame 059 resolves the near window. Beyond the entrance only the
    // stone heads are clear enough to reproduce.
    const nearWindow = length - 8.1;
    framedWindow(nearWindow, 0.64, 1.4, 2.6, rectangle);
    for (const x of [nearWindow, 7.5, 4.8, 2.1]) {
        rectangle(x - 1, 3.36, 2, 0.19, limestone, 0.11);
        rectangle(x - 1.09, 3.55, 2.18, 0.09, masonry.archStone, 0.14);
    }
    const doorway = length - 11.2;
    polygon(arch(doorway, 0.06, 2.55, 2.95, 1.3), limestone, 0.08);
    polygon(arch(doorway, 0.06, 2.17, 2.95, 1.11), plaster, 0.11);
    rectangle(doorway - 0.74, 0.06, 1.48, 2.92, masonry.wood, 0.13);
}

function librarySide(length, rectangle, polygon) {
    libraryBands(length, rectangle);
    for (let bay = 0; bay < 7; bay++) {
        const x = ((bay + 0.5) * length) / 7;
        archedWindow(x, 0.42, 1.8, 2.68, 0.82, rectangle, polygon);
        framedWindow(x, 5.85, 1.72, 4, rectangle);
        rectangle(x - 1.15, 10.19, 2.3, 0.17, limestone, 0.1);
    }
}

const outline = [
    [131.92, 26.25],
    [142.61, 56.73],
    [153.22, 53.04],
    [151.74, 47.25],
    [147.75, 36.23],
    [152.55, 34.13],
    [156.96, 36.8],
    [162.88, 27.51],
    [144.49, 16.03],
    [131.92, 26.25],
];

export function createLandmarkFacade(building) {
    if (building.osm_id === 79584687) return gardenToilet(building);
    if (building.osm_id === 673392489) return theatreAnnex(building);
    const row =
        streetRow(building) ??
        republicRow(building) ??
        westJunction(building) ??
        strosmajerova(building);
    if (row) return row;
    if (building.osm_id === 77765203) return creditBank(building);
    if ([1180037, 79401086, 77810159].includes(building.osm_id)) return gardenFrontage(building);
    if (building.osm_id === 77810148) return squareApartments(building);
    if (building.osm_id === 77810122) return korzoCorner(building);
    if (building.osm_id === 77810099) return goldenLambFacade(building);
    if (building.osm_id === 77765210) return hausbrandtFacade(building);
    if (building.osm_type === 'relation') return vojnichFacade(building);
    if (
        building.osm_type !== 'way' ||
        building.osm_id !== 79469503 ||
        building.height_m.origin !== 'estimated' ||
        building.height_m.rule !== '9 m fallback' ||
        building.geometry.coordinates.length !== 1
    )
        return null;
    const [ring] = building.geometry.coordinates;
    if (
        ring.length !== outline.length ||
        outline.some(([x, z], i) => x !== ring[i][0] || z !== ring[i][1])
    )
        return null;
    const mesh = createFacadeRelief(building, 8, 9, 'City Library facade', [
        [outline[7], outline[8], libraryReturn],
        [outline[8], outline[0], libraryFront],
        [outline[0], outline[1], librarySide],
    ]);
    return mesh ? { mesh, palette: [slate, plaster], wallHeight: eaves } : null;
}
