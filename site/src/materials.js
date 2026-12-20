import { CanvasTexture, Color, DataTexture, Float32BufferAttribute, MeshLambertMaterial, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three';

export const masonry = {
  civicWall: '#98574f',
  civicRoof: '#675949',
  towerRoof: '#536854',
  trim: '#c7b594',
  stone: '#adaba0',
  archStone: '#c0bdb2',
  plinth: '#81827d',
  shadow: '#302e2a',
  glass: '#4e5c60',
  wood: '#766c56',
  copper: '#748e83',
};

// A second UV channel selects a finish without splitting batched facades.
// Each pixel stores roughness in green and metalness in blue.
const finishes = new DataTexture(new Uint8Array([
  0, 225, 0, 255, // plaster
  0, 40, 0, 255,  // glazing
  0, 115, 185, 255, // weathered copper
  0, 187, 0, 255, // stone
  0, 135, 0, 255, // glazed tiles
]), 5, 1);
finishes.channel = 1;
finishes.needsUpdate = true;

const finishByColor = new Map([
  [masonry.glass, 1], [masonry.copper, 2], [masonry.towerRoof, 2],
  [masonry.stone, 3], [masonry.archStone, 3], [masonry.plinth, 3],
].map(([shade, index]) => [new Color(shade).getHex(), index]));

function buildingMaterial(map = null) {
  return new MeshStandardMaterial({
    vertexColors: true, map, roughnessMap: finishes, metalnessMap: finishes, metalness: 1,
  });
}

export const facadeMaterial = buildingMaterial();

export function applyFinishes(geometry) {
  const colors = geometry.getAttribute('color');
  const uv = new Float32Array(colors.count * 2);
  const color = new Color();
  const tiled = geometry.userData.surfaceVertices ?? 0;
  for (let i = 0; i < colors.count; i++) {
    const index = i < tiled ? 4 : finishByColor.get(color.fromBufferAttribute(colors, i).getHex()) ?? 0;
    uv[2 * i] = (index + 0.5) / finishes.image.width;
    uv[2 * i + 1] = 0.5;
  }
  geometry.setAttribute('uv1', new Float32BufferAttribute(uv, 2));
  return geometry;
}

const surfaceColors = {
  plaza: { default: '#b6aa94', stone: '#b6b0a4', asphalt: '#9b9384', unpaved: '#bca477' },
  path: { default: '#b8aa93', stone: '#b6b0a4', asphalt: '#999386', unpaved: '#b6a27d' },
  cycleway: { default: '#76877b' },
  road: { default: '#777a73', stone: '#9b9386', unpaved: '#ae9c7e' },
  fountain: { default: '#446f77', stone: '#8f8e86' },
};

export function surfaceColor(surface) {
  const palette = surfaceColors[surface.kind];
  return palette[surface.material] ?? palette.default;
}

function pavingTexture(interlocking) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d');
  context.fillStyle = '#f5f3f0';
  context.fillRect(0, 0, 128, 128);
  context.strokeStyle = '#b7b4af';
  context.lineWidth = interlocking ? 2 : 1.8;
  context.beginPath();

  for (const y of [0, 64, 128]) {
    context.moveTo(-16, y);
    if (interlocking) {
      for (let x = -16; x <= 128; x += 32) {
        context.lineTo(x + 8, y);
        context.lineTo(x + 12, y - 6);
        context.lineTo(x + 24, y - 6);
        context.lineTo(x + 28, y);
      }
    }
    context.lineTo(144, y);
  }
  for (const x of [0, 64, 128]) {
    const joint = x + (interlocking ? 16 : 0);
    context.moveTo(joint, 0);
    context.lineTo(joint, 64);
    context.moveTo(joint + 32, 64);
    context.lineTo(joint + 32, 128);
  }
  context.stroke();
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  // Tile spans in meters. Dimensions are visual estimates from frames 054 and 075.
  const [width, length] = interlocking ? [0.40, 0.32] : [0.80, 0.60];
  texture.repeat.set(1 / width, 1 / length);
  texture.rotation = 0.63;
  texture.anisotropy = 4;
  return texture;
}

export function createSurfaceMaterials() {
  const materials = new Map();
  return surface => {
    const color = surfaceColor(surface);
    const stone = surface.material === 'stone';
    const kind = stone && surface.kind === 'road' ? 'pavers' : stone ? 'slabs' : 'plain';
    const key = `${color}/${kind}`;
    if (!materials.has(key)) {
      const map = stone ? pavingTexture(kind === 'pavers') : null;
      materials.set(key, new MeshLambertMaterial({ color, map }));
    }
    return materials.get(key);
  };
}

export function createFountainCeramic() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const context = canvas.getContext('2d');
  context.fillStyle = '#c2bfc1';
  context.fillRect(0, 0, 128, 64);
  for (const [i, shade] of ['#f2f0ef', '#dad8d8', '#e9e6e6', '#e4e2e2'].entries()) {
    context.fillStyle = shade;
    context.fillRect(i * 32 + 1, 1, 30, 62);
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.wrapS = map.wrapT = RepeatWrapping;
  map.repeat.set(1 / 0.64, 1 / 0.48);
  map.anisotropy = 4;
  return new MeshStandardMaterial({ color: '#465ea9', map, roughness: 0.29 });
}

// One repeat covers 16 staggered courses. The white swatch
// leaves the vertex colors of untiled faces unchanged at UV (0.5, 0.5).
export function createCityHallMaterial() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d');
  context.fillStyle = masonry.shadow;
  context.fillRect(0, 0, 128, 128);
  for (let row = 0; row < 16; row++) {
    for (let col = -1; col < 16; col++) {
      const x = col * 8 + (row % 2) * 4;
      // Interlocking diamonds taper to isolated points below the ridge.
      const dx = Math.abs((x + 4) % 64 - 32) / 8;
      const diamond = dx + Math.abs(row - 3);
      const base = (row + col) % 3 ? '#a15a46' : '#92513e';
      context.fillStyle = row === 0 || Math.abs(diamond - 4) <= 0.5 ? '#fff6dc'
        : diamond <= 1.5 || (row === 6 && dx <= 1) ? '#356c53'
        : diamond <= 2.5 ? masonry.trim : base;
      context.fillRect(x, row * 8, 7.5, 7.5);
    }
  }
  context.fillStyle = '#ffffff';
  context.fillRect(60, 60, 8, 8);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.wrapS = map.wrapT = RepeatWrapping;
  map.anisotropy = 4;
  return buildingMaterial(map);
}
