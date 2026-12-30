import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, MeshStandardMaterial, Raycaster, Vector3 } from 'three';
import scene from '../../../build/import/scene.json' with { type: 'json' };
import { createTowerGeometry } from '../../src/buildings/city-hall-facade.js';
import { createCityHallRoof } from '../../src/buildings/city-hall-roof.js';
import { must } from '../must.js';

test('roof meets the shaft and all five eave rings without gaps or folded slopes', () => {
    const part = must(scene.building_parts.find((p) => p.osm_id === 21304032));
    const rings = structuredClone(part.geometry.coordinates);
    const { attributes, userData } = must(createCityHallRoof(part)).geometry;
    const positions = attributes.position.array.subarray(0, userData.surfaceVertices * 3);
    assert.ok(attributes.position.count / 3 <= 12000);
    const edges = new Set();
    let area = 0;
    for (let i = 0; i < positions.length; i += 9) {
        const vertices = [0, 3, 6].map((offset) =>
            Array.from(positions.slice(i + offset, i + offset + 3)),
        );
        const [[x, , z], [u, , v], [s, , t]] = vertices;
        const projection = ((v - z) * (s - x) - (u - x) * (t - z)) / 2;
        // Vertical gables can round a few square millimeters below zero in Float32.
        assert.ok(projection > -0.0001, `inverted triangle ${i / 9}`);
        area += Math.abs(projection);
        for (let k = 0; k < 3; k++) {
            const a = vertices[k],
                b = vertices[(k + 1) % 3];
            if (!edges.delete(`${b} ${a}`)) {
                assert.ok(!edges.has(`${a} ${b}`));
                edges.add(`${a} ${b}`);
            }
        }
    }

    // Only the mapped perimeter and courtyard edges may remain unpaired.
    const expected = new Set();
    let footprint = 0;
    for (const ring of rings) {
        /**
         * @param {readonly number[]} point0
         */
        const vertex = ([x, z]) => {
            const meetsShaft = (x === 7 && z === -22.42) || (x === -0.11 && z === -17.2);
            return [x, meetsShaft ? 20 : 13.2, z].map(Math.fround);
        };
        for (let k = 1; k < ring.length; k++) {
            const [x, z] = ring[k - 1],
                [u, v] = ring[k];
            footprint += (z * u - x * v) / 2;
            expected.add(`${vertex(ring[k - 1])} ${vertex(ring[k])}`);
        }
    }
    assert.deepEqual(edges, expected);
    assert.ok(Math.abs(area - footprint) < 0.001);
    assert.deepEqual(part.geometry.coordinates, rings);
});

function pointsAt(position, height) {
    const points = new Set();
    for (let i = 0; i < position.count; i++) {
        if (position.getY(i) === Math.fround(height))
            points.add([position.getX(i), position.getZ(i)].join());
    }
    return points.size;
}

test('the gallery roof, copper hood and clock housing have eight sides', () => {
    const tower = must(
        createTowerGeometry(must(scene.building_parts.find((p) => p.osm_id === 21304031))),
    );
    for (const height of [43.27, 46.43, 52.75]) {
        assert.equal(pointsAt(tower.attributes.position, height), 8);
    }
});

test('the entrance turret stands right of the crest and below the clock gallery', () => {
    const part = must(scene.building_parts.find((p) => p.osm_id === 21304032));
    const {
        attributes: { position },
        userData,
    } = must(createCityHallRoof(part)).geometry;
    // Four wall corners and four hips above the flared skirt.
    assert.equal(pointsAt(position, 13.1), 4);
    assert.equal(pointsAt(position, 20.5), 4);
    const heights = position.array.filter((_, i) => i % 3 === 1);
    assert.equal(Math.max(...heights.slice(0, userData.surfaceVertices)), 24);
    const tip = Math.max(...heights);
    assert.ok(tip > 26 && tip < 29);
    const i = heights.indexOf(tip);
    const u = 0.808 * position.getX(i) - 0.589 * position.getZ(i);
    assert.ok(u < -12 && u > -21);
});

test('ceramic mapping stays on the roof and leaves the copper clock housing plain', () => {
    const tower = must(
        createTowerGeometry(must(scene.building_parts.find((p) => p.osm_id === 21304031))),
    );
    const roof = must(
        createCityHallRoof(must(scene.building_parts.find((p) => p.osm_id === 21304032))),
    );
    for (const geometry of [tower, roof.geometry]) {
        const { position, uv } = geometry.attributes;
        assert.equal(uv.count, position.count);
        assert.ok(uv.array.every(Number.isFinite));
        let tiled = 0;
        for (let i = 0; i < uv.count; i += 3) {
            const triangle = uv.array.subarray(i * 2, i * 2 + 6);
            if (triangle.every((value) => value === 0.5)) continue;
            const [a, b, c, d, e, f] = triangle;
            assert.ok(Math.abs((c - a) * (f - b) - (d - b) * (e - a)) > 1e-8);
            tiled++;
        }
        if (geometry === tower) assert.equal(tiled, 0);
        else assert.ok(tiled > 0 && tiled < position.count / 3);
    }
    tower.computeBoundingBox();
    assert.equal(must(tower.boundingBox).max.y, 76);
    assert.ok(tower.attributes.position.count / 3 <= 776 + 20000);
});

