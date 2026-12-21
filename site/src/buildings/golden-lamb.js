import { arch, reliefGeometry } from '../kit/facade-relief.js';

// Корзо 3, frames 061–064. Dimensions are visual estimates relative to Vojnich.
const plaster = '#a3c68e';
const cream = '#f5ead3';
const sandstone = '#dfc4a6';
const timber = '#493535';
const eaves = 10.9;

function arcade(x, width, sill, trim, rect, poly) {
    const spring = 3.38;
    const rise = 1.28;
    // Connect nested arches with sloping returns down to the glazing.
    let outer;
    for (const [inset, depth, shade] of [
        [0, 0.12, trim],
        [0.13, 0.29, trim],
        [0.19, 0.24, '#938b73'],
        [0.27, 0.26, cream],
        [0.42, 0.17, '#756e54'],
        [0.59, 0.04, '#494538'],
    ]) {
        const inner = arch(x, sill, width - inset * 2, spring, rise - inset).map(([u, y]) => [
            u,
            y,
            depth,
        ]);
        if (outer) {
            for (let i = 1; i < inner.length; i++) {
                const next = (i + 1) % inner.length;
                poly([outer[i], outer[next], inner[next], inner[i]], shade);
            }
        }
        outer = inner;
    }
    poly(outer, '#23232a');
    const span = width - 1.44;
    const left = x - span / 2;
    rect(left, sill, span, 2.84 - sill, '#343943', 0.05);
    for (let i = 0; i <= 4; i++)
        rect(left + (span * i) / 4 - 0.045, sill, 0.09, 2.9 - sill, '#211e20', 0.06);
    rect(left, 2.32, span, 0.12, '#211e20', 0.06);
    if (sill) {
        rect(x - width / 2, sill - 0.12, width, 0.12, cream, 0.22);
    } else {
        for (let i = 0; i < 3; i++) {
            rect(left - 0.3, i * 0.12, span + 0.6, 0.1, '#777574', 0.26 - i * 0.06);
        }
    }
}

function upperWindow(x, shuttered, rect, poly) {
    rect(x - 0.85, 6.17, 1.7, 2.95, sandstone, 0.19);
    rect(x - 0.69, 6.17, 1.38, 2.76, timber, 0.21);
    if (shuttered) {
        for (let i = 1; i < 16; i++) rect(x - 0.66, 6.17 + i * 0.17, 1.32, 0.025, '#684c3b', 0.22);
    } else {
        rect(x - 0.61, 6.21, 1.22, 2.62, '#47556a', 0.22);
        rect(x - 0.05, 6.21, 0.1, 1.9, timber, 0.23);
        for (const side of [-1, 1]) {
            const end = x + side * 0.62;
            const bar = [
                [x, 8],
                [end, 8.32],
                [end, 8.43],
                [x, 8.11],
            ];
            poly(side > 0 ? bar : bar.reverse(), timber, 0.23);
        }
    }
    poly(
        [
            [x - 0.52, 5.57],
            [x + 0.52, 5.57],
            [x + 0.85, 6.15],
            [x - 0.85, 6.15],
        ],
        sandstone,
        0.2,
    );
    rect(x - 0.92, 6.1, 1.84, 0.12, cream, 0.27);
    poly(
        [
            [x - 0.9, 9.1],
            [x + 0.9, 9.1],
            [x + 0.47, 9.52],
            [x - 0.47, 9.52],
        ],
        sandstone,
        0.2,
    );
    poly(
        [
            [x, 9.12],
            [x + 0.3, 9.29],
            [x + 0.3, 9.66],
            [x - 0.3, 9.66],
            [x - 0.3, 9.29],
        ],
        cream,
        0.23,
    );
}

function front(length, rect, poly) {
    // Leave the portals clear of the plinth and horizontal bands.
    for (const [left, right] of [
        [0, 0.28],
        [5.54, 5.79],
        [10.93, 11.62],
        [19.14, 19.8],
        [22.96, length],
    ]) {
        rect(left, 2.78, right - left, 0.35, cream, 0.1);
    }
    for (const [left, right] of [
        [0, 0.28],
        [5.54, 5.79],
        [10.93, 11.62],
        [19.14, length],
    ]) {
        rect(left, 0, right - left, 0.65, '#b7ab99', 0.1);
    }
    rect(0, 4.86, length, 0.3, cream, 0.17);
    arcade(2.91, 5.26, 0, cream, rect, poly);
    arcade(8.36, 5.14, 0, cream, rect, poly);
    arcade(15.38, 7.52, 0, plaster, rect, poly);
    arcade(21.38, 3.16, 2.42, cream, rect, poly);

    rect(0, 5.16, length, 0.13, '#756d59', 0.19);
    rect(0, 5.29, length, 0.2, cream, 0.28);
    for (let i = 1; i <= 9; i++) {
        const y = 5.49 + i * 0.48;
        rect(0, y, length, 0.026, '#7a956c', 0.05);
        for (let x = i % 2 ? 1 : 2; x < length; x += 2)
            rect(x, y - 0.48, 0.025, 0.48, '#819d75', 0.05);
    }
    for (const x of [11.1, 19.57]) rect(x, 5.5, 0.34, 4.6, '#809969', 0.14);
    [1.57, 4.22, 6.89, 9.56, 12.92, 15.48, 18.04, 21.56].forEach((x, i) =>
        upperWindow(x, [0, 3, 4, 7].includes(i), rect, poly),
    );

    rect(0, 10.02, length, 0.64, '#b49e80', 0.14);
    for (let i = 0; i < 24; i++) {
        const x = ((i + 0.5) * length) / 24;
        rect(x - 0.14, 9.87, 0.28, 0.73, sandstone, 0.31);
        rect(x - 0.2, 10.34, 0.4, 0.24, cream, 0.36);
    }
    rect(0, 10.59, length, 0.31, cream, 0.4);
    poly(arch(15.48, eaves, 8.4, eaves + 0.06, 0.88), sandstone, 0.1);
    rect(14.55, eaves, 1.86, 1.02, cream, 0.18);
}

export function goldenLambFacade(building) {
    if (
        building.osm_type !== 'way' ||
        building.osm_id !== 77810099 ||
        building.osm_version !== 5 ||
        building.height_m.origin !== 'estimated' ||
        building.height_m.value !== 6.6 ||
        building.geometry.type !== 'Polygon' ||
        building.geometry.coordinates.length !== 1
    )
        return null;
    const [ring] = building.geometry.coordinates;
    const index = ring.findIndex(([x, z]) => x === 128.84 && z === -80.47);
    if (index < 0 || ring[index + 1]?.[0] !== 152.14 || ring[index + 1][1] !== -84.73) return null;
    const geometry = reliefGeometry([[ring[index], ring[index + 1], front]]);
    return { geometry, palette: ['#766960', plaster], wallHeight: eaves };
}
