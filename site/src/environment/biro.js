import { CylinderGeometry, ExtrudeGeometry, PlaneGeometry, Shape } from 'three';
import { sculpture, turned } from './garden-sculpture.js';

// D33. Polished ridges catch the light against the dark brown casting.
const bronze = '#765a46';
const coat = '#5a4437';
const shadow = '#33281f';
const highlight = '#a98d6d';

function head() {
    const face = sculpture();
    const { parts, oval } = face;
    // High forehead, receding hairline and close moustache.
    parts.push([
        turned(
            [
                [0, 0],
                [0.062, 0.016],
                [0.098, 0.084],
                [0.111, 0.162],
                [0.104, 0.235],
                [0.075, 0.279],
                [0.034, 0.298],
                [0, 0.301],
            ],
            12,
        ).scale(1, 1, 1.15),
        bronze,
    ]);
    oval(0, 0.163, -0.057, 0.114, 0.141, 0.098, coat);
    oval(0, 0.112, 0.124, 0.024, 0.049, 0.043, highlight);
    oval(0, 0.047, 0.09, 0.045, 0.026, 0.024, bronze);
    for (const s of [-1, 1]) {
        oval(s * 0.106, 0.117, -0.01, 0.023, 0.046, 0.031, bronze);
        oval(s * 0.093, 0.191, -0.027, 0.026, 0.061, 0.077, coat);
        oval(s * 0.043, 0.15, 0.113, 0.03, 0.01, 0.009, shadow);
        oval(s * 0.044, 0.165, 0.111, 0.041, 0.011, 0.013, highlight, -s * 0.13);
        oval(s * 0.026, 0.081, 0.113, 0.034, 0.013, 0.013, shadow, -s * 0.33);
    }
    return face;
}

export function biro() {
    const statue = sculpture();
    const { parts, oval, rod, place } = statue;
    // Follow the staggered shoes. The outline is drawn in X, -Z before rotation.
    const plate = new Shape();
    plate.moveTo(-0.24, 0.41);
    plate.lineTo(-0.09, 0.51);
    plate.lineTo(0.016, 0.45);
    plate.lineTo(0.22, -0.08);
    plate.lineTo(0.258, -0.48);
    plate.lineTo(0.16, -0.604);
    plate.lineTo(0.014, -0.57);
    plate.lineTo(-0.065, -0.23);
    plate.lineTo(-0.237, 0.1);
    parts.push([
        new ExtrudeGeometry(plate, { depth: 0.045, bevelEnabled: false }).rotateX(-Math.PI / 2),
        bronze,
    ]);
    for (const s of [-1, 1]) {
        const x = s * 0.117,
            z = s * 0.305;
        const knee = [x, 0.604, z * 0.55 + 0.054];
        rod([x, 0.13, z], knee, 0.088, 0.105, coat, 8);
        rod(knee, [x, 1.143, 0], 0.105, 0.139, coat, 8);
        oval(x, 0.597, knee[2], 0.108, 0.089, 0.111, coat);
        oval(x, 0.116, z + 0.056, 0.106, 0.079, 0.221, shadow);
        oval(x, 0.152, z + 0.016, 0.092, 0.085, 0.146, coat);
    }
    // The open jacket falls below the waistcoat, with the shirt and tie in the V.
    parts.push([
        turned(
            [
                [0.271, 0.954],
                [0.265, 1.167],
                [0.232, 1.338],
                [0.291, 1.653],
                [0.248, 1.746],
                [0.103, 1.817],
            ],
            12,
        ).scale(1, 1, 0.709),
        coat,
    ]);
    oval(0, 1.45, 0.138, 0.215, 0.381, 0.091, bronze);
    rod([0, 1.727, 0.043], [0, 1.92, 0.097], 0.124, 0.087, bronze);
    oval(0, 1.718, 0.157, 0.115, 0.104, 0.065, highlight);
    oval(0, 1.678, 0.219, 0.033, 0.089, 0.026, shadow);
    for (const s of [-1, 1]) {
        rod([s * 0.169, 0.954, 0.106], [s * 0.181, 1.705, 0.09], 0.117, 0.102, coat, 7);
        oval(s * 0.123, 1.555, 0.186, 0.061, 0.235, 0.045, bronze, -s * 0.362);
        oval(s * 0.153, 1.692, 0.163, 0.055, 0.126, 0.049, highlight, s * 0.514);
        oval(s * 0.235, 1.623, 0.009, 0.152, 0.144, 0.144, coat);
    }
    for (let i = 0; i < 4; i++) oval(0, 1.28 + i * 0.082, 0.222, 0.015, 0.015, 0.012, highlight);
    const portrait = head();
    for (const [shape] of portrait.parts) shape.rotateX(0.154);
    place(portrait, 0, 1.819, 0.138, -0.217);

    // Right hand swings free. The left forearm carries the folded overcoat.
    rod([-0.25, 1.662, 0.024], [-0.381, 1.292, 0.119], 0.119, 0.092, coat, 8);
    rod([-0.381, 1.302, 0.119], [-0.373, 1.082, 0.294], 0.097, 0.068, coat, 8);
    oval(-0.366, 1.027, 0.318, 0.056, 0.103, 0.066, bronze, -0.225);
    oval(-0.316, 1.026, 0.348, 0.022, 0.058, 0.024, highlight, 0.39);
    oval(-0.381, 1.295, 0.119, 0.097, 0.098, 0.101, coat);
    oval(0.372, 1.289, -0.067, 0.112, 0.107, 0.109, coat);
    rod([0.248, 1.664, 0], [0.372, 1.289, -0.067], 0.122, 0.093, coat, 8);
    rod([0.375, 1.278, -0.064], [0.263, 1.244, 0.336], 0.104, 0.067, coat, 8);
    oval(0.256, 1.191, 0.366, 0.066, 0.108, 0.059, bronze, -0.23);
    oval(0.367, 1.279, 0.153, 0.193, 0.134, 0.253, bronze, -0.29);
    for (let i = 0; i < 4; i++) {
        const x = 0.285 + i * 0.05;
        rod(
            [x + 0.005, 0.592 + i * 0.032, 0.28 - i * 0.122],
            [x, 1.293, 0.24 - i * 0.081],
            0.079,
            0.094,
            i % 2 ? coat : bronze,
            7,
        );
    }
    return statue;
}

