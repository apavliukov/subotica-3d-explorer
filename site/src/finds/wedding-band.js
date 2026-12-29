import { complexion, hairColour, tailoring } from '../environment/npc-colours.js';
import { CylinderGeometry, Group } from 'three';
import { taperedRod as rod } from '../kit/detail-mesh.js';
import { bandBeat } from '../environment/soundscape.js';
import { figure } from './figure.js';
import { oval, piece } from './parts.js';

const shirt = 0xfff8e8,
    brass = 0xe6ad37,
    vest = tailoring(0x283047);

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

function trumpeter(hair, skin, style) {
    const player = figure(shirt, {
        hair: hairColour(hair),
        skin: complexion(skin),
        style,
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

/** Drum shell, rims, skins and lugs along an axis from `centre`. */
function drum(centre, axis, radius, depth) {
    const at = (d) => centre.map((c, i) => c + d * axis[i]);
    /** @type {import('../kit/detail-mesh.js').DetailPart[]} */
    const parts = [[rod(at(-depth), at(depth), radius, radius, 24), 0x9f3027]];
    for (const side of [-1, 1]) {
        const rim = side * depth;
        parts.push(
            [rod(at(rim), at(rim + side * 0.026), radius + 0.012, radius + 0.012, 24), brass],
            [
                rod(
                    at(rim + side * 0.026),
                    at(rim + side * 0.029),
                    radius - 0.012,
                    radius - 0.012,
                    24,
                ),
                0xfaf2d3,
            ],
        );
    }
    for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const lug = (d) => {
            const pos = at(d);
            pos[axis[0] ? 1 : 0] += radius * Math.sin(a);
            pos[2] += radius * Math.cos(a);
            return pos;
        };
        parts.push([rod(lug(-depth), lug(depth), 0.009, 0.009), brass]);
    }
    return parts;
}

function snareDrummer() {
    const hand = [0.245, 1.15, 0.35];
    const player = figure(shirt, {
        skin: complexion(0x8b4e37),
        hair: hairColour(0x2a1b1d),
        style: 'bun',
        left: [-hand[0], hand[1], hand[2]],
        right: hand,
        extras: [...uniform(), ...drum([0, 0.922, 0.36], [0, 1, 0], 0.205, 0.089)],
    });
    for (const side of [-1, 1]) {
        const tip = [-side * 0.175, -0.11, 0.055];
        const stick = piece([
            [rod([0, 0, 0], tip, 0.013, 0.01), 0xad733c],
            [oval(tip[0], tip[1], tip[2], 0.027, 0.027, 0.027), 0xc39761],
        ]);
        stick.position.set(side * hand[0], hand[1], hand[2]);
        player.add(stick);
    }
    return player;
}

// Where the bass drum hangs: its skins face the player's two hands.
export const BASS = { centre: [0, 0.94, 0.51], radius: 0.308, depth: 0.13 };

/** Each forearm turns at the elbow with its mallet, outside the drum. */
function bassDrummer() {
    const extras = [...uniform(), ...drum(BASS.centre, [1, 0, 0], BASS.radius, BASS.depth)];
    for (const side of [-1, 1])
        extras.push([rod([side * 0.168, 1.34, 0], [side * 0.31, 1.14, 0.09], 0.084, 0.069), shirt]);
    const skin = complexion(0xc8916b);
    const player = figure(shirt, { skin, hair: hairColour(0x543324), left: [], right: [], extras });
    for (const side of [-1, 1]) {
        const hand = [side * 0.07, 0.03, 0.26];
        const tip = [side * -0.122, -0.17, 0.4];
        const arm = piece([
            [oval(0, 0, 0, 0.069, 0.069, 0.069), shirt],
            [rod([0, 0, 0], hand, 0.069, 0.05), shirt],
            [oval(hand[0], hand[1], hand[2], 0.053, 0.06, 0.055), skin],
            [rod(hand, tip, 0.013, 0.011), 0xad733c],
            [oval(tip[0], tip[1], tip[2], 0.029, 0.04, 0.04), 0x36272b],
        ]);
        arm.position.set(side * 0.31, 1.14, 0.09);
        player.add(arm);
    }
    return player;
}

export function weddingBand() {
    const band = new Group();
    band.add(
        trumpeter(0x312126, 0x694131, 'curls'),
        snareDrummer(),
        trumpeter(0x99918a, 0xe4b998, 'short'),
        bassDrummer(),
    );
    band.children.forEach((player, i) => {
        player.position.set(1.25 + i * 0.94, 0, 0.54 + i * 0.25);
        player.rotation.y = -0.65 - i * 0.16;
        player.scale.setScalar([1, 0.95, 1.04, 0.99][i]);
    });
    return band;
}

/** Height of a stick, 0 on the skin and 1 at the top: it falls and springs back at once. */
const lift = (beats) => Math.abs(Math.sin(Math.PI * beats));

/**
 * @param {Group} band
 * @param {number | null} seconds Into the tune, or null while the band rests.
 * @param {number} delta
 * @returns {boolean} Whether the players still move.
 */
export function playBand(band, seconds, delta) {
    const state = band.userData;
    if (seconds !== null) state.beat = bandBeat(seconds);
    // The players ease in and out of their rest, with the sticks on the skins.
    const before = state.effort ?? 0;
    const step = delta / 0.25;
    state.effort = seconds === null ? Math.max(0, before - step) : Math.min(1, before + step);
    if (!before && !state.effort) return false;
    const { beat, effort } = state;
    band.children.forEach((player, i) => {
        if (i % 2 === 0) {
            const sway = Math.sin((Math.PI * beat) / 8 + i * 0.4);
            player.children[0].rotation.x = -0.105 * effort * sway;
            return;
        }
        player.children.forEach((stick, j) => {
            const side = j ? 1 : -1;
            // The bass drummer strikes every stroke of the tune, one mallet
            // after the other. The snare adds a light one between each two.
            if (i === 3) {
                const up = effort * lift((beat + j) / 2);
                stick.rotation.set(-0.3 * up, side * 0.4 * up, side * 0.35 * up);
            } else stick.rotation.z = -side * effort * lift(beat + j / 2) * 0.86;
        });
    });
    return true;
}
