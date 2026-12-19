import { arch, createFacadeRelief } from './facade-relief.js';
import { masonry } from './materials.js';

function framedWindow(x, bottom, width, height, rectangle) {
  rectangle(x - width / 2 - 0.13, bottom - 0.11, width + 0.26, height + 0.22, masonry.archStone, 0.05);
  rectangle(x - width / 2, bottom, width, height, masonry.glass, 0.08);
  rectangle(x, bottom, 0.07, height, masonry.wood, 0.10);
  rectangle(x - width / 2, bottom + height * 0.67, width, 0.07, masonry.wood, 0.10);
}

// Frames 048–049 show the historic side wall and the edge of the columned portico.
function theatreSide(length, rectangle) {
  rectangle(0, 0.05, length, 0.43, masonry.stone, 0.03);
  rectangle(0, 3.80, length, 0.22, masonry.archStone, 0.04);
  rectangle(0, 8.15, length, 0.32, masonry.archStone, 0.05);
  for (let bay = 0; bay < 4; bay++) {
    const x = (bay + 0.5) * length / 4;
    framedWindow(x, 1.08, 1.18, 1.93, rectangle);
    framedWindow(x, 4.72, 1.37, 2.47, rectangle);
  }
}

function theatrePortico(length, rectangle, polygon) {
  const center = length / 2;
  const left = 0.35;
  const span = length - 2 * left;
  rectangle(left, 0.19, span, 6.42, masonry.wood, 0.035);
  for (const offset of [-span * 0.28, 0, span * 0.28]) {
    const x = center + offset;
    rectangle(x - 0.64, 0.26, 1.28, 2.68, masonry.stone, 0.055);
    rectangle(x - 0.54, 0.27, 1.08, 2.54, masonry.shadow, 0.075);
    rectangle(x - 0.035, 0.27, 0.07, 2.54, masonry.wood, 0.10);
  }
  rectangle(left, 0.12, span, 0.15, masonry.plinth, 0.13);
  rectangle(left, 6.59, span, 0.62, masonry.stone, 0.14);
  polygon([[left, 7.21], [length - left, 7.21], [center, 8.91]], masonry.archStone, 0.14);
  polygon([[left + 1.06, 7.35], [length - left - 1.06, 7.35], [center, 8.54]], masonry.trim, 0.17);
  for (let column = 0; column < 6; column++) {
    const x = left + 0.59 + column * (span - 1.18) / 5;
    rectangle(x - 0.25, 0.26, 0.50, 6.22, masonry.stone, 0.16);
    rectangle(x - 0.17, 0.40, 0.23, 5.91, masonry.archStone, 0.20);
    rectangle(x - 0.34, 0.25, 0.68, 0.20, masonry.archStone, 0.22);
    rectangle(x - 0.34, 6.29, 0.68, 0.30, masonry.archStone, 0.22);
  }
}

// Frame 046 shows broad pale cladding with staggered seams and a dark lower panel.
function theatreCladding(length, rectangle) {
  rectangle(0, 0.05, length, 8.86, masonry.archStone, 0.025);
  const panel = length * 0.47;
  rectangle(length * 0.45, 0.25, panel, 3.02, masonry.glass, 0.05);
  rectangle(0, 3.45, length, 0.18, masonry.stone, 0.06);
  for (let row = 0; row < 6; row++) {
    const y = 3.76 + row * 0.84;
    rectangle(0, y, length, 0.04, masonry.stone, 0.055);
    for (let x = row % 2 ? 1.18 : 2.36; x < length - 0.04; x += 2.36) {
      rectangle(x, y + 0.04, 0.04, 0.80, masonry.stone, 0.055);
    }
  }
}

function theatreGlazedReturn(length, rectangle) {
  rectangle(0, 0.05, length, 0.43, masonry.stone, 0.035);
  rectangle(0.05, 4.14, length - 0.10, 4.72, masonry.glass, 0.035);
  for (let column = 1; column < 8; column++) {
    rectangle(column * length / 8, 4.14, 0.06, 4.72, masonry.plinth, 0.055);
  }
  rectangle(0.05, 6.48, length - 0.10, 0.07, masonry.plinth, 0.055);
}

function archedWindow(x, bottom, width, spring, rise, rectangle, polygon) {
  polygon(arch(x, bottom - 0.08, width + 0.27, spring, rise + 0.16), masonry.archStone, 0.065);
  polygon(arch(x, bottom, width, spring, rise), masonry.glass, 0.09);
  rectangle(x - width / 2, spring - 0.18, width, 0.09, masonry.wood, 0.11);
  rectangle(x - 0.035, bottom, 0.07, spring + rise - bottom, masonry.wood, 0.11);
}

// A layered silhouette suggests the carved stone figures in frames 051 and 053.
function libraryAtlas(x, rectangle, polygon) {
  polygon([[x - 0.28, 1.46], [x + 0.27, 1.46], [x + 0.70, 2.40], [x + 0.51, 2.92],
    [x + 0.24, 3.20], [x - 0.26, 3.20], [x - 0.58, 2.95], [x - 0.71, 2.44]], masonry.stone, 0.13);
  polygon([[x - 0.29, 1.67], [x + 0.31, 1.67], [x + 0.40, 2.58], [x + 0.24, 2.94],
    [x - 0.22, 2.94], [x - 0.39, 2.58]], masonry.archStone, 0.17);
  polygon([[x - 0.24, 2.78], [x + 0.23, 2.78], [x + 0.25, 3.08], [x + 0.15, 3.24],
    [x - 0.14, 3.24], [x - 0.27, 3.10]], masonry.archStone, 0.20);
  rectangle(x - 0.07, 2.88, 0.14, 0.10, masonry.trim, 0.22);
}

