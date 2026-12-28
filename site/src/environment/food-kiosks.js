import {
    BoxGeometry,
    CircleGeometry,
    ConeGeometry,
    CylinderGeometry,
    LatheGeometry,
    Mesh,
    Shape,
    ShapeGeometry,
    SphereGeometry,
    TorusGeometry,
    Vector2,
} from 'three';
import { detailGeometry, detailMaterial, taperedRod } from '../kit/detail-mesh.js';
import { langosCook, langosInterior, pastryBaker, pastryInterior } from './kiosk-interior.js';
import { eventsRun } from './square-events.js';

/** @import { BufferGeometry, Scene } from 'three' */
/** @import { DetailPart } from '../kit/detail-mesh.js' */
/** @typedef {(x: number, z: number) => boolean} CollisionCheck */

// Two permanent food kiosks between City Hall and the New Fountain. Estimated
// from frame 050: docs/DATA_SOURCES.md records the fit and its uncertainty.
// Langos stands on the left with your back to the New Fountain.
const snapshot = '971e81cffe7c9e5e62358cd6e2e8b43d6e155d8f532024ffe733f1d18cb71501';
// The hatches continue the plane of the City Hall front on Liberty Square,
// which runs from its east corner to its north corner.
const [cornerX, cornerZ] = [58, -9.8];
const [endX, endZ] = [25.1, -53.7];
const facing = Math.atan2(cornerZ - endZ, endX - cornerX);
export const foodKiosks = [
    { name: 'Langos kiosk', x: 68, z: 5.7 },
    { name: 'Pastry kiosk', x: 65.6, z: 2.5 },
];

const SIDES = 8;
const TURN = (2 * Math.PI) / SIDES;
const wallRadius = 1.4;
const apothem = wallRadius * Math.cos(TURN / 2);
const side = 2 * wallRadius * Math.sin(TURN / 2);
// Reaches past the counter shelf and the canopy.
export const kioskRadius = 1.66;

const wood = '#85513c';
const slat = '#965f46';
const frame = '#6b3c2c';
const glass = '#707a74';
const slate = ['#74736b', '#6b6a62'];
const rib = '#55544e';
const cream = '#e9dfc8';
const steel = '#c3c6c5';

/** @typedef {[BufferGeometry, string][]} Picture Flat shapes on a sign, from back to front. */

/**
 * An uneven round, so no two pieces of dough look stamped.
 * @param {number} radius
 * @param {number} phase
 */
function blob(radius, phase, roughness = 0.04) {
    const points = Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * 2 * Math.PI;
        const r =
            radius *
            (1 + roughness * (Math.sin(3 * a + phase) + 0.6 * Math.sin(5 * a + phase * 2.3)));
        return new Vector2(r * Math.cos(a), r * Math.sin(a));
    });
    return new ShapeGeometry(new Shape(points));
}

// Fried dough with a puffed rim, sour cream and grated cheese.
/** @returns {Picture} */
function langos() {
    /** @type {Picture} */
    const picture = [
        [blob(0.19, 0.4), '#8f4d14'],
        [blob(0.176, 0.4), '#d08a2a'],
        [blob(0.14, 1.1), '#e5a840'],
        [blob(0.105, 2.2, 0.16), '#fffdf6'],
    ];
    for (let i = 0; i < 16; i++) {
        const a = i * 2.4;
        const r = 0.108 * Math.sqrt((i + 0.5) / 16);
        picture.push([
            new BoxGeometry(0.055, 0.017, 0.002)
                .rotateZ(i * 1.7)
                .translate(r * Math.cos(a), r * Math.sin(a), 0),
            i % 3 ? '#f2b91f' : '#dd8f12',
        ]);
    }
    return picture;
}

/** @returns {Picture} */
function bun() {
    /** @type {Picture} */
    const picture = [
        [new CircleGeometry(0.15, 24).scale(1, 0.8, 1), '#8f4f1d'],
        [new CircleGeometry(0.138, 24).scale(1, 0.78, 1).translate(0, 0.004, 0), '#c98235'],
        [new CircleGeometry(0.085, 20).scale(1, 0.55, 1).translate(-0.02, 0.045, 0), '#dfa254'],
    ];
    for (const [x, y] of [
        [-0.06, 0.04],
        [0, 0.07],
        [0.055, 0.035],
        [-0.02, 0.01],
        [0.03, -0.01],
        [-0.075, -0.01],
    ])
        picture.push([new CircleGeometry(0.009, 6).scale(1.5, 1, 1).translate(x, y, 0), cream]);
    return picture;
}

