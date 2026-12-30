// Electric light after sunset: windows, the floodlights of City Hall and the
// street lamps. No Three.js lights are involved. Light sources and floodlit
// faces carry a `nightLight` vertex attribute. Light that falls on the square
// comes from one small map of the ground, which every lit material reads.
// The sources behind the City Hall rules are in docs/CITY_HALL_MODEL.md.
import {
    BufferAttribute,
    Color,
    DataTexture,
    InstancedMesh,
    LinearFilter,
    Matrix4,
    Mesh,
    MeshBasicMaterial,
    MeshLambertMaterial,
    MeshStandardMaterial,
    RGFormat,
    Vector2,
    Vector3,
} from 'three';
import { chainShader } from '../kit/chain-shader.js';
import { GLOW_RANGE as RANGE } from '../kit/glow.js';
import { streetLamps } from './street-lamps.js';
import { glazing, masonry } from '../kit/materials.js';

const hex = (shade) => new Color(shade).getHex();
const GLASS = hex(masonry.glass);
const LAMP_PANE = hex('#ccc7ad');
const DIAL = hex(masonry.archStone);
const BRICK = hex(masonry.civicWall);
const PLINTH = hex(masonry.plinth);
const TRIM = hex(masonry.trim);
const PALE = new Set([masonry.trim, masonry.stone, masonry.archStone].map(hex));
const PANES = new Set(glazing.map(hex));

const CITY_HALL_FACADES = 'City Hall facades';
const CITY_HALL_ROOF = 'City Hall roof';
const CITY_HALL_TOWER = 'relation/21304031';
const CITY_ARMS = 'Subotica coat of arms';
// Height of the light and its strength on the ground, by lamp mesh.
const lanterns = new Map([
    ['Square lamps', { height: 3.6, power: 1 }],
    ...streetLamps.map(
        ({ name, height, power }) => /** @type {const} */ ([name, { height, power }]),
    ),
]);
const hallMeshes = new Set([CITY_HALL_FACADES, CITY_HALL_ROOF, CITY_HALL_TOWER, CITY_ARMS]);

/** @typedef {[red: number, green: number, blue: number, flood: number]} NightLight */

/** @type {NightLight} */
const OFF = [0, 0, 0, 0];
/** @type {(level: number) => NightLight} */
const flood = (level) => [0, 0, 0, Math.min(1, Math.max(0, level))];

const fraction = (value) => value - Math.floor(value);
const noise = (value) => fraction(Math.sin(value * 12.9898) * 43758.5453);

/**
 * Upper windows of City Hall: all lit, nearly alike, never exactly.
 * @returns {NightLight}
 */
function hallWindow(x, y, z) {
    const level = 0.56 + 0.16 * noise(Math.floor((x - 0.67 * z) / 1.6) + 31 * Math.floor(y / 4));
    return [level, level * 0.85, level * 0.58, 0];
}

// Main gable: from the ledge at 13.2 m to the crest at 24 m, on the line of
// the entrance frontage.
const [ENTRANCE, ENTRANCE_END] = [new Vector2(-9.61, -30.55), new Vector2(-27.4, -17.57)];
const along = ENTRANCE_END.clone().sub(ENTRANCE);
const width = along.length();
along.normalize();
function onMainGable(x, z) {
    const dx = x - ENTRANCE.x,
        dz = z - ENTRANCE.y;
    const u = dx * along.x + dz * along.y;
    return Math.abs(dx * along.y - dz * along.x) < 0.6 && u > -0.6 && u < width + 0.6;
}

/**
 * City Hall after dark. `y` is the height of one vertex, `low` and `x`, `z`
 * belong to its whole triangle. The fragment shader squares the flood level.
 * Every level is linear in height, so triangles of one wall agree.
 * @param {string} name
 * @param {number} shade
 * @param {number} y
 * @param {number} low
 * @param {number} x
 * @param {number} z
 * @returns {NightLight}
 */