function libraryFront(length, rectangle, polygon) {
  const center = length / 2;
  rectangle(0, 0.05, length, 3.27, masonry.plinth, 0.025);
  for (let y = 0.49; y < 3.25; y += 0.34) {
    rectangle(0, y, length, 0.037, masonry.stone, 0.04);
  }
  rectangle(0, 3.30, length, 0.28, masonry.archStone, 0.06);
  rectangle(0, 7.52, length, 0.26, masonry.archStone, 0.055);

  const sideBay = length * 0.22;
  for (const x of [center - sideBay, center + sideBay]) {
    archedWindow(x, 0.20, 1.88, 1.87, 0.52, rectangle, polygon);
    archedWindow(x, 3.80, 1.64, 5.86, 0.55, rectangle, polygon);
    rectangle(x - 1.21, 3.66, 2.42, 0.13, masonry.archStone, 0.12);
    rectangle(x - 1.13, 6.71, 2.26, 0.12, masonry.archStone, 0.10);
  }
  for (const x of [0.36, center - 2.45, center + 2.45, length - 0.90]) {
    rectangle(x, 3.58, 0.54, 3.94, masonry.stone, 0.035);
    for (let y = 3.68; y < 7.45; y += 0.35) {
      rectangle(x, y, 0.54, 0.045, masonry.archStone, 0.055);
    }
  }

  rectangle(center - 1.12, 0.09, 2.24, 3.22, masonry.trim, 0.05);
  archedWindow(center, 0.09, 1.28, 1.87, 0.54, rectangle, polygon);
  libraryAtlas(center - 1.42, rectangle, polygon);
  libraryAtlas(center + 1.42, rectangle, polygon);

  const balcony = 4.56;
  rectangle(center - balcony / 2, 3.26, balcony, 0.24, masonry.archStone, 0.25);
  rectangle(center - balcony / 2, 3.86, balcony, 0.12, masonry.archStone, 0.25);
  for (let offset = -2.09; offset <= 2.10; offset += 0.28) {
    rectangle(center + offset, 3.50, 0.10, 0.36, masonry.stone, 0.24);
  }
  for (const offset of [-1.28, 1.28]) {
    framedWindow(center + offset, 3.74, 0.58, 1.68, rectangle);
  }
  archedWindow(center, 3.73, 1.30, 5.47, 0.53, rectangle, polygon);

  // The central gable and arched crest are relief on the estimated building shell.
  polygon([[center - 2.97, 7.57], [center + 2.97, 7.57], [center, 8.94]], masonry.archStone, 0.075);
  polygon([[center - 2.40, 7.61], [center + 2.40, 7.61], [center, 8.71]], masonry.trim, 0.09);
  polygon(arch(center, 6.12, 4.26, 6.55, 1.05), masonry.stone, 0.052);
  polygon(arch(center, 6.24, 3.48, 6.54, 0.78), masonry.archStone, 0.074);
  polygon(arch(center, 6.29, 0.79, 6.86, 0.15), masonry.trim, 0.095);
}

function librarySide(length, rectangle, polygon) {
  rectangle(0, 0.05, length, 3.27, masonry.plinth, 0.025);
  rectangle(0, 3.30, length, 0.28, masonry.archStone, 0.055);
  rectangle(0, 7.52, length, 0.26, masonry.archStone, 0.055);
  for (let bay = 0; bay < 7; bay++) {
    const x = (bay + 0.5) * length / 7;
    archedWindow(x, 0.42, 1.55, 1.94, 0.47, rectangle, polygon);
    archedWindow(x, 3.87, 1.58, 5.87, 0.53, rectangle, polygon);
  }
}

const landmarks = {
  77810121: {
    version: 15,
    name: 'National Theatre facade',
    palette: [masonry.stone, masonry.trim],
    frontages: [
      [[101.17, -60.26], [97.17, -42.2], theatreSide],
      [[113.13, -57.62], [101.17, -60.26], theatrePortico],
      [[97.17, -42.2], [106.86, -40.07], theatreGlazedReturn],
      [[106.21, -37.16], [120.51, -23.59], theatreCladding],
    ],
  },
  79469503: {
    version: 8,
    name: 'City Library facade',
    palette: [masonry.civicRoof, masonry.trim],
    frontages: [
      [[144.49, 16.03], [131.92, 26.25], libraryFront],
      [[131.92, 26.25], [142.61, 56.73], librarySide],
    ],
  },
};

export function createLandmarkFacade(building) {
  if (building.osm_type !== 'way') return null;
  const landmark = landmarks[building.osm_id];
  if (!landmark) return null;
  const { version, name, palette, frontages } = landmark;
  const mesh = createFacadeRelief(building, version, 9, name, frontages);
  return { mesh, palette };
}
