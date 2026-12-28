import { Group } from 'three';
import { taperedRod } from '../kit/detail-mesh.js';
import { oval, piece } from './parts.js';

const latin = 'Neko je ostavio izgubljenu rukavicu na ogradi.';
export const glove = {
    id: 'glove',
    // Halfway between two posts on the long lawn edge facing City Hall.
    x: -65.78 + (36.71 * 16.5) / 31,
    z: -5.59 - (26.84 * 16.5) / 31,
    height: 0.38,
    radius: 0.17,
    trigger: 3.25,
    note: {
        en: 'Someone hung a lost glove on the railing.',
        hu: 'Valaki a korlátra akasztott egy elveszett kesztyűt.',
        sr: 'Неко је оставио изгубљену рукавицу на огради.',
        'sr-Latn': latin,
        hr: 'Netko je ostavio izgubljenu rukavicu na ogradi.',
        bs: latin,
        cnr: latin,
        ru: 'Кто-то повесил потерянную перчатку на ограду.',
    },
    build() {
        const root = new Group();
        root.rotation.y = 0.631;
        const red = 0xb71e38;
        const knit = piece([
            [oval(0, 0.018, 0, 0.067, 0.022, 0.05), red],
            [oval(0, -0.032, -0.032, 0.062, 0.059, 0.018), red],
            [oval(0, -0.066, 0.032, 0.061, 0.078, 0.026), red],
            [oval(0, -0.027, 0.035, 0.067, 0.014, 0.027), 0xffdfad],
            [
                oval(-0.064, -0.084, 0.034, 0.021, 0.05, 0.019)
                    .rotateZ(-0.34)
                    .translate(0.028, -0.025, 0),
                red,
            ],
            ...[0.063, 0.079, 0.071, 0.053].map((length, i) => {
                const x = (i - 1.5) * 0.027;
                return /** @type {import('../kit/detail-mesh.js').DetailPart} */ ([
                    taperedRod([x, -0.113, 0.033], [x * 1.1, -0.113 - length, 0.033], 0.015, 0.012),
                    red,
                ]);
            }),
        ]);
        knit.position.y = 0.455;
        root.add(knit);
        return root;
    },
    animate(root, t) {
        root.children[0].rotation.z = 0.1 * Math.sin(t * Math.PI) * Math.sin((t * Math.PI) / 6);
    },
};