test('entrance tiles follow the ridge and descend on both sides', () => {
    const part = must(scene.building_parts.find((p) => p.osm_id === 21304032));
    const { position, uv } = must(createCityHallRoof(part)).geometry.attributes;
    const ring = part.geometry.coordinates[0];
    const [a, b] = ring.slice(24, 26);
    const crest = a.map((v, i) => (v + b[i]) / 2);
    const sides = new Set();
    for (let i = 0; i < position.count; i++) {
        if (
            position.getY(i) !== 24 ||
            Math.hypot(position.getX(i) - crest[0], position.getZ(i) - crest[1]) > 0.001
        )
            continue;
        if (uv.getY(i) === 0.5) continue; // Painted gable face.
        const start = i - (i % 3);
        const ridge = start === i ? start + 1 : start;
        assert.ok(Math.abs(uv.getY(i) - 0.98) < 0.001);
        assert.ok(Math.abs(uv.getY(ridge) - uv.getY(i)) < 0.001);
        const length = Math.hypot(
            position.getX(i) - position.getX(ridge),
            position.getZ(i) - position.getZ(ridge),
        );
        assert.ok(Math.abs(Math.abs(uv.getX(i) - uv.getX(ridge)) * 4 - length) < 0.001);
        const slope = i === start + 1 ? start + 2 : start + 1;
        assert.ok(uv.getY(slope) < uv.getY(i));
        sides.add(Math.sign(position.getX(slope) - crest[0]));
    }
    assert.equal(sides.size, 2);
});

test('the shield faces the square above the central entrance', () => {
    const part = must(scene.building_parts.find((p) => p.osm_id === 21304032));
    const image = /** @type {HTMLImageElement} */ ({ width: 240, height: 240 });
    const roof = must(createCityHallRoof(part, undefined, image));
    const arms = roof.getObjectByName('Subotica coat of arms');
    assert.ok(arms instanceof Mesh && arms.material instanceof MeshStandardMaterial);
    assert.equal(arms.material.map?.image, image);
    const [a, b] = part.geometry.coordinates[0].slice(24, 26);
    const center = new Vector3((a[0] + b[0]) / 2, 20.08, (a[1] + b[1]) / 2);
    const normal = arms.getWorldDirection(new Vector3());
    assert.ok(normal.x < 0 && normal.z < 0);
    assert.ok(arms.position.distanceTo(center.addScaledVector(normal, 0.24)) < 0.001);
    const { uv, position, normal: normals } = arms.geometry.attributes;
    assert.equal(uv.count, position.count);
    assert.ok(normals.getZ(0) > 0);
    assert.ok(uv.getX(0) < uv.getX(1) && uv.getY(0) > uv.getY(uv.count - 1));
    assert.equal(must(createCityHallRoof(part)).getObjectByName(arms.name), undefined);
});

test('east cupola has a ten-bay drum, three rolled seams and an open sun cross', () => {
    const part = must(scene.building_parts.find((p) => p.osm_id === 21304032));
    const roof = must(createCityHallRoof(part));
    const { position } = roof.geometry.attributes;
    const center = new Vector3(46 * 0.808 + 3 * 0.589, 25.88, -46 * 0.589 + 3 * 0.808);
    const ring = (height, inner = 0) => {
        const points = new Set();
        for (let i = 0; i < position.count; i++) {
            const x = position.getX(i),
                z = position.getZ(i);
            const radius = Math.hypot(x - center.x, z - center.z);
            if (position.getY(i) === Math.fround(height) && radius > inner && radius < 2.3)
                points.add([x, z].join());
        }
        return points.size;
    };
    assert.equal(ring(20.66, 1.95), 10);
    for (const height of [21.66, 22.2, 22.74]) assert.equal(ring(height), 24);

    // From either approach the viewer sees sky between the bars and the ring.
    for (const side of [-1, 1]) {
        const direction = new Vector3(-0.808 * side, 0, 0.589 * side).normalize();
        const hits = (x, y) => {
            const origin = center
                .clone()
                .add(new Vector3(0.589 * x, y, 0.808 * x))
                .addScaledVector(direction, -3);
            return new Raycaster(origin, direction, 0, 6).intersectObject(roof).length > 0;
        };
        assert.ok(hits(0, 0.2));
        assert.ok(hits(0.2, 0));
        assert.ok(hits(0.29, 0.29));
        assert.ok(!hits(0.18, 0.18));
    }
});
