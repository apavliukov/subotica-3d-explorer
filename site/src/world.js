import {
  AmbientLight, BufferGeometry, DirectionalLight, ExtrudeGeometry, Fog, LineBasicMaterial,
  LineLoop, Mesh, MeshLambertMaterial, Path, PlaneGeometry, Scene, Shape, ShapeGeometry,
  Vector2, Vector3,
} from 'three';

export const CITY_HALL = 1180039;
const CITY_HALL_TOWER = 21304031;
export const EYE_HEIGHT = 1.65;
const surfaceColors = {
  plaza: { default: '#d0ba91', asphalt: '#9b9384', unpaved: '#bca477' },
  path: { default: '#b8aa93', asphalt: '#999386', unpaved: '#b6a27d' },
  cycleway: { default: '#76877b' },
  road: { default: '#777a73', stone: '#979082', unpaved: '#ae9c7e' },
  fountain: { default: '#446f77' },
};

export function surfaceColor(surface) {
  const palette = surfaceColors[surface.kind];
  return palette[surface.material] ?? palette.default;
}

export function polygons(geometry) {
  return geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
}

function points(ring) {
  // Shape Y maps to world -Z after rotating the extrusion onto the ground.
  return ring.slice(0, -1).map(([east, south]) => new Vector2(east, -south));
}

function makeShapes(geometry) {
  return polygons(geometry).map(([outline, ...holes]) => {
    const shape = new Shape(points(outline));
    shape.holes = holes.map(ring => new Path(points(ring)));
    return shape;
  });
}

export function buildingMesh(building, material) {
  const geometry = new ExtrudeGeometry(makeShapes(building.geometry), {
    depth: building.height_m.value,
    bevelEnabled: false,
  });
  geometry.rotateX(-Math.PI / 2);
  const mesh = new Mesh(geometry, material);
  mesh.name = `${building.osm_type}/${building.osm_id}`;
  return mesh;
}

export function createWorld(data) {
  const scene = new Scene();
  scene.fog = new Fog(0xd9e0d3, 120, 390);
  scene.add(new AmbientLight(0xfff2db, 1.55));
  const sun = new DirectionalLight(0xffedcd, 2.15);
  sun.position.set(-65, 95, -110);
  scene.add(sun);

  const ground = new Mesh(new PlaneGeometry(1100, 1100), new MeshLambertMaterial({ color: 0xa7a58e }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  scene.add(ground);

  const materials = new Map();
  for (const surface of data.surfaces) {
    const color = surfaceColor(surface);
    if (!materials.has(color)) {
      materials.set(color, new MeshLambertMaterial({ color }));
    }
    const geometry = new ShapeGeometry(makeShapes(surface.geometry));
    geometry.rotateX(-Math.PI / 2);
    scene.add(new Mesh(geometry, materials.get(color)));
  }

  const contextWall = new MeshLambertMaterial({ color: 0x9a9e8e });
  const contextRoof = new MeshLambertMaterial({ color: 0x777e71 });
  const hallWall = new MeshLambertMaterial({ color: 0xbb8257 });
  const hallRoof = new MeshLambertMaterial({ color: 0x83472e });
  const hallMaterials = [hallRoof, hallWall];
  const towerMaterials = [
    new MeshLambertMaterial({ color: 0x536854 }),
    new MeshLambertMaterial({ color: 0xab6d49 }),
  ];
  const contextMaterials = [contextRoof, contextWall];
  const replacedParents = new Set(data.building_parts.map(part => part.parent));

  for (const building of data.buildings) {
    if (!replacedParents.has(`${building.osm_type}/${building.osm_id}`)) {
      scene.add(buildingMesh(building, contextMaterials));
    }
  }
  for (const part of data.building_parts) {
    scene.add(buildingMesh(part, part.osm_id === CITY_HALL_TOWER ? towerMaterials : hallMaterials));
  }
  return scene;
}

export function studyOutline(bounds) {
  const [west, north, east, south] = bounds;
  const corners = [[west, north], [east, north], [east, south], [west, south]];
  const geometry = new BufferGeometry().setFromPoints(corners.map(([x, z]) => new Vector3(x, 0.03, z)));
  return new LineLoop(geometry, new LineBasicMaterial({ color: 0xf4efd9 }));
}

function containsPoint(ring, x, z) {
  let inside = false;
  for (let i = 1; i < ring.length; i++) {
    const [ax, az] = ring[i - 1];
    const [bx, bz] = ring[i];
    if ((az > z) !== (bz > z) && x < ax + (bx - ax) * (z - az) / (bz - az)) {
      inside = !inside;
    }
  }
  return inside;
}

export function createCollisionCheck(data) {
  const [west, north, east, south] = data.bounds;
  const radius = data.player_radius_m;
  const walkable = polygons(data.walkable);

  return (x, z) => {
    if (x < west + radius || x > east - radius ||
        z < north + radius || z > south - radius) {
      return true;
    }
    return !walkable.some(([outline, ...holes]) =>
      containsPoint(outline, x, z) && !holes.some(ring => containsPoint(ring, x, z))
    );
  };
}

export function movePlayer(position, dx, dz, blocked) {
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.15));
  dx /= steps;
  dz /= steps;
  for (let step = 0; step < steps; step++) {
    if (!blocked(position.x + dx, position.z)) position.x += dx;
    if (!blocked(position.x, position.z + dz)) position.z += dz;
  }
}
