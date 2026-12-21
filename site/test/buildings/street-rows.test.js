import assert from 'node:assert/strict';
import test from 'node:test';
import scene from '../../../build/import/scene.json' with { type: 'json' };
import { createLandmarkFacade } from '../../src/buildings/landmark-facades.js';
import { hiddenYard, streetRow } from '../../src/buildings/street-rows.js';
import { createCollisionCheck, movePlayer } from '../../src/world.js';
import { createFurnitureCollisionCheck } from '../../src/environment/street-furniture.js';
import { must } from '../must.js';
import { modelledFacade } from './modelled-facade.js';

const byRef = (ref) => must(scene.buildings.find((b) => b.ref === ref));

test('the demo keeps the survey intact and hides three yard buildings', () => {
    assert.deepEqual(
        scene.buildings
            .filter(hiddenYard)
            .map((b) => b.ref)
            .sort(),
        [59, 66, 79],
    );
    assert.equal(scene.buildings.length, 79);
    assert.equal(scene.buildings.filter(streetRow).length, 38);
    for (const [height, refs] of /** @type {[number, number[]][]} */ ([
        [4.55, [89, 77, 58, 33, 71, 41, 43, 45, 54, 55, 57, 72, 73, 80, 81, 85, 97]],
        [7.85, [83, 30, 62, 93, 95, 38, 48, 92, 96]],
        [9.7, [88]],
        [10.5, [34]],
        [11.8, [86]],
        [12.3, [94]],
        [19.8, [51]],
        [11.15, [67]],
        [13, [52, 70]],
        [17.75, [17]],
        [24.35, [40, 25, 22]],
    ])) {
        for (const ref of refs) {
            const building = byRef(ref);
            const copy = structuredClone(building);
            const { geometry, wallHeight } = modelledFacade(building);
            assert.ok(Math.abs(must(wallHeight) - height) < 0.001);
            assert.ok(geometry.attributes.position.array.every(Number.isFinite));
            assert.deepEqual(building, copy);
            assert.equal(streetRow({ ...building, osm_version: 0 }), null);
            for (const v of copy.geometry.coordinates[0]) v[0] += 0.1;
            assert.equal(streetRow(copy), null);
        }
    }
});

test('the arcade leads to the courtyard and back while the piers and shop stay solid', () => {
    const outside = createCollisionCheck(scene);
    const furniture = createFurnitureCollisionCheck(scene);
    const blocked = (x, z) => outside(x, z) || furniture(x, z);
    const player = { x: 8, z: -146 };
    for (const [x, z] of [
        [3.8, -139.4],
        [-2.3, -133],
        [-4.5, -130.5],
        [-2.3, -133],
        [3.8, -139.4],
        [8, -146],
    ]) {
        movePlayer(player, x - player.x, z - player.z, blocked);
        assert.ok(Math.hypot(player.x - x, player.z - z) < 0.01);
    }
    assert.ok(blocked(6.65, -139.75));
    assert.ok(blocked(6, -136));
    assert.ok(blocked(-179, 6));
    const changed = structuredClone(scene);
    must(changed.buildings.find((b) => b.ref === 40)).osm_version++;
    assert.ok(createCollisionCheck(changed)(1, -137));
});

test('only the outer wings of ref 86 have projecting roofs above the glass', () => {
    const block = byRef(86);
    assert.equal(block.geometry.coordinates.length, 3);
    const { geometry, wallHeight } = must(streetRow(block));
    const { position, normal } = geometry.attributes;
    const wings = new Set();
    for (let i = 0; i < position.count; i++) {
        if (position.getY(i) <= wallHeight + 0.01) continue;
        assert.ok(normal.getY(i) > 0);
        const z = position.getZ(i);
        assert.ok(z < 160.38 || z > 174.53);
        wings.add(z < 160.38 ? 'north' : 'south');
    }
    assert.equal(wings.size, 2);
    const changed = structuredClone(block);
    changed.geometry.coordinates.pop();
    assert.equal(streetRow(changed), null);
    assert.equal(streetRow({ ...block, osm_type: 'way' }), null);
});

