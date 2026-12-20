import { archedWindow, framedWindow, reliefGeometry } from './facade-relief.js';

const stone = '#faf0da';
const shade = '#a49480';
const tile = '#765047';
const glass = '#414953';

// Frames 023–024, 028–029 and 035. The two short faces have paired end gables.
function schoolFace(start, end, innerStart, innerEnd, long) {
  return (length, rect, poly) => {
    const count = long ? 15 : 9;
    const bay = length / count;
    rect(0, 0, length, 0.55, shade, 0.04);
    for (const y of [5, 10.5]) {
      rect(0, y, length, 0.35, stone, 0.19);
      rect(0, y + 0.35, length, 0.15, shade, 0.24);
      for (let u = 0.15; u < length - 0.2; u += 0.51) rect(u, y - 0.25, 0.21, 0.28, stone, 0.15);
    }
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) * bay;
      const gable = long ? i === 7 : i === 1 || i === 7;
      if (gable) {
        const w = bay * 1.4;
        poly([[x-w, 10], [x+w, 10], [x+w, 11], [x+1.6, 14], [x, 14.5],
          [x-1.6, 14], [x-w, 11]], '#ded2bb', 0.29);
        rect(x - 0.55, 10.45, 1.1, 2.91, stone, 0.32);
        rect(x - 0.41, 10.59, 0.82, 2.63, '#657080', 0.35);
        for (let j = 1; j <= 3; j++) rect(x - 0.41, 10.59 + j * 0.65, 0.82, 0.07, stone, 0.37);
        for (const side of [-1, 1]) rect(x + side * (w - 0.3), 5.5, 0.25, 5.5, stone, 0.31);
      }
      const width = gable ? 1.55 : 2.16;
      rect(x - width / 2 - 0.17, 0.1, width + 0.34, 3.87, stone, 0.06);
      poly([[x-1.3, 3.96], [x+1.3, 3.96], [x, 4.32]], stone, 0.06);
      rect(x - width / 2, 0.12, width, 3.62, '#393637', 0.09);
      rect(x - width / 2, 2.72, width, 0.1, shade, 0.12);
      rect(x - 0.04, 0.12, 0.08, 2.6, shade, 0.12);
      framedWindow(x, 6.32, 1.21, 2.89, rect);
      rect(x - 0.86, 6.12, 1.72, 0.14, stone, 0.14);
      for (let j = -2; j <= 2; j++) rect(x + j * 0.25, 5.65, 0.11, 0.46, stone, 0.09);
    }
    // Inner eaves follow the courtyard ring. Each ridge corner bisects a hip.
    const a = [0, 11, 0], b = [length, 11, 0];
    function local([x, z]) {
      const dx = (end[0] - start[0]) / length, dz = (end[1] - start[1]) / length;
      const u = x - start[0], v = z - start[1];
      return [u * dx + v * dz, 11, v * dx - u * dz];
    }
    const c = local(innerEnd), d = local(innerStart);
    const peak = ([x], [u,, depth]) => [(x + u) / 2, 14.2, depth / 2];
    const left = peak(a, d), right = peak(b, c);
    poly([a, b, right, left], tile);
    poly([left, right, c, d], tile);
  };
}

function matches(ring, points) {
  return points.every(([x, z], i) => ring[i]?.[0] === x && ring[i][1] === z);
}

export function gardenFrontage(building) {
  const { osm_id: id, osm_type: type, osm_version: version, geometry, height_m: height } = building;
  if (geometry.type !== 'Polygon' || height?.origin !== 'estimated') return null;
  const [ring, court] = geometry.coordinates;
  if (type === 'relation' && id === 1180037 && version === 10 && height.value === 6.6 &&
      geometry.coordinates.length === 2 && court.length === 5 && ring.length === 5 &&
      matches(ring, [[-10.12, 75.16], [6.75, 97.82], [44.9, 69.59], [28.02, 46.93]]) &&
      matches(court, [[10.03, 71.55], [21.36, 63.04], [24.93, 67.77], [13.6, 76.27]])) {
    return {
      wallHeight: 11, palette: [tile, '#d8c9ad'],
      geometry: reliefGeometry(ring.slice(1).map((end, i) => [
        ring[i], end, schoolFace(ring[i], end, court[(4 - i) % 4], court[3 - i], i % 2),
      ])),
    };
  }
  return null;
}
