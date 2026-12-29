import { ConeGeometry, Mesh } from 'three';
import { livingMaterial, taperedRod as rod } from '../kit/detail-mesh.js';
import { pigeonBody } from '../environment/flock.js';
import { oval, piece } from './parts.js';

const latin = 'Mačka s klupe promatra golubove.';
export const cat = {
    // Middle seat in the northwest row, facing southeast.
    id: 'cat',
    x: -80.28,
    z: -86.34,
    height: 0.78,
    radius: 0.52,
    trigger: 4,
    note: {
        en: 'A cat watches the pigeons from a bench.',
        hu: 'Egy macska a padról figyeli a galambokat.',
        sr: 'Мачка са клупе посматра голубове.',
        'sr-Latn': 'Mačka sa klupe posmatra golubove.',
        hr: latin,
        bs: latin,
        cnr: 'Mačka sa klupe posmatra golubove.',
        ru: 'Кот со скамейки наблюдает за голубями.',
    },
    build() {
        const ginger = 0xc76827,
            cream = 0xffe5bc,
            stripe = 0x813711;
        const body = piece([
            [oval(0, 0.63, 0, 0.135, 0.15, 0.142), ginger],
            [oval(0, 0.71, 0.055, 0.109, 0.16, 0.102), ginger],
            [oval(0, 0.705, 0.12, 0.083, 0.123, 0.056), cream],
            [rod([0, 0.535, 0], [0.25, 0.52, 0.09], 0.043, 0.031), ginger],
            [rod([0.25, 0.52, 0.09], [0.33, 0.51, 0.27], 0.032, 0.03), stripe],
            [rod([0.33, 0.51, 0.27], [0.35, 0.38, 0.3], 0.031, 0.024), cream],
        ]);
        const head = piece([
            [oval(0, 0, 0, 0.121, 0.106, 0.103), ginger],
            [oval(0, -0.039, 0.081, 0.069, 0.04, 0.035), cream],
            [oval(0, -0.024, 0.115, 0.016, 0.011, 0.009), 0x592f29],
            [oval(0, 0.064, 0.077, 0.012, 0.04, 0.009), stripe],
        ]);
        head.position.set(0, 0.872, 0.104);
        body.add(head);
        const pigeon = pigeonBody();
        for (const side of [-1, 1]) {
            const x = side * 0.054;
            body.add(
                piece([
                    [rod([x, 0.65, 0.132], [x, 0.509, 0.15], 0.036, 0.029), ginger],
                    [oval(x, 0.51, 0.17, 0.038, 0.027, 0.05), cream],
                ]),
            );
            head.add(
                piece([
                    [
                        new ConeGeometry(0.062, 0.132, 4)
                            .rotateZ(-side * 0.22)
                            .translate(side * 0.078, 0.097, 0),
                        stripe,
                    ],
                    [oval(x, 0.009, 0.091, 0.022, 0.022, 0.012), 0xbccb6b],
                    [oval(x, 0.009, 0.102, 0.009, 0.018, 0.006), 0x24191c],
                ]),
            );
            const bird = new Mesh(pigeon, livingMaterial);
            bird.position.set(side * 0.54, 0.01, 1.28 + side * 0.18);
            bird.rotation.y = -side * 1.24;
            body.add(bird);
        }
        body.rotation.y = 0.6;
        return body;
    },
    animate(model, t) {
        const head = model.children[0];
        head.rotation.x = 0.46;
        head.rotation.y = 0.46 * Math.tanh(3 * Math.sin((t * Math.PI * 2) / 3));
    },
};
