import { CylinderGeometry } from 'three';
import { taperedRod as rod } from '../kit/detail-mesh.js';
import { oval, piece } from './parts.js';

import { headOvals } from '../environment/npc-head.js';

const dark = 0x292735;
function leg(side, trousers) {
    const x = side * 0.095;
    return /** @type {import('../kit/detail-mesh.js').DetailPart[]} */ ([
        [rod([x, 0.86, 0], [x, 0.08, 0], 0.086, 0.061), trousers],
        [oval(x, 0.065, 0.042, 0.076, 0.065, 0.142), 0x261e23],
    ]);
}

// Hands and elbows are in the figure's local coordinates, facing +Z.
export function figure(
    coat,
    {
        skin = 0xdba279,
        hair = 0x462d28,
        style = 'short',
        trousers = dark,
        skirt = false,
        left = [-0.25, 0.84, 0.09],
        right = [0.25, 0.84, 0.09],
        walking = false,
        dress = false,
        extras = /** @type {import('../kit/detail-mesh.js').DetailPart[]} */ ([]),
    } = {},
) {
    const parts = /** @type {import('../kit/detail-mesh.js').DetailPart[]} */ ([
        [oval(0, 0.014, 0, 0.29, 0.011, 0.19), 0x857975],
        [
            new CylinderGeometry(0.196, 0.218, 0.61, 10).scale(1, 1, 0.74).translate(0, 1.075, 0),
            coat,
        ],
        [oval(0, 1.35, 0, 0.221, 0.089, 0.14), coat],
        [rod([0, 1.38, 0], [0, 1.51, 0], 0.074, 0.072), skin],
        ...extras,
    ]);
    // Event figures face +Z. Map the shared head's forward and lateral axes here.
    for (const [f, h, s, rx, ry, rz, colour] of headOvals(skin, hair, style)) {
        parts.push([oval(s, 1.585 + h, f, rz, ry, rx), colour]);
    }
    if (skirt)
        parts.push([
            new CylinderGeometry(0.219, 0.307, 0.44, 12).scale(1, 1, 0.8).translate(0, 0.65, 0),
            coat,
        ]);
    if (dress) parts.push([new CylinderGeometry(0.18, 0.39, 0.84, 14).translate(0, 0.45, 0), coat]);
    for (const side of [-1, 1]) {
        if (!walking && !dress) parts.push(...leg(side, trousers));
        const hand = side < 0 ? left : right;
        if (!hand.length) continue;
        const elbow = [side * 0.26, (1.34 + hand[1]) / 2 - 0.07, hand[2] / 2];
        parts.push(
            [rod([side * 0.168, 1.34, 0], elbow, 0.084, 0.069), coat],
            [rod(elbow, hand, 0.07, 0.052), coat],
            [oval(hand[0], hand[1], hand[2], 0.053, 0.066, 0.052), skin],
        );
    }
    const person = piece(parts);
    if (walking) {
        for (const side of [-1, 1]) {
            const limb = piece(leg(side, trousers));
            limb.geometry.translate(0, -0.86, 0);
            limb.position.y = 0.86;
            person.add(limb);
        }
    }
    return person;
}