// A crescent with pointed horns, darker at the edge and between the rolls.
/** @returns {Picture} */
function croissant() {
    const crescent = (inset) => {
        const outer = [];
        const inner = [];
        for (let i = 0; i <= 24; i++) {
            const t = i / 12 - 1;
            const a = Math.PI / 2 - t * 1.75;
            const half = Math.max(0.004, 0.068 * Math.cos((t * Math.PI) / 2) ** 0.6 - inset);
            const point = (r) => new Vector2(1.15 * r * Math.cos(a), r * Math.sin(a) - 0.05);
            outer.push(point(0.13 + half));
            inner.unshift(point(0.13 - half));
        }
        return new ShapeGeometry(new Shape([...outer, ...inner]));
    };
    /** @type {Picture} */
    const picture = [
        [crescent(0), '#8a4a1a'],
        [crescent(0.011), '#dc9a45'],
    ];
    for (const t of [-0.62, -0.36, -0.12, 0.12, 0.36, 0.62]) {
        const a = Math.PI / 2 - t * 1.75;
        const length = 0.12 * Math.cos((t * Math.PI) / 2) ** 0.6;
        picture.push([
            new BoxGeometry(0.011, length, 0.002)
                .rotateZ(a - Math.PI / 2 + t * 0.5)
                .translate(1.15 * 0.13 * Math.cos(a), 0.13 * Math.sin(a) - 0.05, 0),
            '#a05c22',
        ]);
    }
    return picture;
}

/** @returns {Picture} */
function pretzel() {
    /** @type {Picture} */
    const picture = [];
    // Flattened tubes: two upper loops, a round bottom and crossed ends.
    const tube = (radius, arc, start, x, y) =>
        new TorusGeometry(radius, 0.024, 6, 20, arc)
            .rotateZ(start)
            .scale(1, 1, 0.12)
            .translate(x, y, 0);
    const dough = '#96521f';
    picture.push(
        [tube(0.072, Math.PI * 1.25, -0.1, 0.075, 0.055), dough],
        [tube(0.072, Math.PI * 1.25, -Math.PI * 0.25 + 0.1, -0.075, 0.055), dough],
        [tube(0.146, Math.PI, Math.PI, 0, 0.05), dough],
    );
    for (const x of [-1, 1])
        picture.push([
            taperedRod([x * 0.02, 0.05, 0], [-x * 0.085, -0.075, 0], 0.021, 0.024).scale(
                1,
                1,
                0.12,
            ),
            dough,
        ]);
    for (let i = 0; i < 7; i++) {
        const a = Math.PI + ((i + 0.5) * Math.PI) / 7;
        picture.push([
            new BoxGeometry(0.012, 0.012, 0.003).translate(
                0.146 * Math.cos(a),
                0.05 + 0.146 * Math.sin(a),
                0.004,
            ),
            '#fff8e6',
        ]);
    }
    return picture;
}

/**
 * @param {readonly (() => Picture)[]} pictures One for each front sign, left to right.
 * @param {boolean} chimney
 */