export function cityHallLight(name, shade, y, low, x, z) {
    if (name === CITY_ARMS) return flood(0.62);
    if (name === CITY_HALL_ROOF) {
        if (shade === GLASS) return hallWindow(x, low, z);
        const gable = (shade === BRICK || shade === TRIM) && onMainGable(x, z);
        return gable ? flood(((shade === BRICK ? 0.8 : 1) * (24 - y)) / 10.8) : OFF;
    }
    const tower = name === CITY_HALL_TOWER;
    if (tower && low > 71.85) return [1.1, 0.98, 0.74, 0];
    if (tower && low > 49 && low < 53) return shade === DIAL ? [0.52, 0.46, 0.34, 0] : OFF;
    if (tower && low > 20) {
        if (shade === GLASS) return hallWindow(x, low, z);
        // Vertical strips of the shaft, lit from their foot, then the gallery.
        if (low < 38) return PALE.has(shade) ? flood(1.05 - (y - 20.8) / 42) : OFF;
        return PALE.has(shade) && low < 44 ? flood(0.6) : OFF;
    }
    // The arcades stand in front of closed shops and offices.
    if (shade === GLASS) return low < 4 ? [0.13, 0.1, 0.065, 0] : hallWindow(x, low, z);
    if (low < 4.4 && (PALE.has(shade) || shade === PLINTH)) return flood(1 - y / 6.5);
    if (low < 4.4) return OFF;
    if (shade === BRICK) return !tower && low > 11.5 ? flood((15.2 - y) / 4) : OFF;
    return PALE.has(shade) ? flood(low > 11.5 ? (15.6 - y) / 3.8 : 0.66) : OFF;
}

/** @type {readonly NightLight[]} */
const ROOMS = [
    [1, 0.66, 0.31, 0],
    [1, 0.74, 0.42, 0],
    [0.96, 0.56, 0.22, 0],
    [0.72, 0.78, 0.82, 0],
];

// Shops and offices fill the ground floors around the squares. At night they
// are closed and dark. Their glass starts below this height.
const UPPER_FLOORS = 3.5;

/** Other buildings light about a third of the rooms upstairs, the same ones on every visit. */
function roomLight(x, y, z, nx, nz) {
    if (y < UPPER_FLOORS) return OFF;
    const room = Math.floor((x * nz - z * nx) / 3.4);
    const seed = room + 57 * Math.floor((y + 0.7) / 3.4) + 13 * Math.round(4 * nx + 9 * nz);
    if (noise(seed) > 0.34) return OFF;
    const pick = noise(seed + 0.5);
    const [r, g, b] = ROOMS[pick > 0.93 ? 3 : Math.floor(pick * 3.2)];
    const level = 0.32 + 0.45 * noise(seed + 0.25);
    return /** @type {NightLight} */ ([r * level, g * level, b * level, 0]);
}

/** @param {Mesh} mesh */
function addNightLight(mesh) {
    const { position, normal, color: paint } = mesh.geometry.attributes;
    const light = new Uint8Array(position.count * 4);
    const color = new Color();
    const hall = hallMeshes.has(mesh.name);
    const lamp = lanterns.has(mesh.name);
    // Each relief polygon is a triangle fan whose first vertex names the pane.
    for (let i = 0; i < position.count; i += 3) {
        const shade = paint ? color.fromBufferAttribute(paint, i).getHex() : -1;
        const x = position.getX(i),
            y = position.getY(i),
            z = position.getZ(i);
        const low = Math.min(y, position.getY(i + 1), position.getY(i + 2));
        for (let j = i; j < i + 3; j++) {
            let value = OFF;
            if (lamp) value = shade === LAMP_PANE ? [2, 1.35, 0.68, 0] : OFF;
            else if (hall) value = cityHallLight(mesh.name, shade, position.getY(j), low, x, z);
            else if (PANES.has(shade)) value = roomLight(x, y, z, normal.getX(i), normal.getZ(i));
            for (let k = 0; k < 4; k++) light[4 * j + k] = Math.round((255 * value[k]) / RANGE);
        }
    }
    mesh.geometry.setAttribute('nightLight', new BufferAttribute(light, 4, true));
}

// The ground map covers the walk and its frontages at half a metre. Red holds
// the street lamps, green the light that City Hall throws on the paving.
const EXTENT = 128;
const SIZE = 512;
const REACH = 19;

/**
 * Relative light of one lantern on the ground `distance` metres away.
 * @param {number} distance
 * @param {number} [height] Height of the light. Taller lamps spread wider.
 */
export function lampPool(distance, height = 3.6) {
    // The spread adds the light that the square itself scatters back.
    const level = (1 + (distance / (1.22 * height)) ** 2) ** -1.35;
    // End the pool instead of adding a trace of light to the whole square.
    return level * Math.min(1, Math.max(0, (REACH - distance) / 9));
}

