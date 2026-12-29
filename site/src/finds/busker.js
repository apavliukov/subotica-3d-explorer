import { CylinderGeometry } from 'three';
import { taperedRod as rod } from '../kit/detail-mesh.js';
import { oval, piece } from './parts.js';

const latin = 'Legendarna baka svira svoje pjesme i drži bocu na glavi.';
export const busker = {
    id: 'busker',
    x: 45,
    z: -70,
    height: 1,
    radius: 1.1,
    trigger: 5,
    note: {
        en: 'The legendary granny plays her songs with a bottle balanced on her head.',
        hu: 'A legendás nagymama a saját dalait játssza, és közben egy palackot egyensúlyoz a fején.',
        sr: 'Легендарна бака свира своје песме и држи флашу на глави.',
        'sr-Latn': 'Legendarna baka svira svoje pesme i drži flašu na glavi.',
        hr: latin,
        bs: latin,
        cnr: 'Legendarna baka svira svoje pjesme i drži flašu na glavi.',
        ru: 'Легендарная бабушка играет свои песни и удерживает бутылку на голове.',
    },
    build() {
        const skin = 0xdba27d,
            hair = 0xc4bdb0,
            coat = 0x66334a,
            dark = 0x34252a;
        const green = 0x167340;
        const woman = piece([
            [oval(-0.11, 0.075, 0.04, 0.083, 0.075, 0.15), dark],
            [oval(0.11, 0.075, 0.04, 0.083, 0.075, 0.15), dark],
            [
                new CylinderGeometry(0.17, 0.26, 0.72, 12).scale(1, 1, 0.76).translate(0, 0.51, 0),
                0x303545,
            ],
            [
                new CylinderGeometry(0.175, 0.236, 0.59, 12).scale(1, 1, 0.8).translate(0, 0.91, 0),
                coat,
            ],
            [oval(0, 1.19, 0, 0.222, 0.13, 0.145), coat],
            [oval(0, 1.286, 0, 0.162, 0.075, 0.144), 0xd29b43],
            [oval(0, 1.447, 0.018, 0.118, 0.146, 0.118), skin],
            [oval(0, 1.495, -0.018, 0.135, 0.129, 0.132), hair],
            [oval(0, 1.48, -0.135, 0.084, 0.08, 0.08), hair],
            [oval(0, 1.438, 0.132, 0.019, 0.026, 0.022), skin],
            [oval(-0.046, 1.46, 0.127, 0.009, 0.009, 0.008), dark],
            [oval(0.046, 1.46, 0.127, 0.009, 0.009, 0.008), dark],
            [rod([0, 1.62, 0], [0, 1.81, 0], 0.044, 0.044, 12), green],
            [rod([0, 1.81, 0], [0, 1.855, 0], 0.044, 0.019, 12), green],
            [rod([0, 1.855, 0], [0, 1.925, 0], 0.019, 0.019, 12), green],
            [rod([0, 1.925, 0], [0, 1.95, 0], 0.024, 0.024, 12), 0xe02023],
            [rod([-0.17, 1.21, 0.01], [-0.29, 1.02, 0.25], 0.078, 0.062), coat],
            [rod([0.17, 1.21, 0], [0.27, 0.94, 0.08], 0.078, 0.062), coat],
            [rod([0.27, 0.94, 0.08], [0.43, 1.16, 0.21], 0.062, 0.045), coat],
            [oval(-0.141, 0.948, 0.222, 0.192, 0.197, 0.071), 0xb76a31],
            [oval(0.058, 0.998, 0.222, 0.158, 0.155, 0.071), 0xc7803c],
            [oval(0.01, 0.99, 0.293, 0.061, 0.061, 0.005), dark],
            [rod([0.105, 1.02, 0.254], [0.65, 1.226, 0.254], 0.038, 0.029), dark],
            [rod([0.63, 1.22, 0.254], [0.75, 1.265, 0.254], 0.047, 0.052), 0x875231],
            [rod([-0.183, 0.922, 0.294], [0.72, 1.254, 0.294], 0.004, 0.004), 0xf6dbad],
            [oval(0.43, 1.15, 0.259, 0.049, 0.063, 0.055), skin],
        ]);
        const arm = piece([
            [rod([0, 0, 0], [0.183, -0.048, 0.068], 0.063, 0.045), coat],
            [oval(0.208, -0.055, 0.078, 0.061, 0.043, 0.035), skin],
        ]);
        arm.position.set(-0.29, 1.02, 0.25);
        woman.add(arm);
        woman.userData.feet = { spacing: 0.11, walking: false };
        woman.rotation.y = Math.PI;
        return woman;
    },
    animate(model, t) {
        model.children[0].rotation.z = 0.34 * Math.sin(4 * Math.PI * t);
    },
};