// Stroke paths for the Hungarian name on the front, in a 3 by 5 grid.
// Each short stroke is tangent to the column at its midpoint.
function nameplate(panel, gold) {
    const letters = {
        B: ['00052534332303', '2332312000'],
        Í: ['1015', '1617'],
        R: ['00052534332303', '1330'],
        O: ['010415253431201001'],
        Ó: ['010415253431201001', '1627'],
        K: ['0005', '0235', '1230'],
        Á: ['00152530', '0232', '1627'],
        L: ['050030'],
        Y: ['051335', '1310'],
    };
    for (const [i, letter] of [...'BÍRÓ KÁROLY'].entries()) {
        if (letter === ' ') continue;
        for (const path of letters[letter]) {
            for (let j = 2; j < path.length; j += 2) {
                const x = Number(path[j - 2]),
                    y = Number(path[j - 1]);
                const dx = Number(path[j]) - x,
                    dy = Number(path[j + 1]) - y;
                const angle = ((i - 5) * 5 + x + dx / 2 - 1.5) * 0.019;
                const mark = new PlaneGeometry(0.0085 * Math.hypot(dx, dy) + 0.002, 0.005);
                panel.parts.push([
                    mark
                        .rotateZ(Math.atan2(dy, dx))
                        .translate(0, 1.8 + (y + dy / 2) * 0.0085, 0.449)
                        .rotateY(angle),
                    gold,
                ]);
            }
        }
    }
}

// The adjacent domed information column. Use short gilt rules for the
// inscription blocks so the curved surface needs no texture or extra draw.
export function biroColumn(radius) {
    const column = sculpture();
    const { parts, oval } = column;
    const gold = '#d3ae7e';
    parts.push(
        [new CylinderGeometry(radius - 0.025, radius, 0.211, 24).translate(0, 0.106, 0), '#754438'],
        [new CylinderGeometry(0.446, 0.446, 2.103, 24, 1, true).translate(0, 1.258, 0), shadow],
        [
            turned(
                [
                    [0.446, 2.286],
                    [0.495, 2.322],
                    [0.48, 2.385],
                    [0.408, 2.422],
                    [0.376, 2.581],
                    [0.289, 2.714],
                    [0.144, 2.802],
                    [0, 2.827],
                ],
                16,
            ),
            coat,
        ],
    );
    for (const y of [0.237, 2.253, 2.389]) {
        parts.push([
            new CylinderGeometry(0.459, 0.459, 0.021, 24, 1, true).translate(0, y, 0),
            bronze,
        ]);
    }
    for (let i = 0; i < 4; i++) {
        const panel = sculpture();
        for (const s of [-1, 1]) {
            panel.box(s * 0.291, 1.25, 0.345, 0.009, 1.97, 0.01, bronze);
            for (const y of [0.413, 2.096]) {
                panel.oval(s * 0.177, y, 0.411, 0.029, 0.094, 0.015, gold, -s * 0.56);
            }
        }
        for (let row = 0; row < 15; row++) {
            const group = Math.floor(row / 5);
            const arc = [0.51, 0.817, 0.904, 0.77, 0.876, 0.63][row % 6];
            panel.parts.push([
                new CylinderGeometry(0.45, 0.45, 0.012, 4, 1, true, -arc / 2, arc).translate(
                    0,
                    1.574 - row * 0.056 - group * 0.091,
                    0,
                ),
                highlight,
            ]);
        }
        if (i === 0) nameplate(panel, gold);
        else panel.box(0, 1.827, 0.449, 0.262, 0.034, 0.013, gold);
        panel.box(0, 1.754, 0.449, 0.139, 0.012, 0.01, gold);
        column.place(panel, 0, 0, 0, (i * Math.PI) / 2);
    }
    oval(0, 2.835, 0, 0.073, 0.059, 0.073, bronze);
    return column;
}
