import { Mesh, Shape, ShapeGeometry, Vector2 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { detailGeometry, detailMaterial, taperedRod } from './detail-mesh.js';
import { arch, reliefGeometry } from './facade-relief.js';
import { masonry } from './materials.js';

// docs/p3/THEATRE.md records the 2013 envelope, assumed datum and inferred roof breaks.
const square = 22.43;
const korzo = 18.30;
const eaves = 9;
const ridge = 10.85;
const roof = '#8d9fa8';
const limestone = '#eee5d2';
const plaster = '#d9c5a1';
const frames = '#39494e';
const porticoWidth = 12.2;
const recess = 2.65;

const snapshot = [
  [97.17, -42.2], [106.86, -40.07], [106.21, -37.16],
  [120.51, -23.59], [138.99, -42.75], [133.91, -65.71], [113.96, -61.4],
  [113.13, -57.62], [101.17, -60.26], [97.17, -42.2],
];

export function theatreZones(building) {
  if (building.osm_type !== 'way' || building.osm_id !== 77810121 ||
      building.osm_version !== 15 || building.height_m.value !== eaves ||
      building.height_m.origin !== 'estimated' || building.height_m.rule !== '9 m fallback' ||
      building.geometry.type !== 'Polygon' || building.geometry.coordinates.length !== 1) return null;
  const [ring] = building.geometry.coordinates;
  if (ring.length !== snapshot.length ||
      snapshot.some(([x, z], k) => ring[k][0] !== x || ring[k][1] !== z)) return null;

  // Intersect the extension of A–I with G–D in the rounded scene.
  const [b, c, d, e, f, g, h, i, a] = ring;
  const side = ([x, z]) => (x - a[0]) * (i[1] - a[1]) - (z - a[1]) * (i[0] - a[0]);
  const t = side(g) / (side(g) - side(d));
  const j = g.map((v, k) => v + t * (d[k] - v));
  return { historic: [a, b, c, d, j, i], lower: [i, j, g, h], upper: [d, e, f, g, j] };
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
  // Frames 100–102 show a banded base and smooth pale upper plaster.
  rect(0, 4.04, length, 4.18, '#efe9d9', 0.01);
  for (let y = 0.6; y < 3.85; y += 0.28) rect(0, y, length, 0.022, '#aa9475', 0.02);
  const bays = Math.round(length / 2.65);
  for (let k = 0; k < bays; k++) {
    const x = (k + 0.5) * length / bays;
    for (const y of [1, 4.7]) {
      const height = y === 1 ? 2 : 2.65;
      rect(x - 0.76, y - 0.13, 1.52, height + 0.26, limestone, 0.04);
      rect(x - 0.61, y, 1.22, height, masonry.glass, 0.065);
      rect(x - 0.04, y, 0.08, height, masonry.wood, 0.085);
      rect(x - 0.61, y + height * 0.7, 1.22, 0.08, masonry.wood, 0.085);
      if (y > 1) polygon([[x - 0.92, 7.53], [x + 0.92, 7.53], [x, 7.92]], limestone, 0.08);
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

function glazing(bottom, top, shade, depth = 0) {
  return (length, rect) => {
    rect(0, bottom, length, top - bottom, shade, depth);
    const bays = Math.ceil(length / 1.38);
    for (let k = 0; k < bays; k++) {
      rect(k * length / bays, bottom, 0.075, top - bottom, frames, depth + 0.04);
    }
    for (let y = top - 0.17; y > bottom; y -= 3.6) {
      rect(0, y, length, 0.12, frames, depth + 0.05);
    }
  };
}

function entrance(_, rect, polygon) {
  const span = porticoWidth;
  const mid = span / 2;
  rect(0, 0, span, 7.85, '#96764f', -recess);
  for (const x of [mid - 3.6, mid, mid + 3.6]) {
    rect(x - 0.97, 0, 1.94, 3.2, masonry.stone, 0.04 - recess);
    rect(x - 0.83, 0, 1.66, 3, masonry.shadow, 0.08 - recess);
    rect(x - 0.045, 0, 0.09, 3, masonry.wood, 0.1 - recess);
    polygon(arch(x, 4, 1.7, 6.25, 0.8), masonry.glass, 0.07 - recess);
  }
  rect(0, 7.85, span, 1.15, limestone, 0);
  rect(0, 8.08, span, 0.09, masonry.stone, 0.04);
  rect(0, 8.82, span, 0.18, masonry.stone, 0.09);
  polygon([[0, 9], [span, 9], [mid, ridge]], limestone, 0);
  polygon([[1.15, 9.16], [span - 1.15, 9.16], [mid, 10.55]], masonry.stone, 0.02);
  polygon([[0, 7.85, 0], [0, 7.85, -recess], [span, 7.85, -recess],
    [span, 7.85, 0]], masonry.stone);
  // In local facade coordinates the last component is outward depth.
  polygon([[span, 0, -recess], [span, 0, 0], [span, 7.85, 0],
    [span, 7.85, -recess]], plaster);
}

function cap(ring, height) {
  const shape = new Shape(ring.map(([x, z]) => new Vector2(x, -z)));
  const geometry = new ShapeGeometry(shape);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, height, 0);
  return geometry;
}

export function createTheatre(building) {
  const zones = theatreZones(building);
  if (!zones) return null;
  const [a, b, c, d, j, i] = zones.historic;
  const [, e, f, g] = zones.upper;
  const h = zones.lower[3];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const dx = (b[0] - a[0]) / length, dz = (b[1] - a[1]) / length;
  const inset = (u, depth) => [a[0] + u * dx + depth * dz, a[1] + u * dz - depth * dx];
  const parts = [
    [cap(zones.upper, square), masonry.stone],
    [cap(zones.lower, korzo), roof],
    [cap(zones.historic, eaves), roof],
  ];
  for (let k = 0; k < 6; k++) {
    const [x, z] = inset(0.75 + k * (porticoWidth - 1.5) / 5, 0.61);
    const column = (bottom, top, r1, r2) => taperedRod([x, bottom, z], [x, top, z], r1, r2, 12);
    // Two rounded mouldings above the pedestal, visible in frame 100.
    parts.push([column(0, 0.22, 0.57, 0.57), masonry.stone],
      [column(0.22, 0.31, 0.51, 0.55), limestone],
      [column(0.31, 0.4, 0.55, 0.46), limestone],
      [column(0.4, 0.51, 0.46, 0.43), masonry.stone],
      [column(0.51, 0.58, 0.43, 0.5), limestone],
      [column(0.58, 0.66, 0.5, 0.4), limestone],
      [column(0.66, 7.42, 0.4, 0.32), limestone],
      [column(7.42, 7.85, 0.34, 0.55), limestone]);
  }

  // Continue the pediment back to the glazed step. Clip each slope to J–D.
  const local = ([x, z]) => [(x - a[0]) * dx + (z - a[1]) * dz, (z - a[1]) * dx - (x - a[0]) * dz];
  const [start, near] = local(j), [end, far] = local(d);
  const depth = u => near + (far - near) * (u - start) / (end - start);
  const pitchedRoof = (_, rect, polygon) => {
    const mid = porticoWidth / 2;
    for (const [left, right, low, high] of [[0, mid, eaves, ridge], [mid, porticoWidth, ridge, eaves]]) {
      polygon([[left, low, 0], [right, high, 0], [right, high, depth(right)],
        [left, low, depth(left)]], roof);
    }
  };
  const walls = reliefGeometry([
    [a, b, pitchedRoof],
    [a, b, entrance], [inset(porticoWidth, 0), b, historicWall],
    [b, c, historicWall], [c, d, wall(eaves, plaster)],
    [d, e, (length, rect) => cladding(length, rect)], [e, f, wall(square, limestone)], [f, g, wall(square, limestone)],
    [g, h, glazing(0, korzo, '#8faeb5')], [h, i, wall(korzo, masonry.stone)],
    [i, inset(0, recess), historicWall], [inset(0, recess), a, wall(eaves, limestone, 7.85)],
    [i, j, glazing(eaves, korzo, '#97b8bf')],
    [g, j, glazing(korzo, square, '#52727e')], [j, d, glazing(eaves, square, '#52727e')],
  ]);
  const mesh = new Mesh(mergeGeometries([detailGeometry(parts), walls]), detailMaterial);
  mesh.name = 'National Theatre';
  return mesh;
}

// Frames 046, 056 and 057. The stage frontage continues across the OSM seam.
// Only the street strip rises to the high roof. Its depth is inferred.
export function theatreAnnex(building) {
  if (building.osm_type !== 'way' || building.osm_id !== 673392489 ||
      building.osm_version !== 4 || building.height_m.rule !== '9 m fallback' ||
      building.height_m.value !== 9 || building.geometry.type !== 'Polygon' ||
      building.geometry.coordinates.length !== 1) return null;
  const [ring] = building.geometry.coordinates;
  const outline = [snapshot[3], [140.8,-3.05], [151.39,-12.77], [153.97,-11.69],
    [189.23,-32.37], [171.94,-69.22], [159.77,-63.95], snapshot[4], snapshot[3]];
  if (ring.length !== outline.length ||
      outline.some(([x,z], i) => ring[i][0] !== x || ring[i][1] !== z)) return null;
  const [a,b,c,d,e] = ring;
  const back = a.map((v,i) => v + (snapshot[4][i] - v) * 0.54);
  const geometry = reliefGeometry([
    [a,b,(length, rect) => cladding(length, rect, true)],
    [b,c,(length, rect) => {
      for (let y = 1; y < 9; y++) rect(0, y, length, 0.04, '#b9ae99', 0.03);
      glazing(9.6, square, '#496170', 0.09)(length, rect);
      rect(0, 9.1, length, 0.5, frames, 0.13);
      rect(length - 1.8, 0.05, 1.6, 3.2, frames, 0.06);
    }],
    [c,back,wall(square, limestone, korzo)],
    [[0,0],[1,0],(_, rect, poly) => poly([a,b,c,back].map(([x,z]) => [x,square,z]), limestone)],
    [d,e,(length, rect) => {
      rect(11, 0.05, 8, 4.5, frames, 0.06);
      for (const start of [3, 9, 20, 26]) {
        for (const y of [6, 10, 14]) {
          for (const x of [start, start + 2]) {
            rect(x, y, 1.48, 2, '#bdb29d', 0.04);
            rect(x + 0.21, y, 1.27, 1.87, frames, 0.07);
          }
        }
      }
    }],
  ]);
  return { geometry, wallHeight: korzo, palette: [roof, limestone] };
}
