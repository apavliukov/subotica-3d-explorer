import { archedWindow, createFacadeRelief, framedWindow } from './facade-relief.js';
import { masonry } from './materials.js';

// Visual estimates from Korzo frames 066, 069, 070 and 081.
const eaves = 13.2;
const red = '#b85949';
const stone = '#ead5ad';
const tile = '#65565a';
const start = [101.1, -75.43];
const end = [128.84, -80.47];

function streetRoof(length, polygon) {
  // Only the street wing, clear of the courtyard. Ends follow the party walls.
  const a = [0, eaves, 0], b = [length, eaves, 0];
  const c = [length - 1.1, eaves, -9], d = [-1.24, eaves, -9];
  const left = [4, 17, -3.4], right = [length - 5, 17, -3.4];
  polygon([a, b, right, left], tile);
  polygon([b, c, right], tile);
  polygon([c, d, left, right], tile);
  polygon([d, a, left], tile);
}

function pointedBay(center, polygon) {
  const half = 1.85;
  const base = 4.6;
  const peak = [center, 18.5, 0];
  // Each half has its own sloping plane. Keep frames parallel to the glazing.
  for (const side of [-1, 1]) {
    const point = (t, y, offset = 0) => {
      const u = side < 0 ? 1 - t : t;
      return [center + side * half * u, y, half * (1 - u) + offset];
    };
    function panel(a, b, bottom, top, shade, offset) {
      polygon([point(a, bottom, offset), point(b, bottom, offset),
        point(b, top, offset), point(a, top, offset)], shade);
    }
    panel(0, 1, base, eaves, red, 0);
    panel(0, 1, base, base + 0.25, stone, 0.04);
    panel(0, 1, 12.55, eaves, stone, 0.04);
    for (const sill of [5.35, 9.5]) {
      const top = sill + (sill < 6 ? 2.7 : 2);
      panel(0.16, 0.84, sill - 0.12, top + 0.12, stone, 0.05);
      panel(0.21, 0.79, sill, top, masonry.glass, 0.07);
      panel(0.48, 0.52, sill, top, masonry.wood, 0.09);
      panel(0.21, 0.79, top - 0.55, top - 0.46, masonry.wood, 0.09);
    }
    const a = point(0, eaves), b = point(1, eaves);
    polygon([a, b, peak], '#626071');
    const rear = [center, eaves, -half];
    const edge = side < 0 ? a : b;
    polygon(side < 0 ? [rear, edge, peak] : [edge, rear, peak], '#626071');
  }
  polygon([[center - half, base, 0], [center + half, base, 0], [center, base, half]], masonry.shadow);
}

export function vojnichFacade(building) {
  if (building.osm_type !== 'relation' || building.osm_id !== 1180038 ||
      building.height_m.origin !== 'estimated' || building.geometry.coordinates.length !== 2) return null;

  function front(length, rectangle, polygon) {
    streetRoof(length, polygon);
    pointedBay(length / 2, polygon);
    rectangle(0, 12.55, length, 0.65, stone, 0.03);
    rectangle(0, 4.6, length, 0.25, stone, 0.03);
    const span = length / 7;
    for (let i = 0; i < 7; i++) {
      const x = (i + 0.5) * span;
      archedWindow(x, 0.15, 3, 2.6, 1.5, rectangle, polygon);
      if (i === 3) continue;
      const width = i % 2 ? 1.4 : 2.35;
      framedWindow(x, 5.35, width, 2.7, rectangle);
      framedWindow(x, 9.5, width, 2, rectangle);
    }
  }
  const mesh = createFacadeRelief(building, 4, 9.9, 'Vojnich palace', [[start, end, front]]);
  return mesh ? { mesh, palette: [tile, red], wallHeight: eaves } : null;
}