test('the high row and the two-storey gate meet the adjoining eaves', () => {
    assert.equal(must(streetRow(byRef(51))).wallHeight, must(byRef(31).height_m).value);
    assert.equal(must(streetRow(byRef(34))).wallHeight, modelledFacade(byRef(24)).wallHeight);
    assert.equal(must(streetRow(byRef(70))).wallHeight, modelledFacade(byRef(44)).wallHeight);
});

for (const [ref, exposed, shared] of /** @type {[number, number[], number[]][]} */ ([
    [27, [0, 1], []],
    [28, [5, 6, 7, 8, 9], [2, 4]],
    [41, [0, 2, 5], [1, 3]],
    [54, [1, 2, 4], [3]],
    [55, [0, 1, 3, 4, 5], [2, 7]],
    [72, [7], [1, 6]],
    [80, [1], [0]],
    [81, [2, 3, 5, 6], [1, 7]],
])) {
    test(`Age Mamužića and school approach ${ref} keeps windows off party walls`, () => {
        const building = byRef(ref);
        const [ring] = building.geometry.coordinates;
        const { position, normal } = modelledFacade(building).geometry.attributes;
        // Check the glazing plane along each directed wall, excluding corner trim.
        function hasGlass(edge) {
            const [x, z] = ring[edge],
                [a, b] = ring[edge + 1];
            const length = Math.hypot(a - x, b - z);
            const dx = (a - x) / length,
                dz = (b - z) / length;
            const depth = ref === 27 ? 0.055 : 0.08;
            for (let i = 0; i < position.count; i++) {
                const u = position.getX(i) - x,
                    v = position.getZ(i) - z;
                const along = u * dx + v * dz;
                if (
                    along > 0.25 &&
                    along < length - 0.25 &&
                    Math.abs(v * dx - u * dz - depth) < 0.001 &&
                    normal.getZ(i) * dx - normal.getX(i) * dz > 0.999
                )
                    return true;
            }
            return false;
        }
        for (const edge of exposed) assert.ok(hasGlass(edge), `missing windows on edge ${edge}`);
        for (const edge of shared) assert.ok(!hasGlass(edge), `shared edge ${edge}`);
        const changed = structuredClone(building);
        changed.geometry.coordinates[0][exposed[0]][0] += 0.1;
        assert.equal(createLandmarkFacade(changed), null);
    });
}

test('the scalloped gable rises above the roof without raising the wall', () => {
    const { geometry, wallHeight } = must(streetRow(byRef(54)));
    const { position } = geometry.attributes;
    const peaks = new Set();
    for (let i = 0; i < position.count; i++) {
        if (position.getY(i) > wallHeight + 2.4) peaks.add(position.getX(i));
    }
    assert.ok(peaks.size > 0);
    assert.equal(wallHeight, 4.55);
});

test('the closed garden gate leaves the pavement free and requires both snapshot anchors', () => {
    const blocked = createCollisionCheck(scene);
    const [x, z] = [68.305, 110.59];
    assert.ok(blocked(x, z));
    assert.ok(!blocked(x - 1, z + 0.67));
    const player = { x: x - 1, z: z + 0.67 };
    movePlayer(player, 2, -1.34, blocked);
    assert.ok(player.x < x);
    for (const ref of [54, 72]) {
        const changed = structuredClone(scene);
        must(changed.buildings.find((b) => b.ref === ref)).osm_version++;
        assert.ok(!createCollisionCheck(changed)(x, z));
    }
});

test('the second yard closes at the lane without blocking the turn', () => {
    const blocked = createCollisionCheck(scene);
    const obstacles = [
        [68, 133],
        [71.75, 133.85],
        [71.285, 139.645],
    ];
    for (const [x, z] of obstacles) assert.ok(blocked(x, z));
    const player = { x: 79, z: 132 };
    for (const [x, z] of [
        [78, 138],
        [76, 140],
        [74, 142],
        [72, 142],
    ]) {
        movePlayer(player, x - player.x, z - player.z, blocked);
        assert.ok(Math.hypot(player.x - x, player.z - z) < 0.01);
    }
    for (const ref of [55, 80]) {
        const changed = structuredClone(scene);
        must(changed.buildings.find((b) => b.ref === ref)).osm_version++;
        const stale = createCollisionCheck(changed);
        for (const [x, z] of obstacles) assert.ok(!stale(x, z));
    }
});