/**
 * @param {readonly { x: number, z: number, height: number, power: number }[]} lamps
 * @param {readonly (readonly number[])[]} walls Points along the foot of City Hall.
 */
export function streetLightMap(lamps, walls) {
    const pixels = new Uint8Array(SIZE * SIZE * 2);
    const scale = SIZE / (2 * EXTENT);
    /** @type {(points: readonly (readonly number[])[], channel: number, radius: number, level: (distance: number) => number, add: boolean) => void} */
    function stamp(points, channel, radius, level, add) {
        for (const [x, z] of points) {
            const u = (x + EXTENT) * scale - 0.5,
                v = (z + EXTENT) * scale - 0.5,
                reach = radius * scale;
            const left = Math.max(0, Math.ceil(u - reach)),
                right = Math.min(SIZE - 1, u + reach);
            const top = Math.max(0, Math.ceil(v - reach)),
                bottom = Math.min(SIZE - 1, v + reach);
            for (let row = top; row <= bottom; row++) {
                for (let column = left; column <= right; column++) {
                    const i = 2 * (row * SIZE + column) + channel;
                    const value = 255 * level(Math.hypot(column - u, row - v) / scale);
                    pixels[i] = add ? Math.min(255, pixels[i] + value) : Math.max(pixels[i], value);
                }
            }
        }
    }
    for (const { x, z, height, power } of lamps)
        stamp([[x, z]], 0, REACH, (distance) => power * lampPool(distance, height), true);
    stamp(walls, 1, 6, (distance) => Math.max(0, 1 - distance / 6) ** 2, false);
    const map = new DataTexture(pixels, SIZE, SIZE, RGFormat);
    map.minFilter = map.magFilter = LinearFilter;
    map.needsUpdate = true;
    return map;
}

/** Points every metre along the edges where `mesh` meets the pavement. */
function wallFoot(mesh) {
    const { position } = mesh.geometry.attributes;
    const points = [];
    const [a, b] = [new Vector3(), new Vector3()];
    for (let i = 0; i < position.count; i += 3) {
        for (let j = 0; j < 3; j++) {
            a.fromBufferAttribute(position, i + j);
            b.fromBufferAttribute(position, i + ((j + 1) % 3));
            if (a.y > 0.04 || b.y > 0.04) continue;
            const steps = Math.ceil(a.distanceTo(b));
            for (let step = 0; step <= steps; step++) {
                const t = steps ? step / steps : 0;
                points.push([a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t]);
            }
        }
    }
    return points;
}

// One walk per page: the shared materials and these uniforms live as long.
const uniforms = {
    streetLight: { value: /** @type {DataTexture | null} */ (null) },
    // Lamps and City Hall spill on the ground.
    streetPower: { value: new Vector2() },
    // Windows and lanterns, then floodlit stone.
    nightPower: { value: new Vector2() },
};
const state = { lit: false };
/** @type {WeakSet<import('three').Material>} */
const prepared = new WeakSet();

const POOLS = /* glsl */ `
{
  // vViewPosition points from the surface to the camera in view space.
  vec3 place = cameraPosition - vViewPosition * mat3(viewMatrix);
  vec2 pool = texture2D(streetLight, place.xz / ${(2 * EXTENT).toFixed(1)} + 0.5).rg * streetPower;
  float up = dot(normal, viewMatrix[1].xyz);
  // Lanterns hang above people and benches and just reach the lower crowns.
  pool.r *= (0.62 + 0.38 * up) * (1.0 - smoothstep(3.0, 8.0, place.y));
  pool.g *= (0.7 + 0.3 * up) * (1.0 - smoothstep(0.0, 3.0, place.y));
  totalEmissiveRadiance += diffuseColor.rgb
    * (pool.r * vec3(1.0, 0.66, 0.36) + pool.g * vec3(1.0, 0.86, 0.64));
}`;

const SOURCES = /* glsl */ `
totalEmissiveRadiance += ${RANGE.toFixed(1)} * nightPower.x * vNightLight.rgb;
{
  float level = ${RANGE.toFixed(1)} * vNightLight.a;
  totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.87, 0.66) * (nightPower.y * level * level);
}`;

/**
 * @param {import('three').Material} material
 * @param {boolean} source Whether its geometry carries `nightLight`.
 */
