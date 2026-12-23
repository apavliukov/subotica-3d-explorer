// Measures how much sky each point of the walk sees, for the shading in
// src/render/sky-shading.js. The Vite plugin in vite.config.js runs it, so the
// volume always matches the buildings of the same build.
import { Vector3 } from 'three';
import { hidesSky, SKY_GRID } from '../src/render/sky-shading.js';

const DIRECTIONS = 16;
// Roofs farther than this, in metres, hide little of the sky.
const REACH = 60;
// A sample this far below the roof, in metres, still counts as open air.
const TOLERANCE = 0.6;
// Values are rounded to this step, 1.6% of the range: the file halves and the
// filtering between samples hides the steps.
const ROUNDING = 4;
// Stands for the inside of buildings, which nothing should read.
const INSIDE = 140;

/** The height of the highest surface over each cell of the ground. */
function heightField(scene, { extent, cell }) {
    const side = (2 * extent) / cell;
    const heights = new Float32Array(side * side);
    const corner = [new Vector3(), new Vector3(), new Vector3()];
    scene.updateMatrixWorld(true);
    scene.traverse((object) => {
        if (!hidesSky(object)) return;
        const { index, attributes } = object.geometry;
        const count = index ? index.count : attributes.position.count;
        for (let first = 0; first < count; first += 3) {
            for (let i = 0; i < 3; i++) {
                corner[i]
                    .fromBufferAttribute(
                        attributes.position,
                        index ? index.getX(first + i) : first + i,
                    )
                    .applyMatrix4(object.matrixWorld);
                corner[i].x = (corner[i].x + extent) / cell;
                corner[i].z = (corner[i].z + extent) / cell;
            }
            raiseTriangle(heights, side, corner);
        }
    });
    return heights;
}

/**
 * @param {Float32Array} heights
 * @param {number} side
 * @param {Vector3[]} corners
 */
function raiseTriangle(heights, side, [a, b, c]) {
    const area = (b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z);
    // Vertical walls cover no ground.
    if (Math.abs(area) < 1e-3) return;
    const west = Math.max(0, Math.floor(Math.min(a.x, b.x, c.x)));
    const east = Math.min(side - 1, Math.ceil(Math.max(a.x, b.x, c.x)));
    const north = Math.max(0, Math.floor(Math.min(a.z, b.z, c.z)));
    const south = Math.min(side - 1, Math.ceil(Math.max(a.z, b.z, c.z)));
    for (let row = north; row <= south; row++) {
        for (let column = west; column <= east; column++) {
            const x = column + 0.5 - a.x;
            const z = row + 0.5 - a.z;
            const u = (x * (c.z - a.z) - (c.x - a.x) * z) / area;
            const v = ((b.x - a.x) * z - x * (b.z - a.z)) / area;
            if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
            const height = a.y + u * (b.y - a.y) + v * (c.y - a.y);
            const at = row * side + column;
            if (height > heights[at]) heights[at] = height;
        }
    }
}

/**
 * The share of the sky, weighted as on flat ground, that each grid point sees:
 * 255 is open sky. Rows go east, then south, then up.
 * @param {import('three').Object3D} scene
 */
export function bakeSky(scene, grid = SKY_GRID) {
    const { extent, cell, layer, layers } = grid;
    const side = (2 * extent) / cell;
    const heights = heightField(scene, grid);
    const volume = new Uint8Array(side * side * layers);
    const open = new Uint8Array(volume.length);

    /** @type {number[]} */
    const steps = [];
    for (let step = 1; step * cell < REACH; step = Math.max(step + 1, step * 1.18)) {
        steps.push(step);
    }
    const ridge = new Float32Array(steps.length);
    const seen = new Float32Array(layers);
    for (let row = 0; row < side; row++) {
        for (let column = 0; column < side; column++) {
            seen.fill(0);
            for (let direction = 0; direction < DIRECTIONS; direction++) {
                const angle = (2 * Math.PI * (direction + 0.5)) / DIRECTIONS;
                const [east, south] = [Math.cos(angle), Math.sin(angle)];
                // Plain loops: iterators made this bake ten times slower.
                for (let i = 0; i < steps.length; i++) {
                    const x = Math.floor(column + 0.5 + east * steps[i]);
                    const z = Math.floor(row + 0.5 + south * steps[i]);
                    const outside = x < 0 || z < 0 || x >= side || z >= side;
                    ridge[i] = outside ? 0 : heights[z * side + x];
                }
                for (let level = 0; level < layers; level++) {
                    // The steepest line to a roof bounds the visible sky.
                    let slope = 0;
                    for (let i = 0; i < steps.length; i++) {
                        slope = Math.max(slope, (ridge[i] - level * layer) / (steps[i] * cell));
                    }
                    seen[level] += 1 / (1 + slope * slope);
                }
            }
            for (let level = 0; level < layers; level++) {
                if (heights[row * side + column] > level * layer + TOLERANCE) continue;
                const at = (level * side + row) * side + column;
                open[at] = 1;
                volume[at] = (255 * seen[level]) / DIRECTIONS;
            }
        }
    }
    fillInside(volume, open, side, layers);
    // Everything beyond the volume reads its border, so the border is open sky.
    for (let level = 0; level < layers; level++) {
        for (let i = 0; i < side; i++) {
            for (const [row, column] of [
                [0, i],
                [side - 1, i],
                [i, 0],
                [i, side - 1],
            ]) {
                volume[(level * side + row) * side + column] = 255;
            }
        }
    }
    for (let at = 0; at < volume.length; at++) {
        volume[at] = Math.min(255, Math.round(volume[at] / ROUNDING) * ROUNDING);
    }
    return volume;
}

// Spreads the open air three cells into the buildings, so that filtering
// between cells at a wall never reads the inside.
function fillInside(volume, open, side, layers) {
    for (let pass = 0; pass < 3; pass++) {
        /** @type {[number, number][]} */
        const filled = [];
        for (let level = 0; level < layers; level++) {
            for (let row = 1; row < side - 1; row++) {
                for (let column = 1; column < side - 1; column++) {
                    const at = (level * side + row) * side + column;
                    if (open[at]) continue;
                    let sum = 0;
                    let count = 0;
                    for (let dz = -1; dz <= 1; dz++) {
                        for (let dx = -1; dx <= 1; dx++) {
                            const next = at + dz * side + dx;
                            if (!open[next]) continue;
                            sum += volume[next];
                            count++;
                        }
                    }
                    if (count) filled.push([at, sum / count]);
                }
            }
        }
        for (const [at, value] of filled) {
            volume[at] = value;
            open[at] = 1;
        }
    }
    for (let at = 0; at < volume.length; at++) if (!open[at]) volume[at] = INSIDE;
}
