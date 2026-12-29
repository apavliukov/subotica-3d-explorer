import { CircleGeometry, CylinderGeometry, PlaneGeometry, RingGeometry } from 'three';
import { sculpture, turned } from './garden-sculpture.js';

const stone = '#aaa59a';
const iron = '#2c3036';
const bronze = '#566862';

function jug(lean, reverseHandle = false) {
    const vessel = sculpture();
    const { parts, rod } = vessel;
    parts.push(
        [
            turned(
                [
                    [0, 0],
                    [0.183, 0.14],
                    [0.22, 0.265],
                    [0.185, 0.366],
                    [0.072, 0.442],
                    [0.046, 0.485],
                    [0.05, 0.596],
                ],
                12,
            ),
            bronze,
        ],
        [
            turned(
                [
                    [0.05, 0.572],
                    [0.067, 0.597],
                    [0.065, 0.621],
                    [0.04, 0.621],
                ],
                12,
            ),
            '#82918a',
        ],
        [new CircleGeometry(0.042, 12).rotateX(-Math.PI / 2).translate(0, 0.608, 0), iron],
    );
    // The upright jug has a wreath below its neck.
    if (!lean) {
        parts.push([
            turned(
                [
                    [0.161, 0.38],
                    [0.155, 0.4],
                    [0.143, 0.405],
                ],
                12,
            ),
            '#89988a',
        ]);
        for (let i = 0; i < 10; i++) {
            const a = (i * Math.PI) / 5;
            vessel.oval(
                0.177 * Math.sin(a),
                0.376,
                0.177 * Math.cos(a),
                0.035,
                0.045,
                0.035,
                '#82918a',
            );
        }
    }
    const handle = [
        [-0.04, 0.527, 0],
        [-0.169, 0.5, 0],
        [-0.246, 0.426, 0],
        [-0.239, 0.311, 0],
        [-0.186, 0.259, 0],
    ];
    for (let i = 1; i < handle.length; i++) rod(handle[i - 1], handle[i], 0.022, 0.022, '#788681');
    for (const [shape] of parts) shape.rotateY(reverseHandle ? Math.PI : 0).rotateZ(lean);
    return vessel;
}

// Frame 20261220_133138. Dry paving and a flush drain, with four breaks in the seats.
export function gardenJugs(radius) {
    const ring = sculpture();
    const { parts, place } = ring;
    const rim = radius - 0.24;
    parts.push([new CylinderGeometry(radius, radius, 0.115, 48).translate(0, 0.0575, 0), stone]);
    // Stagger the joints between successive courses of cobbles. Only their tops show.
    const colors = ['#c0bbb1', '#b2ada3', '#c9c4ba', '#b8b6ae'];
    for (let row = 0; row < 8; row++) {
        const r = 1.02 + row * 0.206;
        const n = Math.round((2 * Math.PI * r) / 0.29);
        for (let i = 0; i < n; i++) {
            const a = ((i + row * 0.5) * 2 * Math.PI) / n;
            const paver = new PlaneGeometry((2 * Math.PI * r) / n - 0.012, 0.195);
            parts.push([
                paver
                    .rotateX(-Math.PI / 2)
                    .translate(0, 0.119, r)
                    .rotateY(a),
                colors[(i * 7 + row) % 4],
            ]);
        }
    }
    parts.push([new CircleGeometry(0.945, 40).rotateX(-Math.PI / 2).translate(0, 0.121, 0), iron]);
    for (let i = 0; i < 7; i++) {
        const r = 0.225 + i * 0.105;
        parts.push([
            new RingGeometry(r, r + 0.065, 32).rotateX(-Math.PI / 2).translate(0, 0.125, 0),
            '#848989',
        ]);
    }
    for (let i = 0; i < 12; i++) {
        parts.push([
            new PlaneGeometry(0.036, 0.7)
                .rotateX(-Math.PI / 2)
                .translate(0, 0.13, 0.578)
                .rotateY((i * Math.PI) / 6),
            stone,
        ]);
    }
    for (let i = 0; i < 20; i++) {
        if (i % 5 === 0) continue;
        const seat = sculpture();
        seat.box(0, 0.209, rim, 0.85, 0.19, 0.398, stone);
        seat.box(0, 0.322, rim, 0.871, 0.063, 0.474, '#c4beb0');
        for (const s of [-1, 1]) seat.box(s * 0.228, 0.384, rim, 0.056, 0.068, 0.438, iron);
        for (const offset of [-0.16, 0, 0.16]) {
            seat.box(
                0,
                0.446,
                rim + offset,
                2 * (rim + offset) * Math.tan(Math.PI / 20) - 0.01,
                0.065,
                0.144,
                iron,
            );
        }
        place(seat, 0, 0, 0, (i * Math.PI) / 10);
    }
    parts.push([
        turned(
            [
                [0.231, 0.122],
                [0.231, 0.32],
                [0.193, 0.352],
                [0.16, 0.44],
                [0, 0.44],
            ],
            16,
        ),
        stone,
    ]);
    ring.oval(0, 0.43, 0, 0.231, 0.136, 0.192, bronze, 0.38);
    ring.rod([0, 0.38, 0], [0, 0.765, -0.057], 0.136, 0.097, bronze, 8);
    place(jug(0), 0, 0.624, -0.057, 0.15);
    place(jug(0.958, true), -0.048, 0.408, 0.074, 0.16);
    place(jug(-0.966, true), 0.062, 0.473, 0.091, -1.1);
    return ring;
}
