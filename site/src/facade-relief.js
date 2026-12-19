import { BufferGeometry, Color, Float32BufferAttribute, Mesh, MeshLambertMaterial } from 'three';
import { masonry } from './materials.js';

export function arch(x, bottom, width, spring, rise) {
  const half = width / 2;
  const outline = [[x - half, bottom], [x + half, bottom]];
  for (let step = 0; step <= 10; step++) {
    const angle = Math.PI * step / 10;
    outline.push([x + half * Math.cos(angle), spring + rise * Math.sin(angle)]);
  }
  return outline;
}

export function framedWindow(x, bottom, width, height, rectangle) {
  rectangle(x - width / 2 - 0.13, bottom - 0.11, width + 0.26, height + 0.22, masonry.archStone, 0.05);
  rectangle(x - width / 2, bottom, width, height, masonry.glass, 0.08);
  rectangle(x, bottom, 0.07, height, masonry.wood, 0.10);
  rectangle(x - width / 2, bottom + height * 0.67, width, 0.07, masonry.wood, 0.10);
}

export function archedWindow(x, bottom, width, spring, rise, rectangle, polygon) {
  polygon(arch(x, bottom - 0.08, width + 0.27, spring, rise + 0.16), masonry.archStone, 0.065);
  polygon(arch(x, bottom, width, spring, rise), masonry.glass, 0.09);
  rectangle(x - width / 2, spring - 0.18, width, 0.09, masonry.wood, 0.11);
  rectangle(x - 0.035, bottom, 0.07, spring + rise - bottom, masonry.wood, 0.11);
}

const facadeMaterial = new MeshLambertMaterial({ vertexColors: true });

export function createFacadeRelief(building, version, height, name, frontages) {
  if (building.osm_version !== version || building.height_m.value !== height ||
      building.geometry.type !== 'Polygon') return null;

  const [outline] = building.geometry.coordinates;
  const matches = (point, anchor) => point[0] === anchor[0] && point[1] === anchor[1];
  for (const [start, end] of frontages) {
    const found = outline.some((point, i) => i < outline.length - 1 &&
      matches(point, start) && matches(outline[i + 1], end));
    if (!found) return null;
  }
  const mesh = new Mesh(reliefGeometry(frontages), facadeMaterial);
  mesh.name = name;
  return mesh;
}

export function reliefGeometry(frontages) {
  const positions = [];
  const colors = [];
  const color = new Color();

  for (const [[x, z], [ex, ez], draw] of frontages) {
    const length = Math.hypot(ex - x, ez - z);
    const dx = (ex - x) / length;
    const dz = (ez - z) / length;

    // The anchored edges have the exterior on their left in scene coordinates.
    // Relief polygons must be convex and ordered counterclockwise in facade coordinates.
    function polygon(points, shade, depth) {
      color.set(shade);
      for (let i = 1; i < points.length - 1; i++) {
        // A vertex can override the face depth for returns and bevels.
        for (const [u, y, offset = depth] of [points[0], points[i], points[i + 1]]) {
          positions.push(x + dx * u - dz * offset, y, z + dz * u + dx * offset);
          colors.push(color.r, color.g, color.b);
        }
      }
    }

    function rectangle(left, bottom, width, height, shade, depth) {
      polygon([[left, bottom], [left + width, bottom], [left + width, bottom + height],
        [left, bottom + height]], shade, depth);
    }

    draw(length, rectangle, polygon);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

// Use the imported walkable area to skip party walls and inaccessible back yards.
export function streetWindows(building, blocked) {
  const [outline] = building.geometry.coordinates;
  const height = building.height_m.value;
  const rows = building.levels?.value ?? Math.max(1, Math.round(height / 3.3));
  const floor = height / rows;
  const frontages = [];

  for (let i = 1; i < outline.length; i++) {
    const start = outline[i - 1];
    const end = outline[i];
    const dx = end[0] - start[0];
    const dz = end[1] - start[1];
    const length = Math.hypot(dx, dz);
    if (length < 3) continue;
    const bays = Math.round(length / 3.6);
    const spacing = length / bays;
    const width = Math.min(1.55, spacing * 0.52);
    const visible = [];
    for (let bay = 0; bay < bays; bay++) {
      const fraction = (bay + 0.5) / bays;
      const x = start[0] + fraction * dx;
      const z = start[1] + fraction * dz;
      if (blocked(x - dz / length, z + dx / length)) continue;
      visible.push(fraction * length - width / 2);
    }
    if (!visible.length) continue;
    frontages.push([start, end, (_, rectangle) => {
      for (const left of visible) {
        for (let row = 0; row < rows; row++) {
          const sill = (row + 0.24) * floor;
          const pane = floor * 0.56;
          rectangle(left - 0.12, sill - 0.12, width + 0.24, pane + 0.24, masonry.trim, 0.035);
          rectangle(left, sill, width, pane, masonry.glass, 0.06);
          rectangle(left + width / 2 - 0.04, sill, 0.08, pane, masonry.wood, 0.085);
          rectangle(left, sill + pane * 0.69, width, 0.08, masonry.wood, 0.085);
        }
      }
    }]);
  }
  return frontages.length ? reliefGeometry(frontages) : null;
}
