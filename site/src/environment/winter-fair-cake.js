import { CylinderGeometry, PlaneGeometry } from 'three';

// Pen strokes on a 4 by 8 grid. Separate paths carry the Hungarian accents.
const strokes = {
    K: '0007 0347 0340',
    ü: '040110304144 0607 3637',
    r: '0004 022444',
    t: '17012040 0444',
    ő: '011030414334140301 0618 2638',
    s: '4414031232413000',
    k: '0007 0244 0240',
    a: '04344340 421201103041',
    l: '170130',
    á: '04344340 421201103041 1628',
    c: '441403011040',
};

function cakeSign(b) {
    const [cx, cy, cz] = b.anchors.sign;
    for (const [radius, d, colour] of [
        [0.55, 0.058, 0x895533],
        [0.515, 0.065, 0xffe4ae],
    ]) {
        b.add(
            new CylinderGeometry(radius, radius, d, 24)
                .scale(1, 1, 0.43)
                .rotateX(Math.PI / 2)
                .translate(cx, cy, cz),
            colour,
        );
    }
    for (const [i, letter] of [...'Kürtőskalács'].entries()) {
        for (const path of strokes[letter].split(' ')) {
            for (let j = 0; j < path.length - 2; j += 2) {
                const [x, y, u, v] = path
                    .slice(j, j + 4)
                    .split('')
                    .map(Number);
                const line = new PlaneGeometry(Math.hypot(u - x, v - y) * 0.013 + 0.008, 0.012);
                line.rotateZ(Math.atan2(v - y, u - x));
                b.add(
                    line.translate(
                        (i * 6 + (x + u) / 2 - 35) * 0.013,
                        cy + ((y + v) / 2 - 3) * 0.013,
                        cz + 0.036,
                    ),
                    0x612c21,
                );
            }
        }
    }
}

export function cakePorch(b, trim) {
    const { x, z } = b;
    const chestnut = 0xa85e39;
    b.shelf(0.98, z - 0.16, 2 * x, 0.32, trim);
    b.box(trim, 0, 0.49, z - 0.066, 2 * x - 0.02, 0.91, 0.065);
    for (const s of [-1, 1]) {
        b.box(trim, s * (x - 0.115), 0.95, z - 0.685, 0.23, 0.06, 0.73);
        for (let i = 0; i < 7; i++)
            b.box(chestnut, s * (x - 0.04), 0.49, z - 0.12 - i * 0.14, 0.06, 0.9, 0.136);
        b.box(0xf0cf9a, s * (x - 0.27), 1.43, z - 1.037, 0.29, 0.55, 0.02);
        b.box(trim, s * (x - 0.04), 2.04, z - 0.52, 0.1, 0.115, 1.1);
    }
    const pitch = (2 * x) / 21;
    for (let i = -10; i <= 10; i++) {
        const a = i * pitch;
        b.box(chestnut, a, 0.48, z - 0.026, pitch - 0.006, 0.9, 0.04);
        // Scalloped apron, with backed heart and spindle cuts below.
        const point = (u, v) => [a + u * pitch, v, z + 0.003];
        b.face(
            0xb36c42,
            point(-0.5, 0.93),
            point(-0.5, 0.846),
            point(0, 0.82),
            point(0.5, 0.846),
            point(0.5, 0.93),
        );
        if (i % 2) {
            b.face(trim, point(0, 0.22), point(0.16, 0.51), point(0, 0.75), point(-0.16, 0.51));
        } else {
            for (const s of [-1, 1]) {
                const half = [
                    point(0, 0.54),
                    point(s * 0.38, 0.643),
                    point(s * 0.31, 0.68),
                    point(s * 0.14, 0.69),
                    point(0, 0.663),
                ];
                b.face(trim, ...(s === 1 ? half : half.reverse()));
            }
        }
    }
    b.anchors.sign[1] = 2.28;
    cakeSign(b);
}
