import { complexion, hairColour, outerwear } from '../environment/npc-colours.js';
import { BoxGeometry } from 'three';
import { taperedRod } from '../kit/detail-mesh.js';
import { figure } from './figure.js';
import { oval, piece } from './parts.js';

const latin = 'Hoće li cijeli toranj stati u kadar?';
export const visitor = {
    id: 'visitor',
    x: 0,
    z: -77,
    height: 1,
    radius: 1.23,
    trigger: 4.5,
    note: {
        en: 'Will the whole tower fit in the selfie?',
        hu: 'Belefér az egész torony a szelfibe?',
        sr: 'Хоће ли цео торањ стати у кадар?',
        'sr-Latn': 'Hoće li ceo toranj stati u kadar?',
        hr: latin,
        bs: latin,
        cnr: latin,
        ru: 'Поместится ли вся башня в селфи?',
    },
    build() {
        const coat = outerwear(0x21756e);
        const skin = complexion(0xf1be97);
        const person = figure(coat, {
            skin,
            style: 'long',
            skirt: true,
            right: [],
            hair: hairColour(0xb25d33),
            extras: [
                [oval(0, 1.406, 0, 0.158, 0.072, 0.158), 0xe9ae42],
                [oval(0, 1.156, -0.167, 0.206, 0.252, 0.093), 0x603e36],
            ],
        });
        const phone = piece([
            [taperedRod([0, 0, 0], [0.087, 0.114, 0.316], 0.076, 0.058), coat],
            [taperedRod([0.087, 0.114, 0.316], [0.025, 0.264, 0.565], 0.064, 0.046), coat],
            [oval(0.025, 0.271, 0.58, 0.054, 0.06, 0.048), skin],
            [new BoxGeometry(0.093, 0.181, 0.018).translate(0.027, 0.35, 0.615), 0x262337],
            [new BoxGeometry(0.08, 0.161, 0.005).translate(0.027, 0.35, 0.604), 0x74b0c9],
            [oval(0.003, 0.409, 0.626, 0.014, 0.014, 0.006), 0x737885],
        ]);
        phone.position.set(0.166, 1.344, 0);
        person.add(phone);
        person.rotation.y = 2.88;
        return person;
    },
    animate(person, t) {
        const arm = person.children[0];
        arm.rotation.x = 0.25 * Math.sin((t * Math.PI) / 3);
        arm.rotation.y = 0.19 * Math.sin((t * Math.PI * 2) / 3);
    },
};
