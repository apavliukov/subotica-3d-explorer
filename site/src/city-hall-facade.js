import { BufferGeometry, Color, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { arch, createFacadeRelief, reliefGeometry } from './facade-relief.js';
import { masonry } from './materials.js';

export const CITY_HALL_MAIN_BLOCK = 21304032;

// Exterior edges of relation/21304032 v3 facing the Blue Fountain.
// The overlaps in frames 005–007 fix the entrance. Counts in obscured bays are estimates.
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
  polygon(arch(bay, 0.10, width - 0.48, 2.49, 1.01), masonry.shadow, 0.06);
  const glazing = width - 0.76;
  rectangle(bay - glazing / 2, 0.20, glazing, 2.20, masonry.glass, 0.08);
  rectangle(bay - glazing / 2, 2.36, glazing, 0.10, masonry.wood, 0.10);
  rectangle(bay - 0.055, 0.20, 0.11, 2.22, masonry.wood, 0.10);
  rectangle(bay - glazing / 2, 0.20, glazing, 0.42, masonry.wood, 0.10);
}

function addEntrance(length, rectangle, polygon) {
  const center = length / 2;
  const balconyStart = center - 8.2;
  rectangle(balconyStart, 0.03, 16.4, 4.35, masonry.stone, 0.03);
  rectangle(balconyStart, 0.03, 16.4, 0.58, masonry.plinth, 0.04);
  for (const [offset, width] of [[-5.65, 3.05], [0, 4.30], [5.65, 3.05]]) {
    const x = center + offset;
    polygon(arch(x, 0.59, width + 1.08, 2.64, 1.70), masonry.archStone, 0.05);
    polygon(arch(x, 0.045, width + 0.28, 2.59, 1.34), masonry.plinth, 0.07);
    polygon(arch(x, 0.045, width, 2.54, 1.23), masonry.shadow, 0.09);
    for (let bar = -width / 2 + 0.23; bar < width / 2 - 0.15; bar += 0.28) {
      rectangle(x + bar, 0.10, 0.045, 2.45, masonry.plinth, 0.11);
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
  const sill = entrance ? 5.65 : 4.70;
  const bank = width * (entrance ? 0.83 : 0.62);
  const panes = entrance ? 3 : 2;
  const paneWidth = bank / panes;
  const left = bay - bank / 2;
  rectangle(left - 0.15, sill, bank + 0.30, 2.50, masonry.trim, 0.03);
  rectangle(left - 0.22, sill - 0.14, bank + 0.44, 0.14, masonry.stone, 0.05);
  rectangle(left - 0.15, sill + 2.46, bank + 0.30, 0.11, masonry.copper, 0.05);
  for (let pane = 0; pane < panes; pane++) {
    const x = left + (pane + 0.5) * paneWidth;
    polygon(arch(x, sill + 0.18, paneWidth * 0.72, sill + 1.85, 0.25), masonry.glass, 0.05);
    rectangle(x - 0.035, sill + 0.18, 0.07, 1.87, masonry.wood, 0.07);
    rectangle(x - paneWidth * 0.36, sill + 1.55, paneWidth * 0.72, 0.075, masonry.wood, 0.07);
    rectangle(x - paneWidth * 0.45, 9.37, paneWidth * 0.90, 2.49, masonry.trim, 0.04);
    rectangle(x - paneWidth * 0.31, 9.54, paneWidth * 0.62, 2.17, masonry.glass, 0.06);
    rectangle(x - 0.030, 9.54, 0.06, 2.17, masonry.wood, 0.08);
  }
}

function drawFrontage(length, rectangle, polygon, bays, entrance) {
  rectangle(0.02, 0.03, length - 0.04, 1.35, masonry.plinth, 0.02);
  rectangle(0.02, 1.38, length - 0.04, 0.38, masonry.stone, 0.02);
  rectangle(0.02, 12.55, length - 0.04, 0.26, masonry.trim, 0.04);
  if (entrance) {
    addEntrance(length, rectangle, polygon);
    pediment(length / 2, 5.65, rectangle, polygon);
  }

  const bayWidth = entrance ? 5.65 : (length - 0.50) / bays;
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
      polygon(arch(pane, 12.10, width * 0.19, 12.47, 0.38), masonry.trim, 0.16);
      polygon(arch(pane, 12.12, width * 0.15, 12.46, 0.26), masonry.glass, 0.18);
    }
    if (!offset) oval(x, 13.66, 0.77, 0.83, masonry.civicWall, polygon);
  }
  rectangle(center - width * 1.5, 11.92, width * 3, 0.17, masonry.stone, 0.2);
}

