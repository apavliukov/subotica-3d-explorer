import { complexion, hairColour, outerwear } from '../environment/npc-colours.js';
import { BoxGeometry, Group } from 'three';
import { taperedRod as rod } from '../kit/detail-mesh.js';
import { figure } from './figure.js';
import { oval, piece } from './parts.js';

const latin = 'Restaurator čisti keramiku uz luk.';
export const restorer = {
    id: 'restorer',
    x: 19.88,
    z: -50.8,
    height: 1.6,
    radius: 1.7,
    trigger: 5,
    note: {
        en: 'A restorer cleans the ceramic by the arch.',
        hu: 'Egy restaurátor a boltív mellett tisztítja a kerámiát.',
        sr: 'Рестауратор чисти керамику уз лук.',
        'sr-Latn': latin,
        hr: latin,
        bs: latin,
        cnr: latin,
        ru: 'Реставратор чистит керамику у арки.',
    },
    build() {
        const coat = outerwear(0x375981);
        const skin = complexion(0x895038);
        const group = new Group();
        group.rotation.y = 0.616;
        const steel = 0x879399;
        /** @type {import('../kit/detail-mesh.js').DetailPart[]} */
        const ladder = [];
        for (const side of [-1, 1]) {
            for (const end of [-1, 1])
                ladder.push([
                    rod([side * 0.28, 0, end * 0.45], [side * 0.28, 1.31, end * 0.04], 0.034, 0.03),
                    steel,
                ]);
            ladder.push([
                rod([side * 0.28, 0.58, -0.27], [side * 0.28, 0.58, 0.27], 0.018, 0.018),
                0x48535b,
            ]);
        }
        for (let i = 1; i <= 5; i++)
            ladder.push([
                new BoxGeometry(0.596, 0.045, i === 5 ? 0.29 : 0.114).translate(
                    0,
                    0.26 * i,
                    i === 5 ? 0 : -0.45 + 0.082 * i,
                ),
                i === 5 ? 0xd88430 : steel,
            ]);
        const worker = figure(coat, {
            skin,
            hair: hairColour(0x2f2123),
            trousers: 0x38455b,
            right: [],
            left: [-0.18, 1.17, 0.342],
            extras: [
                [oval(0, 1.68, 0, 0.149, 0.12, 0.145), 0xf7b225],
                [oval(0, 1.642, 0.035, 0.162, 0.024, 0.174), 0xf7b225],
            ],
        });
        worker.position.y = 1.32;
        const arm = piece([
            [rod([0, 0, 0], [0.116, 0.115, 0.213], 0.079, 0.063), coat],
            [rod([0.116, 0.115, 0.213], [0.09, 0.286, 0.49], 0.065, 0.05), coat],
            [oval(0.09, 0.29, 0.51, 0.055, 0.057, 0.059), skin],
            [oval(0.09, 0.29, 0.583, 0.112, 0.092, 0.057), 0xffe2a4],
        ]);
        arm.position.set(0.17, 1.34, 0);
        worker.add(arm);
        group.add(worker, piece(ladder));
        return group;
    },
    animate(group, t) {
        group.children[0].children[0].rotation.z = 0.32 * Math.sin(2 * Math.PI * t);
    },
};
