import {
  BoxGeometry, CylinderGeometry, ExtrudeGeometry, Mesh, Path,
  QuadraticBezierCurve3, Shape, ShapeGeometry, TubeGeometry, Vector2, Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { detailGeometry, detailMaterial } from './detail-mesh.js';
import { createFountainCeramic, masonry } from './materials.js';

// The importer unions the fountains. These vertices identify the two separate
// outlines in the retained scene, after checking their OSM source keys.
const blue = { source: 'way/470321158', vertex: [-51.10, -67.75], center: [-40.82, -58.80] };
const modern = { source: 'way/1088742036', vertex: [89.67, -8.74], center: [96.16, -9.37] };
const waterJet = '#a2c5cf';
const brightJet = '#cfdedb';

function matches(surface, points, { source, vertex: [x, z] }) {
  return surface.sources.includes(source) && points.some(point => point.x === x && point.y === -z);
}

function flatSurface(shape, material, height = 0) {
  const mesh = new Mesh(new ShapeGeometry(shape).rotateX(-Math.PI / 2), material);
  mesh.position.y = height;
  return mesh;
}

function jet(from, control, to, width, segments) {
  const path = new QuadraticBezierCurve3(new Vector3(...from), new Vector3(...control), new Vector3(...to));
  return new TubeGeometry(path, segments, width, 5);
}

function blueFountain(scene, outline, waterMaterial) {
  const [x, z] = blue.center;
  const inset = outline.map(point => point.clone().set(
    x + (point.x - x) * 0.947, -z + (point.y + z) * 0.947,
  ));
  const angle = 55 * Math.PI / 180;
  const along = (distance, y, offset = 0) => [
    x + distance * Math.cos(angle) - offset * Math.sin(angle), y,
    z + distance * Math.sin(angle) + offset * Math.cos(angle),
  ];
  const ceramic = createFountainCeramic();
  const walls = [];
  const pools = [];
  function rim(outer, inner, bottom, height) {
    const shape = new Shape(outer);
    shape.holes.push(new Path(inner));
    walls.push(new ExtrudeGeometry(shape, { depth: height, bevelEnabled: false })
      .rotateX(-Math.PI / 2).translate(0, bottom, 0));
  }
  function oval(distance, length, width) {
    return Array.from({ length: 32 }, (_, i) => {
      const turn = i * Math.PI / 16;
      const [east, , south] = along(distance + length * Math.cos(turn), 0, width * Math.sin(turn));
      return new Vector2(east, -south);
    });
  }
  rim(outline, inset, 0, 0.43);
  pools.push(new ShapeGeometry(new Shape(inset)).rotateX(-Math.PI / 2).translate(0, 0.23, 0));

  const parts = [];
  // Raised end bowls feed a chain of smaller spill basins toward the centre.
  const tiers = [[8.8, 2.49, 2.52, 1.15], [5.83, 1.53, 1.35, 0.90],
    [3.80, 1.22, 1.16, 0.67], [2.12, 0.92, 0.90, 0.45]];
  for (const side of [-1, 1]) {
    for (const [i, [distance, length, width, crest]] of tiers.entries()) {
      const inside = oval(side * distance, length - 0.16, width - 0.16);
      rim(oval(side * distance, length, width), inside, 0.21, crest - 0.21);
      pools.push(new ShapeGeometry(new Shape(inside)).rotateX(-Math.PI / 2)
        .translate(0, crest - 0.075, 0));
      const edge = distance - length;
      const lower = tiers[i + 1]?.[3] ?? 0.31;
      for (const offset of [-0.22, 0, 0.22]) {
        parts.push([jet(along(side * (edge + 0.18), crest + 0.012, offset),
          along(side * (edge - 0.14), crest + 0.03, offset),
          along(side * (edge - 0.45), lower - 0.035, offset), 0.039, 6), waterJet]);
      }
      if (i > 0) {
        for (const offset of [-2.04, 2.04]) {
          const shoulder = new BoxGeometry(length * 1.42, crest - 0.30, 1.28).rotateY(-angle)
            .translate(...along(side * distance, (crest + 0.11) / 2, offset));
          parts.push([shoulder, i % 2 ? '#606fa5' : '#535f9b']);
        }
      }
    }
    const end = side * 8.9;
    parts.push([new CylinderGeometry(0.22, 0.28, 0.25, 10)
      .translate(...along(end, 1.12)), '#425794']);
    for (const offset of [-0.14, 0.14]) {
      parts.push([jet(along(end, 1.25, offset), along(side * 8.2, 2.38, offset * 2.1),
        along(side * 7.65, 1.07, offset * 3.1), 0.046, 10), brightJet]);
    }
  }
  for (const side of [-1, 1]) {
    for (const distance of [-0.61, 0.61]) {
      parts.push([jet(along(distance, 0.33, side * 5.25), along(distance, 3.5, side * 4.56),
        along(distance, 0.25, side * 3.45), 0.038, 14), brightJet]);
    }
  }
  parts.push(
    [new CylinderGeometry(0.66, 0.49, 0.28, 12).translate(x, 0.37, z), '#3e56a1'],
    [new CylinderGeometry(0.026, 0.12, 2.82, 9).translate(x, 1.90, z), brightJet],
  );
  for (let i = 0; i < 10; i++) {
    const angle = i * Math.PI / 5;
    const point = (r, y) => [x + r * Math.cos(angle), y, z + r * Math.sin(angle)];
    parts.push([jet(point(0.60, 0.49), point(1.0, 1.6), point(1.53, 0.25), 0.03, 10), waterJet]);
  }
  const basin = new Mesh(mergeGeometries(walls), ceramic);
  basin.name = 'Blue Fountain basin';
  scene.add(basin, new Mesh(mergeGeometries(pools), waterMaterial));
  const waterworks = new Mesh(detailGeometry(parts), detailMaterial);
  waterworks.name = 'Blue Fountain cascades and jets';
  scene.add(waterworks);
}

function newFountain(scene, shape, paving) {
  const [x, z] = modern.center;
  const pad = flatSurface(shape, paving);
  pad.name = 'New Fountain paving';
  scene.add(pad);

  // The report gives totals and ring counts. Radii, spacing and heights are estimates.
  const rings = [
    [5, 0.53, 2.4], [8, 1.25, 1.85], [12, 2.05, 1.45],
    [16, 3.00, 1.12], [20, 4.07, 0.76], [16, 5.69, 1.45],
  ];
  const plates = [];
  const jets = [];
  for (const [ring, [count, radius, height]] of rings.entries()) {
    const arcs = ring === rings.length - 1;
    for (let i = 0; i < count; i++) {
      const angle = (i + 0.25 * ring) * Math.PI * 2 / count;
      const point = (r, y) => [x + r * Math.cos(angle), y, z + r * Math.sin(angle)];
      plates.push([new CylinderGeometry(0.095, 0.102, 0.016, 10).translate(...point(radius, 0.009)),
        masonry.archStone]);
      const stream = arcs
        ? jet(point(radius, 0.022), point(radius - 0.66, height * 2), point(radius - 1.34, 0.025), 0.022, 10)
        : new CylinderGeometry(0.011, 0.022, height, 5).translate(...point(radius, height / 2 + 0.02));
      jets.push([stream, i % 3 ? waterJet : brightJet]);
    }
  }
  const nozzles = new Mesh(detailGeometry(plates), detailMaterial);
  nozzles.name = 'New Fountain nozzles';
  const waterworks = new Mesh(detailGeometry(jets), detailMaterial);
  waterworks.name = 'New Fountain jets';
  scene.add(nozzles, waterworks);
}

export function addFountains(scene, surface, shapes, surfaceMaterial) {
  const water = surfaceMaterial(surface);
  const plain = [];
  for (const shape of shapes) {
    const outline = shape.getPoints();
    if (matches(surface, outline, blue)) {
      blueFountain(scene, outline, water);
    } else if (matches(surface, outline, modern)) {
      newFountain(scene, shape, surfaceMaterial({ kind: 'fountain', material: 'stone' }));
    } else {
      plain.push(shape);
    }
  }
  if (plain.length) scene.add(flatSurface(plain, water));
}