function oval(x, y, width, height, fill, polygon) {
  for (const [scale, color, depth] of [[1, masonry.trim, 0.19], [0.72, fill, 0.21]]) {
    const points = [];
    for (let i = 0; i < 16; i++) {
      const angle = i * Math.PI / 8;
      points.push([x + scale * width * Math.cos(angle) / 2, y + scale * height * Math.sin(angle) / 2]);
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

function elevation(bays, { gable, portal, door, corner, pale = false } = {}) {
  return (length, rectangle, polygon) => {
    rectangle(0, 0.03, length, 4.14, masonry.plinth, 0.015);
    rectangle(0, 4.17, length, 0.16, masonry.stone, 0.025);
    rectangle(0, 12.02, length, 1.18, masonry.civicRoof, 0.03);
    rectangle(0, 11.88, length, 0.17, masonry.copper, 0.09);
    const width = length / bays;
    for (let i = 0; i < bays; i++) {
      const x = (i + 0.5) * width;
      if (pale) rectangle(x - width * 0.45, 4.34, width * 0.90, 7.54, masonry.trim, 0.022);
      if (i === portal) {
        parkPortal(x, rectangle, polygon);
      } else if (i === door) {
        squareDoor(x, rectangle, polygon);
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
  [[57.98, -9.77], [41.82, -31.29], elevation(5, { gable: 3, door: 3 })],
  [[41.82, -31.29], [25.12, -53.66], elevation(5, { corner: 4 })],
];

export function createCityHallFacade(part) {
  const north = frontage.map(([start, end, bays, entrance]) => [
    start, end, (length, rectangle, polygon) => drawFrontage(length, rectangle, polygon, bays, entrance),
  ]);
  return createFacadeRelief(part, 3, 13.2, 'City Hall facades', [...north, ...elevations]);
}

// Frame 033 gives the order of the gallery, clock and spire. Heights below
// the mapped 76 m tip are visual estimates. Keep the footprint at the base.
export function createTowerGeometry(part) {
  if (part.osm_type !== 'relation' || part.osm_id !== 21304031 || part.osm_version !== 1 ||
      part.height_m.value !== 76 || part.geometry.type !== 'Polygon') return null;
  const [ring] = part.geometry.coordinates;
  const anchors = [[-5.85, -24.97], [-0.11, -17.2], [7, -22.42], [4.26, -26.13], [1.27, -30.18]];
  if (ring.length !== anchors.length + 1 ||
      anchors.some(([x, z], i) => ring[i][0] !== x || ring[i][1] !== z)) return null;
  // The fourth point subdivides a straight side of the shaft.
  const corners = [ring[0], ring[1], ring[2], ring[4]];

  const faces = corners.map((start, index) => {
    const end = corners[(index + 1) % corners.length];
    return [start, end, (length, rectangle, polygon) => {
      const center = length / 2;
      rectangle(0, 0, length, 47, masonry.civicWall, 0);
      if (index === 3) {
        rectangle(0, 0, length, 4.1, masonry.plinth, 0.02);
        addStorefront(center, 4.12, rectangle, polygon);
        windowBank(center, 6.5, 3, rectangle, polygon);
      }
      for (const offset of [-1, 0, 1]) {
        const x = center + offset * 2.05;
        polygon(arch(x, 20, 1.55, 36, 0.84), masonry.trim, 0.04);
        polygon(arch(x, 21, 1.03, 36, 0.52), masonry.glass, 0.08);
        for (let y = 23; y < 36; y += 2.5) rectangle(x - 0.53, y, 1.06, 0.18, masonry.wood, 0.1);
      }
      rectangle(0, 38, length, 0.72, masonry.trim, 0.04);
      rectangle(0, 39, length, 4, masonry.shadow, 0.04);
      for (let i = 0; i <= 6; i++) rectangle(i * (length - 0.4) / 6, 39, 0.4, 4, masonry.stone, 0.09);
      rectangle(0, 43, length, 4, masonry.towerRoof, 0.05);
      oval(center, 45, 3.54, 3.54, masonry.archStone, polygon);
      rectangle(center - 0.09, 45, 0.18, 1.09, masonry.shadow, 0.23);
      rectangle(center, 44.91, 0.87, 0.18, masonry.shadow, 0.23);
    }];
  });
  const geometry = reliefGeometry(faces);
  const positions = [];
  const roof = new Color(masonry.towerRoof);
  const centerX = (corners[0][0] + corners[2][0]) / 2;
  const centerZ = (corners[0][1] + corners[2][1]) / 2;
  let lower = corners.map(([x, z]) => [x, 47, z]);
  for (const [height, scale] of [[51, 0.49], [66, 0.12], [76, 0]]) {
    const upper = corners.map(([x, z]) => [
      centerX + (x - centerX) * scale, height, centerZ + (z - centerZ) * scale,
    ]);
    for (let i = 0; i < 4; i++) {
      const next = (i + 1) % 4;
      positions.push(...lower[i], ...lower[next], ...upper[next]);
      if (scale) positions.push(...lower[i], ...upper[next], ...upper[i]);
    }
    lower = upper;
  }
  const colors = new Float32Array(positions.length);
  for (let i = 0; i < positions.length; i += 3) roof.toArray(colors, i);
  const spire = new BufferGeometry();
  spire.setAttribute('position', new Float32BufferAttribute(positions, 3));
  spire.setAttribute('color', new Float32BufferAttribute(colors, 3));
  spire.computeVertexNormals();
  return mergeGeometries([geometry, spire]);
}
