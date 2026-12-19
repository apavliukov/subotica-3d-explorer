import { BufferGeometry, Color, Float32BufferAttribute, Mesh } from 'three';
import { detailMaterial } from './detail-mesh.js';
import { masonry } from './materials.js';

// Ring indices follow the retained export of relation 21304032 v3.
export function createCityHallRoof(part, material = detailMaterial) {
  const rings = part.geometry.coordinates;
  if (part.osm_version !== 3 || part.height_m.value !== 13.2 ||
      part.geometry.type !== 'Polygon' || rings.length !== 5 ||
      [[-59.32, 8.63, 36], [17.07, -20.43, 9], [-38.25, 18.39, 9],
        [2.25, -5.65, 5], [-16.88, 7.6, 5]].some(([x, z, size], i) =>
        rings[i].length !== size || rings[i][0][0] !== x || rings[i][0][1] !== z)) return null;

  const [wall, east, west, right, left] = rings.map(ring =>
    ring.map(([x, z]) => [x, 13.2, z]));
  // Local meters along the entrance and back toward the park.
  const ridge = (u, v, height = 20) => [0.808 * u + 0.589 * v, height, -0.589 * u + 0.808 * v];
  // Ridge junctions run from left to right as seen from the Blue Fountain.
  //   a----b----c----d----e
  //   w    |    |    |    m
  //   f----g----h----i----j
  const front = [-46, -20, -1, 21, 46].map(u => ridge(u, -12.8));
  const back = [-46, -22, -1, 21, 46].map(u => ridge(u, 18));
  const w = ridge(-46, 2);
  const m = ridge(46, 3);
  const [a, b, c, d, e] = front;
  const [f, g, h, i, j] = back;
  c[1] = 24;
  // The transverse ridge dies into the rear face of the shaft.
  wall[21][1] = wall[22][1] = 20;

  const positions = [];
  const colors = [];
  const uv = [];
  function fan(origin, chain, shade) {
    const color = new Color(shade ?? 0xffffff);
    for (let k = 1; k < chain.length; k++) {
      for (const point of [origin, chain[k - 1], chain[k]]) {
        positions.push(...point);
        colors.push(color.r, color.g, color.b);
        // Project in the ridge frame so the pattern continues across valley seams.
        const [x, , z] = point;
        if (shade) uv.push(0.5, 0.5);
        else uv.push((0.808 * x - 0.589 * z) / 4, (0.589 * x + 0.808 * z) / 4);
      }
    }
  }

  function gable(index, peakHeight, end) {
    const start = wall[index];
    const finish = wall[(index + 1) % (wall.length - 1)];
    const peak = [(start[0] + finish[0]) / 2, peakHeight, (start[2] + finish[2]) / 2];
    const inset = [peak[0], peakHeight - 0.65, peak[2]];
    fan(inset, [finish, peak, start], masonry.trim);
    fan(inset, [start, finish], masonry.civicWall);
    fan(end, [start, peak, finish]);
  }
  gable(34, 20, a);
  gable(24, 24, c);
  gable(13, 20, e);
  fan(a, [wall[29], ...wall.slice(30, 35)]);
  fan(b, [...wall.slice(26, 30), a]);
  fan(c, [wall[25], wall[26], b]);
  fan(c, [d, wall[21], wall[22], wall[23], wall[24]]);
  fan(d, [e, wall[19], wall[20], wall[21]]);
  fan(e, wall.slice(14, 20));

  // Outer hips and rear slopes.
  fan(w, [a, wall[0], wall[1], f]);
  fan(f, [wall[1], wall[2], wall[3], wall[4], g]);
  fan(g, [wall[4], wall[5], wall[6], h]);
  fan(h, [wall[6], wall[7], i]);
  fan(i, [wall[7], wall[8], wall[9], j]);
  fan(j, [...wall.slice(9, 13), m]);
  fan(m, [wall[12], wall[13], e]);

  // Valley lines run from each courtyard corner to a ridge junction.
  function court(k, [nw, ne, se, sw]) {
    const l = front[k], r = front[k + 1], s = back[k + 1], t = back[k];
    fan(l, [t, sw, nw, ne, r]);
    fan(s, [r, ne, se, sw, t]);
  }
  court(1, left);
  court(2, right);
  fan(a, [west[0], west[1], b]);
  fan(g, [b, west[1], west[2], west[3], f]);
  fan(w, [f, ...west.slice(3), a]);
  fan(d, [i, east[7], east[0], east[1], e]);
  fan(j, [east[6], east[7], i]);
  fan(m, [e, ...east.slice(1, 7), j]);

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  geometry.computeVertexNormals();
  const mesh = new Mesh(geometry, material);
  mesh.name = 'City Hall roof';
  return mesh;
}
