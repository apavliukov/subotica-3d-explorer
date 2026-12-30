import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../../build/import/scene.json' with { type: 'json' };
import { createTheatre, theatreZones } from '../../src/buildings/theatre.js';
import { createCollisionCheck } from '../../src/world.js';
import { must } from '../must.js';

const theatre = must(scene.buildings.find((b) => b.osm_type === 'way' && b.osm_id === 77810121));
const korzo = must(scene.buildings.find((b) => b.ref === 50));
const blocked = createCollisionCheck(scene);

function area(ring) {
    return (
        Math.abs(
            ring.reduce((sum, [x, z], k) => {
                const [u, v] = ring[(k + 1) % ring.length];
                return sum + x * v - z * u;
            }, 0),
        ) / 2
    );
}

test('the three roof zones share a junction and cover the rounded parent', () => {
    const { historic, lower, upper } = must(theatreZones(theatre));
    const [, , , , join, peak, j] = historic;
    assert.deepEqual(j, lower[1]);
    assert.deepEqual(j, upper[4]);
    assert.deepEqual(peak, upper[5]);
    assert.deepEqual(lower[2], upper[3]);
    assert.ok(area([upper[3], j, peak]) < 1e-8);
    // The roof ridge and the square-facing glass stay on the original line.
    assert.ok(area([join, peak, lower[3]]) < 1e-8);
    assert.ok(Math.abs(peak[0] - 122.193) < 0.001 && Math.abs(peak[1] + 47.973) < 0.001);
    const total = area(historic) + area(lower) + area(upper);
    assert.ok(Math.abs(total - area(theatre.geometry.coordinates[0])) < 1e-8);
});

test('only the pinned theatre fallback can receive the model', () => {
    const geometry = structuredClone(theatre.geometry);
    geometry.coordinates[0][2][0] += 0.1;
    for (const change of [
        { osm_type: 'relation' },
        { osm_id: 673392489 },
        { osm_version: 16 },
        { height_m: { ...must(theatre.height_m), value: 12 } },
        { height_m: { value: 9, origin: 'observed' } },
        { geometry },
    ]) {
        assert.equal(createTheatre({ ...theatre, ...change }), null);
    }
});

test('the visible mesh has the two flat roofs, entrance ridge and grounded columns', () => {
    const before = structuredClone(theatre);
    const { position, normal } = must(createTheatre(theatre)).geometry.attributes;
    assert.deepEqual(theatre, before);
    assert.ok(position.array.every(Number.isFinite));
    assert.ok(normal.array.every(Number.isFinite));
    const { lower, upper } = must(theatreZones(theatre));
    const heights = [];
    const bases = [];
    const roofs = new Map([
        [9, 0],
        [22.43, 0],
    ]);
    for (let k = 0; k < position.count; k += 3) {
        const triangle = [k, k + 1, k + 2].map((index) => {
            const [x, y, z] = position.array.slice(index * 3, index * 3 + 3);
            heights.push(y);
            return [x, z, y];
        });
        for (const [height, total] of roofs) {
            if (
                triangle.every(([, , y]) => Math.abs(y - height) < 1e-4) &&
                normal.array[k * 3 + 1] > 0.99
            ) {
                roofs.set(height, total + area(triangle));
            }
        }
        if (triangle.every(([, , y]) => Math.abs(y) < 1e-5)) {
            for (const [x, z] of triangle) {
                assert.ok(blocked(x, z));
                bases.push([x, z]);
            }
        }
    }
    assert.ok(Math.abs(must(roofs.get(9)) - area(lower)) < 0.001);
    assert.ok(Math.abs(must(roofs.get(22.43)) - area(upper)) < 0.001);
    assert.ok(heights.some((y) => Math.abs(y - 15.9) < 1e-4));
    assert.ok(Math.abs(Math.max(...heights) - 22.43) < 1e-4);
    assert.equal(Math.min(...heights), 0);
    // Disjoint ground contacts along the western frontage, independent of tessellation.
    const [a, b] = must(theatreZones(theatre)).historic;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const along = bases.map(
        ([x, z]) => ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / length,
    );
    along.sort((x, y) => x - y);
    assert.equal(along.filter((u, k) => k === 0 || u - along[k - 1] > 0.8).length, 6);
    assert.ok(along[0] > 0 && along[along.length - 1] < length);
    for (const [x, z] of [
        [70, -55],
        [83.19, -2.22],
        [103, -74],
        [66, -30],
    ]) {
        assert.equal(blocked(x, z), false);
    }
});