test('the long ochre facade also checks anchors across the ring closure', () => {
    const building = structuredClone(byRef(86));
    building.geometry.coordinates[0][4][1] += 0.1;
    assert.equal(streetRow(building), null);
});

test('the black gate closes the hotel driveway between refs 69 and 71', () => {
    const blocked = createCollisionCheck(scene);
    const [x, z] = [-51.995, -132.105];
    for (const along of [-1.4, 0, 1.4]) {
        const u = x + along * 0.69,
            v = z - along * 0.72;
        assert.ok(blocked(u, v));
        const player = { x: u + 1.44, z: v + 1.38 };
        assert.ok(!blocked(player.x, player.z));
        movePlayer(player, -2.88, -2.76, blocked);
        assert.ok(player.x > u && player.z > v);
    }
    for (const ref of [69, 71]) {
        const changed = structuredClone(scene);
        must(changed.buildings.find((b) => b.ref === ref)).osm_version++;
        assert.ok(!createCollisionCheck(changed)(x, z));
    }
});

test('both entrance gates close the yards but leave Age Mamužića open', () => {
    const blocked = createCollisionCheck(scene);
    for (const [a, b, x, z] of [
        [27, 54, 59.375, 97.58],
        [28, 41, 45.67, 96.005],
    ]) {
        assert.ok(blocked(x, z));
        for (const ref of [a, b]) {
            const changed = structuredClone(scene);
            must(changed.buildings.find((b) => b.ref === ref)).osm_version++;
            assert.equal(createCollisionCheck(changed)(x, z), false);
        }
    }
    for (const point of [
        [51, 94],
        [54, 98],
        [57, 102],
    ])
        assert.equal(blocked(...point), false);
});

test('a gate closes the lane between 78 and 63 into the hotel yard', () => {
    const blocked = createCollisionCheck(scene);
    const gate = [-97.09, -111.76];
    assert.ok(blocked(...gate));
    for (const ref of [78, 63]) {
        const changed = structuredClone(scene);
        must(changed.buildings.find((b) => b.ref === ref)).osm_version++;
        assert.equal(createCollisionCheck(changed)(...gate), false);
    }
    // The walker stops at the gate instead of entering the yard.
    const position = { x: -99.5, y: 1.65, z: -108 };
    for (let i = 0; i < 40; i++) movePlayer(position, 0.25, -0.4, blocked);
    assert.ok(position.z > -113);
    assert.equal(blocked(-104, -108), false);
});

test('grey block rear windows clear the shops and follow the courtyard returns', () => {
    for (const [ref, edge, bays, rows] of [
        [25, 1, 2, 4],
        [25, 3, 2, 5],
        [25, 14, 4, 5],
        [22, 1, 1, 5],
        [22, 7, 4, 2],
        [40, 2, 1, 5],
    ]) {
        const building = structuredClone(byRef(ref));
        const [ring] = building.geometry.coordinates;
        const [x, z] = ring[edge],
            [a, b] = ring[edge + 1];
        const length = Math.hypot(a - x, b - z);
        const { position } = must(streetRow(building)).geometry.attributes;
        let panes = 0;
        for (let i = 0; i < position.count; i += 6) {
            const u = position.getX(i) - x,
                v = position.getZ(i) - z;
            const along = (u * (a - x) + v * (b - z)) / length;
            const depth = (v * (a - x) - u * (b - z)) / length;
            if (along <= 0 || along >= length || Math.abs(depth - 0.08) > 0.001) continue;
            assert.ok(position.getY(i) > (rows === 2 ? 17.75 : rows === 4 ? 9 : 7.2));
            panes++;
        }
        assert.equal(panes, bays * rows);
        ring[edge][0] += 0.1;
        assert.equal(streetRow(building), null);
    }
});
