import { reliefGeometry } from '../kit/facade-relief.js';

// The west frontage immediately north of the Korzo corner in frames 079–081.
// The regular spacing behind the trees is inferred. Keep the imported roofline.
const street = [
    [60.81, -160.98],
    [63.96, -131.42],
    [66.38, -108.72],
    [66.9, -103.34],
];
const wall = '#e1d7bd';
const stone = '#aba79c';
const trim = '#f4ead4';
const glass = '#46515d';
const shadow = '#514d49';
const projection = 0.94;

function frontage(bays, last) {
    return function draw(length, rect, poly) {
        const span = length / bays;
        const end = last ? length - 0.6 : length;
        // The apartment floors project above the shaded ground-floor piers.
        rect(0, 0, length, 3.8, shadow, 0.02);
        rect(0, 3.8, end, 13.44, wall, projection);
        poly(
            [
                [0, 3.8, 0],
                [end, 3.8, 0],
                [end, 3.8, projection],
                [0, 3.8, projection],
            ],
            shadow,
        );
        if (last) {
            poly(
                [
                    [end, 3.8, projection],
                    [end, 3.8, 0],
                    [end, 17.24, 0],
                    [end, 17.24, projection],
                ],
                stone,
            );
            rect(end, 0, length - end, 3.8, stone, 0.12);
        }
        rect(0, 17.24, end, 2.28, shadow, 0.03);
        poly(
            [
                [0, 19.52, 0],
                [end, 19.52, 0],
                [end, 19.52, 1.12],
                [0, 19.52, 1.12],
            ],
            shadow,
        );
        poly(
            [
                [0, 19.8, 1.12],
                [end, 19.8, 1.12],
                [end, 19.8, 0],
                [0, 19.8, 0],
            ],
            stone,
        );
        if (last) {
            rect(end - 0.16, 17.24, 0.16, 2.28, trim, projection);
            poly(
                [
                    [end, 17.24, projection],
                    [end, 17.24, 0],
                    [end, 19.52, 0],
                    [end, 19.52, projection],
                ],
                stone,
            );
            poly(
                [
                    [end, 19.52, 1.12],
                    [end, 19.52, 0],
                    [end, 19.8, 0],
                    [end, 19.8, 1.12],
                ],
                shadow,
            );
        }
        rect(0, 19.52, end, 0.28, '#675d51', 1.12);
        for (let row = 0; row <= 4; row++) {
            const y = 3.8 + 3.36 * row;
            rect(0, y, end, 0.14, stone, 1.01);
            rect(0, y + 0.14, end, 0.09, trim, 1.06);
        }
        for (let i = 0; i < bays; i++) {
            const left = i * span;
            const right = Math.min(left + span, end);
            const width = right - left;
            rect(left, 0, 0.53, 3.8, wall, 0.22);
            rect(left, 0, 0.53, 1.1, '#777779', 0.23);
            rect(left + 0.67, 0.13, width - 0.86, 2.96, '#34404a', 0.06);
            rect(left + width * 0.55, 0.13, 0.08, 2.96, stone, 0.08);
            rect(left + 0.67, 2.55, width - 0.86, 0.08, stone, 0.08);

            for (let row = 0; row < 4; row++) {
                const y = 4.79 + row * 3.36;
                const recessed = i % 3 === 1;
                const x = left + 0.37,
                    w = width - 0.74;
                rect(x, y, w, 1.73, recessed ? '#766d60' : glass, 0.97);
                if (recessed) {
                    rect(x + 0.22, y, w * 0.62, 1.73, glass, 0.99);
                    rect(x, y - 0.05, w, 0.39, trim, 1.04);
                } else {
                    for (let j = 1; j < 4; j++) rect(x + (w * j) / 4, y, 0.07, 1.73, trim, 1.01);
                    if ((i + row) % 3 === 0) rect(x, y + 1.07, w, 0.66, '#cdc8bc', 1.03);
                }
                rect(x - 0.06, y - 0.11, w + 0.12, 0.11, shadow, 1.08);
            }
            for (let j = 0; j < 3; j++)
                rect(left + (width * j) / 3, 17.24, 0.13, 2.28, trim, projection);
        }
    };
}

export function squareApartments(building) {
    if (
        building.osm_type !== 'way' ||
        building.osm_id !== 77810148 ||
        building.osm_version !== 5 ||
        building.height_m.origin !== 'estimated' ||
        building.height_m.value !== 19.8 ||
        building.geometry.type !== 'Polygon' ||
        building.geometry.coordinates.length !== 1
    )
        return null;
    const [ring] = building.geometry.coordinates;
    if (!street.every(([x, z], i) => ring[i + 1]?.[0] === x && ring[i + 1][1] === z)) return null;
    const geometry = reliefGeometry([
        [street[0], street[1], frontage(6, false)],
        [street[1], street[2], frontage(5, false)],
        [street[2], street[3], frontage(1, true)],
    ]);
    return { geometry, palette: ['#796f62', wall] };
}
