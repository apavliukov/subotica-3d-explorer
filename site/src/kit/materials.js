import {
    CanvasTexture,
    Color,
    DataTexture,
    Float32BufferAttribute,
    LinearFilter,
    LinearMipmapLinearFilter,
    MeshLambertMaterial,
    MeshStandardMaterial,
    RepeatWrapping,
    SRGBColorSpace,
} from 'three';
import { context2d } from './canvas-context.js';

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

// Every color the building modules use for window glass. The evening lights
// find rooms by it, so add the shade of a new facade here.
export const glazing = [
    masonry.glass,
    '#586579', // Vojnich palace
    '#566472', // Republic row
    '#414953', // garden frontages
    '#39434a', // Strossmayerova
    '#46515d', // square apartments
    '#384452', // Hausbrandt
    '#41545c', // street rows
    '#536176', // Korzo corner apartments
    '#657080', // garden frontages, upper lights
    '#47556a', // Golden Lamb
];

// A second UV channel selects a finish without splitting batched facades.
// Each pixel stores roughness in green and metalness in blue.
const finishes = new DataTexture(
    new Uint8Array([
        0,
        225,
        0,
        255, // plaster
        0,
        40,
        0,
        255, // glazing
        0,
        115,
        185,
        255, // weathered copper
        0,
        187,
        0,
        255, // stone
        0,
        135,
        0,
        255, // glazed tiles
    ]),
    5,
    1,
);
finishes.channel = 1;
finishes.needsUpdate = true;

const finishByColor = new Map(
    /** @type {[string, number][]} */ ([
        [masonry.glass, 1],
        [masonry.copper, 2],
        [masonry.towerRoof, 2],
        [masonry.stone, 3],
        [masonry.archStone, 3],
        [masonry.plinth, 3],
    ]).map(([shade, index]) => [new Color(shade).getHex(), index]),
);

// Periodic height differences give the grain a continuous slope across repeats.
function masonryNormals() {
    const size = 128;
    const heights = new Float32Array(size * size);
    let seed = 23;
    for (let i = 0; i < heights.length; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        heights[i] = seed / 2 ** 32;
    }
    const height = (x, y) => heights[((y + size) % size) * size + ((x + size) % size)];
    const pixels = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const i = 4 * (y * size + x);
            pixels[i] = Math.round(127.5 + 26 * (height(x - 1, y) - height(x + 1, y)));
            pixels[i + 1] = Math.round(127.5 + 26 * (height(x, y - 1) - height(x, y + 1)));
            pixels[i + 2] = pixels[i + 3] = 255;
        }
    }
    const map = new DataTexture(pixels, size, size);
    map.channel = 2;
    map.wrapS = map.wrapT = RepeatWrapping;
    map.generateMipmaps = true;
    map.minFilter = LinearMipmapLinearFilter;
    map.magFilter = LinearFilter;
    map.needsUpdate = true;
    return map;
}

const normalMap = masonryNormals();

/** @param {import('three').Texture | null} [map] */
function buildingMaterial(map = null) {
    return new MeshStandardMaterial({
        vertexColors: true,
        map,
        normalMap,
        roughnessMap: finishes,
        metalnessMap: finishes,
        metalness: 1,
    });
}

export const facadeMaterial = buildingMaterial();

/**
 * Adds the finish (uv1) and masonry grain (uv2) channels the facade material
 * reads. Expects position, normal and color attributes.
 * @param {import('three').BufferGeometry} geometry
 */
export function applyFinishes(geometry) {
    const colors = geometry.getAttribute('color');
    const uv = new Float32Array(colors.count * 2);
    const grain = new Float32Array(uv.length);
    const positions = geometry.getAttribute('position');
    const normals = geometry.getAttribute('normal');
    const color = new Color();
    const tiled = geometry.userData.surfaceVertices ?? 0;
    for (let i = 0; i < colors.count; i++) {
        const index =
            i < tiled ? 4 : (finishByColor.get(color.fromBufferAttribute(colors, i).getHex()) ?? 0);
        uv[2 * i] = (index + 0.5) / finishes.image.width;
        uv[2 * i + 1] = 0.5;
        // Constant UVs leave glass, metal and glazed tiles smooth. Project the
        // grain onto the dominant face plane in metres, independent of roof UVs.
        if (index !== 0 && index !== 3) continue;
        const span = index === 3 ? 1.28 : 0.64;
        const nx = Math.abs(normals.getX(i));
        const ny = Math.abs(normals.getY(i));
        const nz = Math.abs(normals.getZ(i));
        const x = positions.getX(i),
            y = positions.getY(i),
            z = positions.getZ(i);
        grain[2 * i] = (nx > Math.max(ny, nz) ? z : x) / span;
        grain[2 * i + 1] = (ny >= Math.max(nx, nz) ? z : y) / span;
    }
    geometry.setAttribute('uv2', new Float32BufferAttribute(grain, 2));
    geometry.setAttribute('uv1', new Float32BufferAttribute(uv, 2));
    return geometry;
}

const surfaceColors = {
    plaza: {
        default: '#b6aa94',
        stone: '#b6b0a4',
        asphalt: '#858786',
        unpaved: '#bca477',
        pavers: '#9b9386',
        cobbles: '#787977',
        brick: '#ebc96e',
        band: '#ebc96e',
    },
    path: {
        crossing: '#f5f4e9',
        yellow: '#e2bd58',
        default: '#b8aa93',
        stone: '#b6b0a4',
        asphalt: '#999386',
        unpaved: '#b6a27d',
    },
    cycleway: { default: '#84474e' },
    grass: { default: '#95ac60' },
    road: { default: '#777a73', stone: '#9b9386', unpaved: '#ae9c7e', paint: '#ede9d9' },
    seat: { default: '#997c60' },
    planter: { default: '#758450' },
    fountain: { default: '#446f77', stone: '#8f8e86' },
};

