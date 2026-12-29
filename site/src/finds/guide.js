import { complexion, hairColour, outerwear } from '../environment/npc-colours.js';
import { Group } from 'three';
import { taperedRod as rod } from '../kit/detail-mesh.js';
import { figure } from './figure.js';

const latin = 'Grupa prati podignuti kišobran vodiča.';
export const guide = {
    id: 'guide',
    duration: 3.69,
    x: 51,
    z: -33,
    height: 1.2,
    radius: 2.65,
    trigger: 6,
    note: {
        en: 'The group follows the guide’s raised umbrella.',
        hu: 'A csoport az idegenvezető felemelt esernyőjét követi.',
        sr: 'Група прати подигнути кишобран водича.',
        'sr-Latn': latin,
        hr: latin,
        bs: latin,
        cnr: latin,
        ru: 'Группа идёт за поднятым зонтом экскурсовода.',
    },
    build() {
        const group = new Group();
        group.rotation.y = -0.61;
        const leader = figure(outerwear(0x954036), {
            walking: true,
            skin: complexion(0x965535),
            hair: hairColour(0x322027),
            style: 'bun',
            skirt: true,
            right: [0.38, 1.82, 0.19],
            extras: [
                [rod([0.38, 1.685, 0.19], [0.38, 2.72, 0.19], 0.018, 0.014), 0x41312a],
                [rod([0.38, 1.974, 0.19], [0.38, 2.65, 0.19], 0.112, 0.024, 10), 0xe32737],
                [rod([0.38, 2.1, 0.19], [0.38, 2.157, 0.19], 0.1, 0.092, 10), 0xffdf99],
            ],
        });
        group.add(
            leader,
            figure(outerwear(0x30496c), {
                walking: true,
                skin: complexion(0xeac09f),
                hair: hairColour(0xc9bca7),
                trousers: 0x63594f,
            }),
            figure(outerwear(0xe0a436), {
                walking: true,
                skin: complexion(0x653f32),
                hair: hairColour(0x271c21),
                style: 'curls',
                trousers: 0x34456b,
            }),
            figure(outerwear(0x477864), {
                walking: true,
                skin: complexion(0xc68b63),
                hair: hairColour(0x54301d),
                style: 'long',
            }),
        );
        group.children[1].position.x = -0.53;
        group.children[2].position.x = 0.45;
        group.children[2].scale.setScalar(0.93);
        group.children[3].scale.setScalar(1.05);
        this.animate(group, 0);
        return group;
    },
    animate(group, t) {
        [0.42, -0.63, -0.92, -1.78].forEach((start, i) => {
            const person = group.children[i];
            const progress = Math.min(1, Math.max(0, (t - i * 0.23) / 3));
            person.position.z = start + progress * 1.52;
            const step = 0.17 * Math.sin(progress * Math.PI * 6);
            person.children[0].rotation.x = step;
            person.children[1].rotation.x = -step;
        });
    },
};
