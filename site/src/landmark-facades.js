import { arch, createFacadeRelief } from './facade-relief.js';
import { masonry } from './materials.js';

function framedWindow(x, bottom, width, height, rectangle) {
  rectangle(x - width / 2 - 0.13, bottom - 0.11, width + 0.26, height + 0.22, masonry.archStone, 0.05);
  rectangle(x - width / 2, bottom, width, height, masonry.glass, 0.08);
  rectangle(x, bottom, 0.07, height, masonry.wood, 0.10);
  rectangle(x - width / 2, bottom + height * 0.67, width, 0.07, masonry.wood, 0.10);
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