/**
 * @typedef {object} Surface A scene surface as surfaceColor reads it.
 * @property {keyof typeof surfaceColors} kind
 * @property {string} [material]
 */

/** @param {Surface} surface */
export function surfaceColor(surface) {
    const palette = surfaceColors[surface.kind];
    return palette[surface.material] ?? palette.default;
}

function grassTexture() {
    const size = 256;
    const pixels = new Uint8Array(size * size * 4);
    let seed = 71;
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const u = (x * 2 * Math.PI) / size,
                v = (y * 2 * Math.PI) / size;
            const patch = 12 * Math.sin(3 * u + 2 * v) * Math.cos(5 * v - u);
            const shade = 155 + patch + 75 * random();
            pixels.set(
                [shade + 12 * random(), shade, shade - 24 * random(), 255],
                4 * (y * size + x),
            );
        }
    }
    return repeatingTexture(pixels, size, 4, 4);
}

function repeatingTexture(pixels, size, width, length) {
    const map = new DataTexture(pixels, size, size);
    map.wrapS = map.wrapT = RepeatWrapping;
    map.repeat.set(1 / width, 1 / length);
    map.generateMipmaps = true;
    map.minFilter = LinearMipmapLinearFilter;
    map.magFilter = LinearFilter;
    map.anisotropy = 4;
    map.needsUpdate = true;
    return map;
}

// Eight courses in metres. Estimates from frames 054, 075 and 083.
/** @type {Map<string, [number, number, number]>} */
const paving = new Map([
    ['slabs', [0.4, 0.3, 512]],
    ['pavers', [0.2, 0.16, 512]],
    ['cobbles', [0.11, 0.1, 256]],
    ['brick', [0.2, 0.1, 256]],
]);

function pavingMaterial(color, kind, [width, length, size]) {
    const interlocking = kind === 'pavers';
    const count = 8;
    const albedo = new Uint8Array(size * size * 4);
    const relief = new Uint8Array(albedo.length);
    let seed = 37;
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
    const tones = Array.from({ length: count ** 2 }, random);
    for (let x = 0; x < size; x++) {
        const u = ((x + 0.5) * count) / size;
        // Two trapezoidal teeth per paver, continuous across the tile boundary.
        const phase = Math.abs(((u * 2) % 1) - 0.5);
        const offset = interlocking ? 0.094 * Math.min(1, Math.max(0, (0.3125 - phase) * 8)) : 0;
        for (let y = 0; y < size; y++) {
            const v = ((y + 0.5) * count) / size + offset;
            const row = Math.floor(v) % count;
            const col = kind === 'brick' ? u : u + (row % 2) / 2;
            const tone = tones[row * count + (Math.floor(col) % count)];
            const dx = Math.abs(col - Math.round(col)) * width;
            const dy = Math.abs(v - Math.round(v)) * length;
            const face = Math.min(1, Math.min(dx, dy) / 0.009);
            const grain = random() - 0.5;
            const shade = 120 + face * (85 + 34 * tone + 22 * grain);
            const i = 4 * (y * size + x);
            albedo.set([shade + 4, shade, shade - 6, 255], i);
            // Red stores height and green stores roughness. Mortar is matte.
            relief.set([face * (236 + 32 * grain), 250 - face * (37 + 46 * tone), 0, 255], i);
        }
    }
    const map = repeatingTexture(albedo, size, width * count, length * count);
    const bumpMap = repeatingTexture(relief, size, width * count, length * count);
    map.rotation = bumpMap.rotation = 0.63;
    return new MeshStandardMaterial({
        color,
        map,
        bumpMap,
        bumpScale: 0.003,
        roughnessMap: bumpMap,
    });
}

export function createSurfaceMaterials() {
    const materials = new Map();
    return (surface) => {
        const color = surfaceColor(surface);
        let kind = surface.material === 'band' ? 'brick' : surface.material;
        if (kind === 'stone') kind = surface.kind === 'road' ? 'pavers' : 'slabs';
        const dimensions = paving.get(kind);
        const key = `${color}/${kind}`;
        if (!materials.has(key)) {
            const material = dimensions
                ? pavingMaterial(color, kind, dimensions)
                : new MeshLambertMaterial({
                      color,
                      map: surface.kind === 'grass' ? grassTexture() : null,
                  });
            materials.set(key, material);
        }
        return materials.get(key);
    };
}

export function createFountainCeramic() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 64;
    const context = context2d(canvas);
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
    const context = context2d(canvas);
    context.fillStyle = masonry.shadow;
    context.fillRect(0, 0, 128, 128);
    for (let row = 0; row < 16; row++) {
        for (let col = -1; col < 16; col++) {
            const x = col * 8 + (row % 2) * 4;
            // Interlocking diamonds taper to isolated points below the ridge.
            const dx = Math.abs(((x + 4) % 64) - 32) / 8;
            const diamond = dx + Math.abs(row - 3);
            const base = (row + col) % 3 ? '#a15a46' : '#92513e';
            context.fillStyle =
                row === 0 || Math.abs(diamond - 4) <= 0.5
                    ? '#fff6dc'
                    : diamond <= 1.5 || (row === 6 && dx <= 1)
                      ? '#356c53'
                      : diamond <= 2.5
                        ? masonry.trim
                        : base;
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