test('both portico slopes meet the glass at the ridge and at each eave', () => {
    const { position, normal } = must(createTheatre(theatre)).geometry.attributes;
    const [a, b, , , join, peak, j] = must(theatreZones(theatre)).historic;
    const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const along = ([x, z]) => ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / span;
    const t = (14.9 - along(peak)) / (along(join) - along(peak));
    const right = peak.map((v, i) => v + t * (join[i] - v));
    for (const [[x, z], height] of [
        [j, 13.8],
        [peak, 15.9],
        [right, 13.8],
    ]) {
        const slopes = new Set();
        for (let i = 0; i < position.count; i++) {
            if (normal.getY(i) < 0.9 || Math.abs(position.getY(i) - height) > 0.001) continue;
            if (Math.hypot(position.getX(i) - x, position.getZ(i) - z) < 0.001)
                slopes.add(Math.sign(normal.getZ(i)));
        }
        assert.equal(slopes.size, height === 15.9 ? 2 : 1);
    }
});

test('three separated lines of lettering face the square above the columns', () => {
    const { position, normal } = must(createTheatre(theatre)).geometry.attributes;
    const [a, b] = must(theatreZones(theatre)).historic;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = (b[0] - a[0]) / length,
        dz = (b[1] - a[1]) / length;
    /** @type {number[][]} */
    const rows = [[], [], []];
    for (let i = 0; i < position.count; i++) {
        const x = position.getX(i) - a[0],
            z = position.getZ(i) - a[1];
        const y = position.getY(i);
        if (y < 11.47 || y > 13.45 || Math.abs(z * dx - x * dz - 0.1) > 0.001) continue;
        assert.ok(normal.getZ(i) * dx - normal.getX(i) * dz > 0.99);
        rows[Math.floor((y - 11.47) / 0.72)].push(x * dx + z * dz);
    }
    for (const [i, row] of rows.entries()) {
        const width = Math.max(...row) - Math.min(...row);
        assert.ok(Math.abs(width - (i === 1 ? 5.8 : 10)) < 0.2);
        assert.ok(Math.abs(Math.max(...row) + Math.min(...row) - 14.9) < 0.1);
    }
});

test('Korzo has nine aligned recessed windows per row after the glazed strip', () => {
    const { position } = must(createTheatre(korzo)).geometry.attributes;
    assert.ok(position.array.every(Number.isFinite));
    const [h, , , , g] = korzo.geometry.coordinates[0];
    assert.deepEqual(h, must(theatreZones(theatre)).lower[3]);
    assert.equal(blocked(145, -60), true);
    assert.equal(blocked(145, -73), false);
    assert.equal(createTheatre({ ...korzo, osm_version: 7 }), null);
    assert.equal(createTheatre({ ...korzo, geometry: theatre.geometry }), null);
    const dx = h[0] - g[0],
        dz = h[1] - g[1];
    const length = Math.hypot(dx, dz);
    const rows = [new Set(), new Set()];
    for (let i = 0; i < position.count; i++) {
        const x = position.getX(i) - g[0],
            z = position.getZ(i) - g[1];
        const depth = (z * dx - x * dz) / length;
        const along = (x * dx + z * dz) / length;
        if (Math.abs(depth + 0.31) > 0.001 || along < 0 || along > length) continue;
        const y = position.getY(i);
        assert.ok(along > 5.2 && y > 0 && y < 9);
        rows[Number(y > 4)].add(Math.round(along * 100));
    }
    assert.equal(rows[0].size, 18); // Two jambs per opening.
    assert.deepEqual(rows[0], rows[1]);
});