function kioskParts(pictures, chimney) {
    /** @type {DetailPart[]} */
    const parts = [];
    // The octagon turns so that panel 0 faces local +Z.
    const ring = (top, bottom, y, height, color) =>
        parts.push([
            new CylinderGeometry(top, bottom, height, SIDES)
                .rotateY(TURN / 2)
                .translate(0, y + height / 2, 0),
            color,
        ]);
    const at = (geometry, panel, x, y, out, color) =>
        parts.push([geometry.translate(x, y, apothem + out).rotateY(panel * TURN), color]);
    const draw = (picture, panel, x, y, out, scale = 1) => {
        for (const [i, [geometry, color]] of picture.entries())
            // Loose crumbs share one layer; the dough below them needs its own.
            at(geometry.scale(scale, scale, 1), panel, x, y, out + 0.003 * Math.min(i, 14), color);
    };

    ring(1.44, 1.44, -0.02, 0.1, '#77736a');
    ring(1.38, 1.38, 0.08, 0.03, '#8d8577');
    ring(1.38, 1.38, 2.03, 0.12, frame);
    ring(1.5, 1.5, 2.12, 0.05, frame);
    ring(1.6, 1.6, 2.17, 0.035, rib);
    ring(1.43, 1.43, 2.2, 0.43, wood);
    ring(1.52, 1.5, 2.63, 0.06, frame);

    for (let panel = 0; panel < SIDES; panel++) {
        const front = panel === 0 || panel === 1 || panel === SIDES - 1;
        for (let i = 0; i < 6; i++)
            at(
                new BoxGeometry(side - 0.2, 0.105, 0.035).rotateX(-0.16),
                panel,
                0,
                0.2 + i * 0.12,
                0.005,
                slat,
            );
        at(new BoxGeometry(side, 0.06, 0.07), panel, 0, 0.92, 0.02, wood);
        at(new BoxGeometry(side, 0.84, 0.04), panel, 0, 0.5, -0.03, frame);
        // The serving hatch is open. Its neighbours keep their small panes and
        // leave out the glass, so the counter shows without a transparent draw.
        const hatch = panel === 0;
        if (!front) at(new BoxGeometry(side - 0.1, 1.1, 0.02), panel, 0, 1.5, 0, glass);
        if (!hatch) {
            for (const x of [-0.29, 0, 0.29])
                at(new BoxGeometry(0.022, 1.1, 0.03), panel, x, 1.5, 0.012, slat);
            for (const y of [1.24, 1.5, 1.76])
                at(new BoxGeometry(side - 0.2, 0.022, 0.03), panel, 0, y, 0.012, slat);
        }
        if (front) at(new BoxGeometry(side, 0.045, 0.26), panel, 0, 0.97, 0.14, slat);

        const a = (panel + 0.5) * TURN;
        const [cx, cz] = [Math.sin(a), Math.cos(a)];
        parts.push([
            new BoxGeometry(0.13, 2.04, 0.09)
                .rotateY(a)
                .translate(cx * (wallRadius - 0.01), 1.1, cz * (wallRadius - 0.01)),
            wood,
        ]);
        at(new BoxGeometry(side - 0.1, 0.38, 0.02), panel, 0, 2.415, 0.04, cream);
    }

    // Food fills the three pale signs a visitor sees from the square, and a
    // larger picture hangs below the counter on each side of the hatch.
    for (const [i, picture] of pictures.entries()) {
        const panel = (i + SIDES - 1) % SIDES;
        draw(picture(), panel, -0.24, 2.415, 0.054, 0.9);
        draw(picture(), panel, 0.24, 2.415, 0.054, 0.9);
    }
    for (const [board, picture] of /** @type {[number, () => Picture][]} */ ([
        [SIDES - 1, pictures[1]],
        [1, pictures[2]],
    ])) {
        at(new BoxGeometry(0.6, 0.6, 0.03), board, 0, 0.51, 0.05, frame);
        at(new BoxGeometry(0.54, 0.54, 0.01), board, 0, 0.51, 0.068, cream);
        draw(picture(), board, 0, 0.51, 0.078, 1.3);
    }

    // Scaled slate courses, facet by facet, under eight metal ribs.
    const profile = Array.from({ length: 10 }, (_, i) => {
        const u = i / 9;
        return new Vector2(Math.max(0.05, 1.5 * (1 - u ** 1.9)), 2.69 + 1.25 * u);
    });
    for (let i = 1; i < profile.length; i++) {
        const course = new LatheGeometry(
            [profile[i - 1], profile[i]],
            SIDES,
            TURN / 2,
        ).toNonIndexed();
        course.computeVertexNormals();
        parts.push([course, slate[i % 2]]);
        for (let corner = 0; corner < SIDES; corner++) {
            const a = (corner + 0.5) * TURN;
            const point = ({ x, y }) => [x * Math.sin(a), y, x * Math.cos(a)];
            parts.push([
                taperedRod(point(profile[i - 1]), point(profile[i]), 0.026, 0.026, 4),
                rib,
            ]);
        }
    }
    parts.push(
        [new CylinderGeometry(0.05, 0.12, 0.1, 8).translate(0, 3.92, 0), rib],
        [new SphereGeometry(0.075, 10, 7).translate(0, 4.02, 0), '#777166'],
        [new ConeGeometry(0.03, 0.14, 8).translate(0, 4.14, 0), '#777166'],
    );

    if (chimney) {
        // A pale pipe leaves the wall toward the langos kiosk and passes the eaves.
        const [x, z] = [-1.52, 0.62];
        parts.push(
            [new BoxGeometry(0.3, 0.15, 0.15).translate(x + 0.15, 2.4, z), steel],
            [new BoxGeometry(0.17, 1.42, 0.17).translate(x, 3.03, z), steel],
            [new CylinderGeometry(0.025, 0.025, 0.1, 6).translate(x, 3.78, z), steel],
            [new ConeGeometry(0.16, 0.08, 4).rotateY(TURN).translate(x, 3.86, z), steel],
        );
    }
    return parts;
}