function prepare(material, source) {
    if (prepared.has(material)) return;
    prepared.add(material);
    chainShader(
        material,
        () => (state.lit ? `${source ? 'night-source' : 'night'} ` : ''),
        (shader) => {
            // Always: Three.js keeps the uniforms of the last compile when it
            // returns to a program it already has.
            Object.assign(shader.uniforms, uniforms);
            if (!state.lit) return;
            if (source) {
                shader.vertexShader = shader.vertexShader
                    .replace(
                        '#include <common>',
                        '#include <common>\nattribute vec4 nightLight;\nvarying vec4 vNightLight;',
                    )
                    .replace(
                        '#include <begin_vertex>',
                        '#include <begin_vertex>\nvNightLight = nightLight;',
                    );
            }
            shader.fragmentShader = shader.fragmentShader
                .replace(
                    '#include <common>',
                    `#include <common>
uniform sampler2D streetLight;
uniform vec2 streetPower;
${source ? 'uniform vec2 nightPower;\nvarying vec4 vNightLight;' : ''}`,
                )
                .replace(
                    '#include <emissivemap_fragment>',
                    `#include <emissivemap_fragment>${POOLS}${source ? SOURCES : ''}`,
                );
        },
    );
}

/** @type {Record<string, { night: [number, number], street: [number, number], splash: number }>} */
const powers = {
    golden: { night: [0.3, 0], street: [0, 0], splash: 0.9 },
    dusk: { night: [0.85, 0.5], street: [0.42, 0.16], splash: 0.45 },
    night: { night: [1, 0.85], street: [0.7, 0.26], splash: 0.12 },
};

/**
 * Prepares the electric light of the whole scene. It starts switched off.
 * @param {import('three').Scene} scene
 * @param {import('three').Material[]} [seasonal] Materials absent from the initial scene.
 * @returns {(time: string) => void} Sets the light for a time preset.
 */
export function eveningLights(scene, seasonal = []) {
    const lamps = [];
    const walls = [];
    /** @type {Set<import('three').Material>} */
    const sources = new Set();
    /** @type {Set<import('three').Material>} */
    const materials = new Set(seasonal);
    /** @type {{ color: Color, day: Color }[]} */
    const splashes = [];
    /** @type {import('three').Material | undefined} */
    let lantern;
    const matrix = new Matrix4();
    scene.traverse((mesh) => {
        if (!(mesh instanceof Mesh)) return;
        const lamp = lanterns.get(mesh.name);
        if (lamp && mesh instanceof InstancedMesh) {
            // Benches and trees share this material and have no lantern panes.
            lantern ??= /** @type {import('three').Material} */ (mesh.material).clone();
            mesh.material = lantern;
            for (let i = 0; i < mesh.count; i++) {
                mesh.getMatrixAt(i, matrix);
                lamps.push({
                    x: matrix.elements[12],
                    z: matrix.elements[14],
                    ...lamp,
                });
            }
        }
        if (mesh.name === CITY_HALL_FACADES) walls.push(...wallFoot(mesh));
        // The facade finishes mark every mesh that can hold glazing.
        if (lamp || mesh.name === CITY_ARMS || mesh.geometry.hasAttribute('uv1')) {
            addNightLight(mesh);
            sources.add(mesh.material);
        }
        // Decorations bring their own light, see kit/glow.js.
        else if (mesh.geometry.hasAttribute('nightLight')) sources.add(mesh.material);
        for (const material of [mesh.material].flat()) {
            if (material instanceof MeshStandardMaterial || material instanceof MeshLambertMaterial)
                materials.add(material);
            // Splash rings are unlit, so they would stay white in the dark.
            else if (material instanceof MeshBasicMaterial && material.transparent)
                splashes.push({ color: material.color, day: material.color.clone() });
        }
    });
    for (const material of materials) prepare(material, sources.has(material));
    uniforms.streetLight.value?.dispose();
    uniforms.streetLight.value = streetLightMap(lamps, walls);
    return (time) => {
        const power = powers[time];
        uniforms.nightPower.value.set(...(power?.night ?? [0, 0]));
        uniforms.streetPower.value.set(...(power?.street ?? [0, 0]));
        for (const { color, day } of splashes) color.copy(day).multiplyScalar(power?.splash ?? 1);
        if (state.lit === Boolean(power)) return;
        // Daylight keeps the plain shaders, so noon pays nothing.
        state.lit = Boolean(power);
        for (const material of materials) material.needsUpdate = true;
    };
}