test('the porch and stepped right wing leave a paved route around the corner', () => {
    const [a, b] = must(theatreZones(theatre)).historic;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = (b[0] - a[0]) / length,
        dz = (b[1] - a[1]) / length;
    const point = (u, v) => [a[0] + dx * u + dz * v, a[1] + dz * u - dx * v];
    for (let u = -1; u < 20; u += 0.1) assert.equal(blocked(...point(u, 2)), false);
    // Walk outside the uninterrupted yellow and white frontage. The filled
    // triangle near C used to admit the player through the side wall.
    const [, , d, e] = theatre.geometry.coordinates[0];
    const side = Math.hypot(e[0] - d[0], e[1] - d[1]);
    for (let t = -0.3; t < 0.9; t += 0.025) {
        const x = d[0] + t * (e[0] - d[0]),
            z = d[1] + t * (e[1] - d[1]);
        assert.ok(blocked(x, z));
        assert.equal(blocked(x - (e[1] - d[1]) / side, z + (e[0] - d[0]) / side), false);
    }
    for (const u of [0.75, 3.43, 6.11, 8.79, 11.47, 14.15]) assert.ok(blocked(...point(u, 0.61)));
    for (const [u, v] of [
        [6, 3.2],
        [13.8, 4.65],
        [15.45, 7],
        [16.4, 13.1],
    ]) {
        assert.ok(blocked(...point(u, v)));
    }
    const { position } = must(must(createTheatre(theatre)).forecourt).attributes;
    const corners = new Set();
    for (let k = 0; k < position.count; k++) {
        const x = position.getX(k) - a[0],
            z = position.getZ(k) - a[1];
        corners.add([(x * dx + z * dz).toFixed(2), (x * dz - z * dx).toFixed(2)].join());
    }
    for (const corner of ['14.90,3.20', '14.90,4.65', '18.30,4.65']) assert.ok(corners.has(corner));
});

test('the right corner, colour break and stage follow one straight frontage', () => {
    const { forecourt, geometry } = must(createTheatre(theatre));
    const [join, end] = must(theatreZones(theatre)).upper;
    const dx = end[0] - join[0],
        dz = end[1] - join[1];
    const length = Math.hypot(dx, dz);
    const onLine = (x, z) => Math.abs((x - join[0]) * dz - (z - join[1]) * dx) < 0.001;
    const paving = must(forecourt).attributes.position;
    const corner = Array.from({ length: paving.count }, (_, k) => [
        paving.getX(k),
        paving.getZ(k),
    ]).find(([x, z]) => onLine(x, z));
    assert.ok(corner);
    const run = Math.hypot(join[0] - corner[0], join[1] - corner[1]);
    assert.ok(run > 13 && run < 14);
    const { position } = geometry.attributes;
    const spans = [];
    for (let i = 0; i < position.count; i += 3) {
        const points = [i, i + 1, i + 2].map((k) => [position.getX(k), position.getZ(k)]);
        if (!points.every(([x, z]) => onLine(x, z))) continue;
        const along = points.map(([x, z]) => ((x - join[0]) * dx + (z - join[1]) * dz) / length);
        spans.push([Math.min(...along), Math.max(...along)]);
    }
    for (const [a, b] of [
        [-run, 0],
        [0, length],
    ]) {
        assert.ok(
            spans.some(([start, end]) => Math.abs(start - a) < 0.001 && Math.abs(end - b) < 0.001),
        );
    }
});

test('Korzo glazing turns into the block above the seam without the high roof overhanging it', () => {
    const [g, f, , , end] = korzo.geometry.coordinates[0];
    const { upper } = must(theatreZones(theatre));
    const turn = upper[3];
    assert.ok(area([g, turn, f]) < 1e-8);
    const depth = Math.hypot(turn[0] - g[0], turn[1] - g[1]);
    const width = Math.hypot(end[0] - g[0], end[1] - g[1]);
    assert.ok(depth > 12 && depth < 14);
    const dot = (end[0] - g[0]) * (turn[0] - g[0]) + (end[1] - g[1]) * (turn[1] - g[1]);
    assert.ok(Math.abs(dot / (depth * width)) < 0.04);
    const { position } = must(createTheatre(korzo)).geometry.attributes;
    for (const [x, z] of [g, turn]) {
        const heights = new Set();
        for (let i = 0; i < position.count; i++) {
            if (Math.hypot(position.getX(i) - x, position.getZ(i) - z) < 0.001) {
                heights.add(position.getY(i).toFixed(1));
            }
        }
        assert.ok(heights.has('9.0') && heights.has('18.3'));
    }
    // Allow the projecting 5 cm mullions at the high roof edge.
    const stage = must(createTheatre(theatre)).geometry.attributes.position;
    for (let i = 0; i < stage.count; i++) {
        if (stage.getY(i) > 18.31) assert.ok(stage.getZ(i) >= turn[1] - 0.051);
    }
});