/** Slatted shutters that close the hatch and the open panes beside it. */
function shutterParts() {
    /** @type {DetailPart[]} */
    const parts = [];
    for (const panel of [-1, 0, 1]) {
        const at = (geometry, y, out, color) =>
            parts.push([geometry.translate(0, y, apothem + out).rotateY(panel * TURN), color]);
        at(new BoxGeometry(side - 0.08, 1.08, 0.02), 1.5, 0.035, frame);
        for (let i = 0; i < 9; i++)
            at(
                new BoxGeometry(side - 0.14, 0.1, 0.02).rotateX(-0.16),
                1.02 + i * 0.12,
                0.052,
                slat,
            );
    }
    return parts;
}

/**
 * Adds the kiosks. `hits` is the collision check with their footprints, and
 * `light` opens or closes them for a time preset.
 * @param {Pick<Scene, 'add'>} scene
 * @param {{ source_sha256: string, player_radius_m: number }} data
 * @param {CollisionCheck} [hitsFurniture] The check to extend.
 * @returns {{ hits: CollisionCheck, light: (time: string) => void }}
 */
export function addFoodKiosks(scene, data, hitsFurniture = () => false) {
    if (data.source_sha256 !== snapshot) return { hits: hitsFurniture, light() {} };
    const workers = [langosCook(), pastryBaker()];
    const shutter = detailGeometry(shutterParts());
    /** @type {{ worker: Mesh, shutters: Mesh }[]} */
    const kiosks = [];
    const shells = [
        [...kioskParts([langos, langos, langos], false), ...langosInterior()],
        [...kioskParts([bun, croissant, pretzel], true), ...pastryInterior()],
    ];
    for (const [i, { name, x, z }] of foodKiosks.entries()) {
        const { still, moving, pivot, turn } = workers[i];
        const mesh = new Mesh(detailGeometry([...shells[i], ...still]), detailMaterial);
        mesh.name = name;
        mesh.rotation.y = facing;
        mesh.position.set(x, 0, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const worker = new Mesh(moving, detailMaterial);
        worker.name = `${name} worker`;
        worker.position.set(0, ...pivot);
        worker.receiveShadow = true;
        // Follow frames that something else asked for. The kiosks never request
        // one, so a still view stays idle and costs nothing.
        worker.onBeforeRender = () => {
            worker.rotation.x = turn(performance.now() / 1000);
            worker.updateMatrixWorld();
        };
        const shutters = new Mesh(shutter, detailMaterial);
        shutters.name = `${name} shutters`;
        shutters.receiveShadow = true;
        shutters.visible = false;
        kiosks.push({ worker, shutters });
        mesh.add(worker, shutters);
        scene.add(mesh);
    }
    const reach = (kioskRadius + data.player_radius_m) ** 2;
    return {
        hits: (x, z) =>
            hitsFurniture(x, z) ||
            foodKiosks.some((kiosk) => (x - kiosk.x) ** 2 + (z - kiosk.z) ** 2 < reach),
        light(time) {
            const open = eventsRun(time);
            for (const { worker, shutters } of kiosks) {
                worker.visible = open;
                shutters.visible = !open;
            }
        },
    };
}
