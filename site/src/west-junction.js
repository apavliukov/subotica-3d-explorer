import { balcony } from './balcony.js';
import { framedWindow, reliefGeometry } from './facade-relief.js';

const stone = '#fff1d5', iron = '#413a38', wood = '#573d33';

function greenFront(length, rect, poly, bays, edge) {
  rect(0, 0, length, 4.45, '#9cafa0', 0.02);
  rect(0, 0, length, 0.48, '#746e67', 0.04);
  for (const y of [4.37, 8.32, 9.31]) {
    rect(0, y, length, 0.17, stone, 0.16);
    rect(0, y + 0.17, length, 0.09, '#88917c', 0.21);
  }
  const step = length / bays;
  for (let i = 0; i < bays; i++) {
    const x = (i + 0.5) * step;
    const door = edge === 1 && i === bays - 1;
    const central = edge === 3 && i === 1;
    rect(x - 1, 0.06, 2, 3.17, wood, 0.07);
    rect(x - 0.88, 0.2, 1.76, 2.88, '#48575a', 0.09);
    rect(x - 0.05, 0.2, 0.1, 2.88, iron, 0.12);
    rect(x - 0.88, 2.57, 1.76, 0.11, iron, 0.12);
    if (door) {
      poly([[x-1.41, 3.3], [x+1.41, 3.3], [x, 4.09]], stone, 0.24);
      poly([[x-1.08, 3.39], [x+1.08, 3.39], [x, 3.94]], '#bac6a9', 0.26);
      for (const side of [-1, 1]) rect(x + side * 1.13 - 0.1, 0, 0.2, 3.31, stone, 0.17);
    }
    framedWindow(x, central ? 4.51 : 4.94, 1.58, central ? 3.12 : 2.69, rect);
    rect(x - 0.06, 4.91, 0.12, 2.75, stone, 0.13);
    rect(x - 1.08, 7.88, 2.16, 0.14, stone, 0.16);
    rect(x - 0.95, 8.72, 1.9, 0.24, '#b6bea8', 0.06);
    for (const side of [-1, 1]) rect(x + side * 1.15 - 0.09, 4.63, 0.18, 3.65, stone, 0.14);
    if (central) balcony(x, 4.54, 3.11, 0.93, stone, iron, rect, poly);
  }
}

const buildings = new Map([
  [77685130, {
    version: 2, eaves: 9.6, peak: 12.6, plaster: '#d5dfbb', tile: '#79584a',
    outline: [[-95.8,-109.44],[-94.99,-108.1],[-88.92,-97.88],[-79.93,-105.78],
      [-71.85,-112.85],[-63.76,-120.78],[-73.03,-130.68],[-85.9,-119.03]],
    bays: [0, 4, 3, 3, 3], draw: greenFront,
    roof: [0, 1, 2, 3, 4, 5, 6, 7],
    ridge: [[-87,-108],[-87,-108],[-87,-108],[-84,-111],[-76,-118],[-75,-119],[-75,-119],[-84,-111]],
  }],
]);

// Each eave edge slopes up to a ridge segment or a single hip apex.
function pitchedRoof({ outline, roof, ridge, eaves, peak, tile }, poly) {
  const low = roof.map(i => [outline[i][0], eaves, outline[i][1]]);
  const high = ridge.map(([x, z]) => [x, peak, z]);
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length;
    poly([low[i], low[j], high[j]], tile);
    if (high[i][0] !== high[j][0] || high[i][2] !== high[j][2]) {
      poly([low[i], high[j], high[i]], tile);
    }
  }
}

export function westJunction(building) {
  const spec = buildings.get(building.osm_id);
  if (!spec || building.osm_type !== 'way' || building.osm_version !== spec.version ||
      building.height_m.rule !== '9 m fallback' || building.height_m.value !== 9 ||
      building.geometry.type !== 'Polygon' || building.geometry.coordinates.length !== 1) return null;
  const [ring] = building.geometry.coordinates;
  const { outline, bays, draw, eaves, tile, plaster } = spec;
  if (ring.length !== outline.length + 1 || ring.some(([x, z], i) => {
    const point = outline[i % outline.length];
    return x !== point[0] || z !== point[1];
  })) return null;
  const faces = [[[0, 0], [1, 0], (_, rect, poly) => pitchedRoof(spec, poly)]];
  bays.forEach((count, i) => {
    if (count) faces.push([outline[i], outline[i + 1],
      (length, rect, poly) => draw(length, rect, poly, count, i)]);
  });
  return { geometry: reliefGeometry(faces), wallHeight: eaves, palette: [tile, plaster] };
}
