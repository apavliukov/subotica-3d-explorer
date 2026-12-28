import { Group } from 'three';
import { taperedRod as rod } from '../kit/detail-mesh.js';
import { figure, leg } from './figure.js';
import { piece } from './parts.js';

const latin = 'Grupa prati podignuti kišobran vodiča.';
export const guide = {
    id: 'guide',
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
        const leader = figure(0x954036, {
            walking: true,
            right: [0.38, 1.82, 0.19],
            extras: [
                [rod([0.38, 1.685, 0.19], [0.38, 2.72, 0.19], 0.018, 0.014), 0x41312a],
                [rod([0.38, 1.974, 0.19], [0.38, 2.65, 0.19], 0.112, 0.024, 10), 0xe32737],
                [rod([0.38, 2.1, 0.19], [0.38, 2.157, 0.19], 0.1, 0.092, 10), 0xffdf99],
            ],
        });
        group.add(
            leader,
            figure(0x30496c, { walking: true, hair: 0xc9bca7 }),
            figure(0xe0a436, { walking: true, hair: 0x66332a }),
            figure(0x477864, { walking: true }),
        );
        group.children[1].position.x = -0.53;
        group.children[2].position.x = 0.45;
        group.children[2].scale.setScalar(0.93);
        group.children[3].scale.setScalar(1.05);
        for (const person of group.children) {
            for (const side of [-1, 1]) {
                const limb = piece(leg(side));
                limb.geometry.translate(0, -0.86, 0);
                limb.position.y = 0.86;
                person.add(limb);
            }
        }
        this.animate(group, 0);
        return group;
    },
    animate(group, t) {
        group.children.forEach((person, i) => {
            const progress = Math.min(1, Math.max(0, (t - i * 0.23) / 3));
            person.position.z = [0.42, -0.63, -0.92, -1.78][i] + progress * 1.52;
            const step = 0.17 * Math.sin(progress * Math.PI * 6);
            person.children[0].rotation.x = step;
            person.children[1].rotation.x = -step;
        });
    },
};
