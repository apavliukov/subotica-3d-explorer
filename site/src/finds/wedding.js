import { complexion, hairColour, outerwear, tailoring } from '../environment/npc-colours.js';
import { weddingBand, playBand } from './wedding-band.js';
import { BoxGeometry, Group } from 'three';
import { taperedRod } from '../kit/detail-mesh.js';
import { figure } from './figure.js';
import { oval } from './parts.js';

const latin = 'Mladenci poziraju fotografu ispred Gradske kuće.';
export const wedding = {
    id: 'wedding',
    x: -19.95,
    z: -26.05,
    height: 1,
    radius: 4.9,
    trigger: 5.5,
    note: {
        en: 'Newlyweds pose for a photographer at City Hall.',
        hu: 'Az ifjú pár a Városháza előtt áll modellt a fotósnak.',
        sr: 'Младенци позирају фотографу испред Градске куће.',
        'sr-Latn': latin,
        bs: latin,
        hr: latin,
        cnr: latin,
        ru: 'Молодожёны позируют фотографу у ратуши.',
    },
    build() {
        const group = new Group();
        group.rotation.y = -2.51;
        const bridalHair = hairColour(0x693f29);
        const suit = tailoring(0x1c2b46);
        const bride = figure(0xfff6e3, {
            dress: true,
            skin: complexion(0xba7751),
            hair: bridalHair,
            left: [-0.09, 1.06, 0.26],
            right: [0.11, 1.07, 0.26],
            extras: [
                [oval(0, 1.719, -0.078, 0.115, 0.11, 0.106), bridalHair],
                [oval(0, 1.688, 0, 0.141, 0.029, 0.136), 0xfff8e8],
                [oval(0, 1.12, 0.278, 0.158, 0.119, 0.125), 0x396349],
                [oval(0, 1.2, 0.322, 0.073, 0.076, 0.068), 0xce3854],
                [oval(-0.083, 1.154, 0.34, 0.066, 0.065, 0.058), 0xffb1ae],
                [oval(0.082, 1.15, 0.345, 0.061, 0.066, 0.06), 0xe05568],
            ],
        });
        bride.position.x = -0.32;
        const groom = figure(suit, {
            skin: complexion(0xefbd95),
            hair: hairColour(0x412925),
            trousers: suit,
            left: [-0.33, 1.14, -0.15],
            extras: [
                [oval(0, 1.286, 0.137, 0.066, 0.127, 0.021), 0xfff7ec],
                [oval(0, 1.36, 0.161, 0.069, 0.026, 0.017), 0x832643],
                [oval(0.132, 1.283, 0.113, 0.031, 0.032, 0.027), 0xed7783],
            ],
        });
        groom.position.x = 0.22;
        groom.scale.setScalar(1.055);
        const photographer = figure(outerwear(0x306764), {
            skin: complexion(0x724233),
            hair: hairColour(0x261c22),
            style: 'long',
            left: [-0.11, 1.53, 0.246],
            right: [0.112, 1.535, 0.24],
            extras: [
                [new BoxGeometry(0.229, 0.151, 0.106).translate(0, 1.56, 0.209), 0x20212b],
                [taperedRod([0, 1.56, 0.25], [0, 1.56, 0.373], 0.068, 0.076, 12), 0x34373b],
                [taperedRod([0, 1.56, 0.373], [0, 1.56, 0.38], 0.055, 0.055), 0x6694af],
            ],
        });
        photographer.position.z = 2.55;
        photographer.rotation.y = Math.PI;
        group.add(bride, groom, photographer, weddingBand());
        return group;
    },
    /** The band in time with the music. Returns whether it still moves. */
    perform(group, seconds, delta) {
        return playBand(group.children[3], seconds, delta);
    },
    animate(group, t) {
        const pose = Math.sin((t * Math.PI) / 3) ** 2;
        group.children[0].rotation.y = 0.17 * pose;
        group.children[1].rotation.y = -0.17 * pose;
        group.children[2].rotation.x = 0.045 * pose;
    },
};
