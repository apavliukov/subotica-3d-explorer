import { Group } from 'three';
import { taperedRod } from '../kit/detail-mesh.js';
import { figure, leg } from './figure.js';
import { oval, piece } from './parts.js';

const latin = 'Dijete trči za balonom kod fontane.';
export const balloon = {
    id: 'balloon',
    x: -53,
    z: -72,
    height: 1,
    radius: 2,
    trigger: 5,
    note: {
        en: 'A child chases a balloon by the fountain.',
        hu: 'Egy gyerek egy lufi után szalad a szökőkútnál.',
        sr: 'Дете трчи за балоном код фонтане.',
        'sr-Latn': 'Dete trči za balonom kod fontane.',
        hr: latin,
        bs: latin,
        cnr: latin,
        ru: 'У фонтана ребёнок бежит за шариком.',
    },
    build() {
        const root = new Group();
        const child = figure(0xf4a224, {
            walking: true,
            left: [-0.2, 1.51, 0.49],
            right: [0.23, 1.1, -0.34],
            extras: [
                [oval(0, 1.717, 0, 0.154, 0.132, 0.151), 0x186990],
                [oval(0, 1.86, 0, 0.062, 0.062, 0.062), 0xffdeb3],
                [oval(0, 1.418, 0, 0.165, 0.062, 0.152), 0x186990],
            ],
        });
        child.scale.setScalar(0.65);
        for (const side of [-1, 1]) {
            const limb = piece(leg(side));
            limb.geometry.translate(0, -0.86, 0);
            limb.position.y = 0.86;
            child.add(limb);
        }
        const toy = piece([
            [oval(0, 0, 0, 0.19, 0.241, 0.19), 0xe62646],
            [oval(-0.083, 0.096, 0.146, 0.03, 0.052, 0.017), 0xffafb7],
            [taperedRod([0, -0.21, 0], [0, -0.265, 0], 0.009, 0.035), 0xb01d36],
            [taperedRod([0, -0.26, 0], [0, -0.77, -0.1], 0.005, 0.005), 0xffead0],
        ]);
        root.add(child, toy);
        this.animate(root, 0);
        return root;
    },
    animate(root, t) {
        const [child, toy] = root.children;
        const a = (t * Math.PI) / 3;
        child.position.set(0.87 * Math.sin(a), 0, 0.87 * Math.cos(a));
        child.rotation.y = a + Math.PI / 2;
        child.children[0].rotation.x = 0.37 * Math.sin(6 * a);
        child.children[1].rotation.x = -child.children[0].rotation.x;
        toy.position.set(
            0.87 * Math.sin(a + 0.88),
            1.65 + 0.13 * Math.sin(a * 3),
            0.87 * Math.cos(a + 0.88),
        );
        toy.rotation.y = child.rotation.y;
    },
};
