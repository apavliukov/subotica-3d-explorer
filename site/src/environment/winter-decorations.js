import { lawnDecorations } from './winter-decorations-lawn.js';
import {
    BoxGeometry,
    BufferGeometry,
    Float32BufferAttribute,
    IcosahedronGeometry,
    Mesh,
} from 'three';
import { detailGeometry, detailMaterial, taperedRod } from '../kit/detail-mesh.js';
import { diodeGeometry, glowGeometry, glowMaterial, wireGeometry } from '../kit/glow.js';

/** @import { Point, GlowPart } from '../kit/glow.js' */
/** @import { DetailPart } from '../kit/detail-mesh.js' */

// Estimated from the portico in D40 and the rails in D41 and D43.
const X = 91,
    Z = -54.6;
const fence = 3.75;
const turn = 2 * Math.PI;
/** @returns {Point} */
const polar = (a, r, y) => [r * Math.cos(a), y, r * Math.sin(a)];
const radius = (y) => 0.17 + (9.15 - y) * 0.394;

/** @param {DetailPart[]} parts */
function fir(parts) {
    parts.push([taperedRod([0, 0, 0], [0, 9, 0], 0.21, 0.04), '#49352c']);
    // Each spray has a drooping axis and two shorter tips curling out to its sides.
    const greens = ['#173630', '#214439', '#315046', '#26493d', '#39594c'];
    /** @type {number[][]} */
    const batches = greens.map(() => []);
    let seed = 41;
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
    for (let i = 0; i < 26; i++) {
        const y = 1.36 + i * 0.3,
            r = radius(y);
        const count = Math.ceil(7 + r * 6);
        for (let j = 0; j < count; j++) {
            const a = (turn * j) / count + i * 2.4;
            const reach = r * (0.88 + 0.17 * random());
            const h = y + 0.28 * random();
            const width = (reach * 3.9) / count;
            const root = polar(a, 0.06, h + 0.42);
            for (const k of [0, -1, 1]) {
                const b = a + (k * 2.5) / count;
                const base = k === 0 ? root : polar(a, reach * 0.45, h + 0.14);
                const tip = polar(b, reach * (k === 0 ? 1 : 0.96), h + random() * 0.38 - 0.17);
                const m = reach * (k === 0 ? 0.56 : 0.77);
                const w = width * (k === 0 ? 1 : 0.52);
                const ring = [
                    polar(b - w / m, m, h),
                    polar(b, m, h + 1.24 * w),
                    polar(b + w / m, m, h),
                    polar(b, m, h - w * 0.72),
                ];
                const batch = batches[Math.floor(random() * greens.length)];
                for (let n = 0; n < 4; n++) {
                    const p = ring[n],
                        q = ring[(n + 1) % 4];
                    batch.push(...base, ...q, ...p, ...tip, ...p, ...q);
                }
            }
        }
    }
    batches.forEach((positions, i) => {
        const geometry = new BufferGeometry();
        geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
        geometry.computeVertexNormals();
        parts.push([geometry, greens[i]]);
    });
    for (let i = 0; i < 12; i++) {
        const a = (i * turn) / 12;
        const green = '#22844b';
        parts.push([new BoxGeometry(0.07, 0.96, 0.07).translate(...polar(a, fence, 0.48)), green]);
        for (const y of [0.2, 0.44, 0.68, 0.92]) {
            const b = a + turn / 24;
            parts.push([
                new BoxGeometry(0.045, 0.065, 2 * fence * Math.sin(turn / 24))
                    .rotateY(-b)
                    .translate(...polar(b, fence * Math.cos(turn / 24), y)),
                green,
            ]);
        }
        if (i % 3 === 0)
            parts.push([taperedRod(polar(a, 1.45, 0), [0, 1.36, 0], 0.04, 0.04), '#343735']);
    }
}

