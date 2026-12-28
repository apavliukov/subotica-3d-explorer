import { CylinderGeometry, Group } from 'three';
import { taperedRod as rod } from '../kit/detail-mesh.js';
import { figure } from './figure.js';
import { oval, piece } from './parts.js';

const shirt = 0xfff8e8,
    brass = 0xe6ad37,
    vest = 0x283047;

/** @returns {import('../kit/detail-mesh.js').DetailPart[]} */
function uniform() {
    return [
        [
            new CylinderGeometry(0.215, 0.236, 0.48, 10).scale(1, 1, 0.76).translate(0, 1.061, 0),
            vest,
        ],
        [oval(0, 1.34, 0.138, 0.061, 0.027, 0.022), 0x922234],
        [oval(0, 1.224, 0.157, 0.012, 0.012, 0.012), brass],
        [oval(0, 1.124, 0.167, 0.012, 0.012, 0.012), brass],
    ];
}

function trumpeter(hair) {
    const player = figure(shirt, {
        hair,
        left: [-0.06, 1.46, 0.38],
        right: [0.05, 1.54, 0.31],
        extras: uniform(),
    });
    // The bell and valves pivot about the mouthpiece.
    const horn = piece([
        [rod([0, 0, 0], [0, 0, 0.43], 0.015, 0.02), brass],
        [rod([0, 0, 0.43], [0, 0, 0.52], 0.02, 0.047), brass],
        [rod([0, 0, 0.52], [0, 0, 0.59], 0.047, 0.117, 16), brass],
        [rod([0, 0, 0.59], [0, 0, 0.594], 0.098, 0.098, 16), 0x633916],
        [rod([0, -0.075, 0.11], [0, -0.075, 0.405], 0.016, 0.016), brass],
        [rod([0, -0.075, 0.11], [0, 0, 0.075], 0.016, 0.016), brass],
        [rod([0, -0.075, 0.405], [0, 0, 0.43], 0.016, 0.016), brass],
        ...[0.164, 0.203, 0.242].map(
            (z) =>
                /** @type {import('../kit/detail-mesh.js').DetailPart} */ ([
                    rod([0, -0.09, z], [0, 0.039, z], 0.016, 0.016),
                    brass,
                ]),
        ),
    ]);
    horn.position.set(0, 1.532, 0.132);
    player.add(horn);
    return player;
}

function drummer(bass) {
    const radius = bass ? 0.308 : 0.205;
    const handY = bass ? 1.11 : 1.15;
    const handX = bass ? 0.342 : 0.245;
    const drums = uniform();
    // Large vertical bass drum and a smaller horizontal snare.
    const centre = (d) => (bass ? [0, 0.931, 0.38 + d] : [0, 0.922 + d, 0.36]);
    const depth = bass ? 0.164 : 0.089;
    drums.push([rod(centre(-depth), centre(depth), radius, radius, 24), 0x9f3027]);
    for (const side of [-1, 1]) {
        const rim = side * depth;
        drums.push([
            rod(centre(rim), centre(rim + side * 0.026), radius + 0.012, radius + 0.012, 24),
            brass,
        ]);
    }
    drums.push([
        rod(centre(depth + 0.026), centre(depth + 0.029), radius - 0.012, radius - 0.012, 24),
        0xfaf2d3,
    ]);
    for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const lug = (d) => {
            const pos = centre(d);
            pos[0] += radius * Math.sin(a);
            pos[bass ? 1 : 2] += radius * Math.cos(a);
            return pos;
        };
        drums.push([rod(lug(-depth), lug(depth), 0.009, 0.009), brass]);
    }
    const player = figure(shirt, {
        left: [-handX, handY, 0.35],
        right: [handX, handY, 0.35],
        extras: drums,
    });
    for (const side of [-1, 1]) {
        const tip = [-side * (handX - 0.07), bass ? -0.145 : -0.11, bass ? 0.262 : 0.055];
        const stick = piece([
            [rod([0, 0, 0], tip, 0.013, 0.01), 0xad733c],
            [oval(tip[0], tip[1], tip[2], 0.027, 0.027, 0.027), bass ? 0x36272b : 0xc39761],
        ]);
        stick.position.set(side * handX, handY, 0.35);
        player.add(stick);
    }
    return player;
}

// Metres from the couple. The gap in the middle leaves the City Hall sign in
// view, and the cyclist passes behind.
const PLACES = [
    [1.2, 0.55],
    [1.95, 0.65],
    [3.85, 1.1],
    [4.75, 1.35],
];

export function weddingBand() {
    const band = new Group();
    band.add(trumpeter(0x553622), drummer(false), trumpeter(0x77716a), drummer(true));
    band.children.forEach((player, i) => {
        player.position.set(PLACES[i][0], 0, PLACES[i][1]);
        player.rotation.y = -0.65 - i * 0.16;
        player.scale.setScalar([1, 0.95, 1.04, 0.99][i]);
    });
    return band;
}

/**
 * @param {Group} band
 * @param {number} beat Strong strokes so far: a bass stick lands on each one.
 */
export function playBand(band, beat) {
    band.children.forEach((player, i) => {
        if (i % 2 === 0) {
            player.children[0].rotation.x = -0.105 * Math.sin((Math.PI * beat) / 3 + i * 0.4);
            return;
        }
        const swing = Math.cos(Math.PI * beat * (i === 1 ? 4 : 1));
        player.children.forEach((stick, j) => {
            const lift = (1 + (j ? -swing : swing)) / 2;
            if (i === 3) stick.rotation.y = (j ? 1 : -1) * lift * 0.48;
            else stick.rotation.z = (j ? -1 : 1) * lift * 0.86;
        });
    });
}
