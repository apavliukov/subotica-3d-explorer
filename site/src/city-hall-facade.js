import { BufferGeometry, Color, Float32BufferAttribute, Mesh, MeshLambertMaterial } from 'three';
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

function arch(x, bottom, width, spring, rise) {
  const half = width / 2;
  const outline = [[x - half, bottom], [x + half, bottom]];
  for (let step = 0; step <= 10; step++) {
    const angle = Math.PI * step / 10;
    outline.push([x + half * Math.cos(angle), spring + rise * Math.sin(angle)]);
  }
  return outline;
}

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

export function createCityHallFacade(part) {
  if (part.osm_version !== 3 || part.geometry.type !== 'Polygon' || part.height_m.value !== 13.2) return null;
  const [outline] = part.geometry.coordinates;
  const matches = (point, anchor) => point[0] === anchor[0] && point[1] === anchor[1];
  const positions = [];
  const colors = [];
  const color = new Color();

  for (const [start, end, bays, entrance] of frontage) {
    const edge = outline.findIndex((point, i) => i < outline.length - 1 &&
      matches(point, start) && matches(outline[i + 1], end));
    if (edge < 0) return null;
    const [x, z] = outline[edge];
    const [ex, ez] = outline[edge + 1];
    const length = Math.hypot(ex - x, ez - z);
    const dx = (ex - x) / length;
    const dz = (ez - z) / length;

    // Positive depth faces the square. All facade details share one draw call.
    function polygon(points, shade, depth) {
      color.set(shade);
      for (let i = 1; i < points.length - 1; i++) {
        for (const [u, y] of [points[0], points[i], points[i + 1]]) {
          positions.push(x + dx * u - dz * depth, y, z + dz * u + dx * depth);
          colors.push(color.r, color.g, color.b);
        }
      }
    }

    function rectangle(left, bottom, width, height, shade, depth) {
      polygon([[left, bottom], [left + width, bottom], [left + width, bottom + height],
        [left, bottom + height]], shade, depth);
    }

    rectangle(0.02, 0.03, length - 0.04, 1.35, masonry.plinth, 0.02);
    rectangle(0.02, 1.38, length - 0.04, 0.38, masonry.stone, 0.02);
    rectangle(0.02, 12.55, length - 0.04, 0.26, masonry.trim, 0.04);
    if (entrance) addEntrance(length, rectangle, polygon);

    const bayWidth = entrance ? 5.65 : (length - 0.50) / bays;
    for (let i = 0; i < bays; i++) {
      const bay = length / 2 + (i - (bays - 1) / 2) * bayWidth;
      if (!entrance) addStorefront(bay, bayWidth * 0.82, rectangle, polygon);
      addUpperWindows(bay, bayWidth, entrance, rectangle, polygon);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const mesh = new Mesh(geometry, new MeshLambertMaterial({ vertexColors: true }));
  mesh.name = 'City Hall Blue Fountain facade';
  return mesh;
}