/** @param {GlowPart[]} parts */
function trim(parts) {
    /** @type {Point[][]} */
    const ribbons = [],
        strings = [],
        stars = [];
    for (let i = 0; i < 10; i++) {
        const a = (i * turn) / 10;
        const path = Array.from({ length: 25 }, (_, j) => {
            const y = 9.17 - j * 0.3;
            return polar(
                a + 0.035 * Math.sin(j * 0.47 + i),
                radius(y) + 0.14 * Math.sin((j * Math.PI) / 24),
                y,
            );
        });
        ribbons.push(path);
        for (const j of [6, 12, 18, 23]) {
            const [x, y, z] = path[j];
            stars.push(
                Array.from({ length: 11 }, (_, n) => {
                    const r = n % 2 ? 0.055 : 0.135;
                    const [dx, , dz] = polar(a + Math.PI / 2, r * Math.sin((n * turn) / 10), 0);
                    return /** @type {Point} */ ([
                        x + dx,
                        y + r * Math.cos((n * turn) / 10),
                        z + dz,
                    ]);
                }),
            );
        }
    }
    for (let i = 0; i < 8; i++) {
        strings.push(
            Array.from({ length: 61 }, (_, j) => {
                const y = 1.85 + i * 0.84 + 0.17 * Math.sin((j * turn) / 10 + i);
                return polar((j * turn) / 60, radius(y) * 0.94, y);
            }),
        );
        for (let j = 0; j < 7; j++) {
            const y = 1.95 + i * 0.84 + 0.25 * Math.cos(j * 5 + i);
            parts.push([
                new IcosahedronGeometry(0.124, 1).translate(
                    ...polar((j * turn) / 7 + i * 2.4, radius(y), y),
                ),
                (i + j) % 2 ? '#b22636' : '#e3e6ed',
            ]);
        }
    }
    parts.push(
        [wireGeometry(ribbons, 0.069), '#c8d4e1', [0.21, 0.34, 0.61]],
        [diodeGeometry(ribbons, { spacing: 0.14, radius: 0.065 }), '#edf7ff', [1.5, 1.8, 2]],
        [wireGeometry(stars, 0.025), '#92afff', [0.17, 0.42, 2]],
        [wireGeometry(strings, 0.006), '#58615e'],
        [diodeGeometry(strings, { spacing: 0.23, radius: 0.029 }), '#faf5e6', [2, 1.75, 1.3]],
    );
}

/**
 * @param {import('three').Scene} scene
 * @param {import('./season.js').SeasonState} [season]
 * @param {import('./seasonal-obstacles.js').SeasonalObstacles} [obstacles]
 */
export function addWinterDecorations(scene, season, obstacles) {
    if (!season) return;
    /** @type {DetailPart[]} */
    const parts = [];
    /** @type {GlowPart[]} */
    const lights = [];
    fir(parts);
    trim(lights);
    const tree = new Mesh(detailGeometry(parts), detailMaterial);
    const ornaments = new Mesh(glowGeometry(lights), glowMaterial);
    tree.position.set(X, 0, Z);
    ornaments.position.copy(tree.position);
    tree.name = 'Theatre fir and fence';
    ornaments.name = 'Theatre fir lights';
    const lawn = lawnDecorations();
    for (const { parts, lights, x, z, angle } of lawn) {
        for (const [geometry] of [...parts, ...lights]) geometry.rotateY(-angle).translate(x, 0, z);
    }
    const bases = new Mesh(detailGeometry(lawn.flatMap((item) => item.parts)), detailMaterial);
    const figures = new Mesh(glowGeometry(lawn.flatMap((item) => item.lights)), glowMaterial);
    bases.name = 'Sleigh steps and presents';
    figures.name = 'Santa and sleigh';
    const meshes = [tree, ornaments, bases, figures];
    for (const mesh of meshes) mesh.userData.seasonal = true;
    scene.add(...meshes);
    // The lawn is permanently fenced. Only the fir takes up walkable paving.
    return season.subscribe((name) => {
        for (const mesh of meshes) {
            mesh.visible = name === 'winter';
            if (!mesh.visible) mesh.geometry.dispose();
        }
        if (name === 'winter')
            return obstacles?.add(
                (x, z, clearance) => Math.hypot(x - X, z - Z) < fence + 0.035 + clearance,
            );
    });
}
