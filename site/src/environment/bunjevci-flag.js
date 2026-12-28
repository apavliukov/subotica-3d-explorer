import { CanvasTexture, PlaneGeometry, SRGBColorSpace } from 'three';
import { context2d } from '../kit/canvas-context.js';

// The two rectangular cuts in the fly are open even at grazing angles.
export function bunjevciCloth() {
    const cloth = new PlaneGeometry(1.89, 1.26, 20, 10).translate(0.945, -0.63, 0);
    const triangles = [];
    const indices = cloth.getIndex();
    if (!indices) throw new Error('Expected an indexed flag plane');
    for (let cell = 0; cell < 200; cell++) {
        const row = Math.floor(cell / 20);
        if (cell % 20 >= 18 && [2, 3, 6, 7].includes(row)) continue;
        for (let j = 0; j < 6; j++) triangles.push(indices.getX(6 * cell + j));
    }
    cloth.setIndex(triangles);
    return cloth;
}

// An original small-scale rendering of the arms. Keep the lion and grain
// distinct when the whole shield is only a few pixels wide from the square.
export function bunjevciMap() {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 400;
    const ctx = context2d(canvas);
    const sky = '#74c5f1',
        gold = '#ffca12',
        ink = '#141821',
        white = '#ffffff';
    ctx.fillStyle = white;
    ctx.fillRect(0, 0, 270, 400);
    ctx.fillStyle = sky;
    ctx.fillRect(270, 0, 330, 400);
    ctx.lineJoin = 'round';
    function polygon(fill, points, width = 2) {
        ctx.beginPath();
        for (const [x, y] of points) ctx.lineTo(x, y);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        if (width) {
            ctx.lineWidth = width;
            ctx.strokeStyle = ink;
            ctx.stroke();
        }
    }
    function star(x, y, r) {
        polygon(
            gold,
            Array.from({ length: 10 }, (_, i) => {
                const a = (i * Math.PI) / 5,
                    d = i % 2 ? r * 0.382 : r;
                return [x + Math.sin(a) * d, y - Math.cos(a) * d];
            }),
            0,
        );
    }
    star(405, 139, 37);
    star(324, 263, 37);
    star(486, 263, 37);
    ctx.translate(135, 200);
    // Mantling, lined in silver and gold.
    for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        for (let i = 0; i < 3; i++) {
            ctx.save();
            ctx.translate(0, i * 41 - 69);
            ctx.rotate(i * 0.19 - 0.18);
            polygon(side < 0 ? white : gold, [
                [17, 0],
                [66, -13],
                [102, -3],
                [118, 24],
                [98, 15],
                [110, 47],
                [80, 28],
                [53, 30],
                [31, 13],
            ]);
            polygon(sky, [
                [18, -3],
                [46, -19],
                [69, -22],
                [94, -13],
                [74, -12],
                [109, 4],
                [99, 24],
                [89, 10],
                [67, 4],
                [91, 31],
                [65, 24],
                [42, 7],
                [28, 10],
            ]);
            ctx.restore();
        }
        ctx.restore();
    }
    const shield = [
        [-54, -22],
        [54, -22],
        [49, 14],
        [53, 62],
        [42, 81],
        [12, 89],
        [0, 96],
        [-12, 89],
        [-42, 81],
        [-53, 62],
        [-49, 14],
    ];
    polygon(white, shield, 4);
    polygon(sky, [[0, -22], ...shield.slice(1, 7)], 0);
    // Three ears of wheat below the small stars.
    for (const i of [-1, 0, 1]) {
        star(23 + i * 14, 13 + Math.abs(i) * 4, 7);
        ctx.save();
        ctx.translate(23, 60);
        ctx.rotate(i * 0.33);
        polygon(
            gold,
            [
                [0, 17],
                [-1, -6],
                [-5, -24],
                [0, -38],
                [5, -24],
                [1, -6],
            ],
            1,
        );
        ctx.restore();
    }
    // Rampant lion with a raised sabre and a curled tail.
    polygon(
        gold,
        [
            [-32, 24],
            [-40, 22],
            [-34, 16],
            [-27, 12],
            [-17, 16],
            [-14, 26],
            [-19, 34],
            [-12, 51],
            [-9, 41],
            [-13, 33],
            [-8, 28],
            [-4, 42],
            [-8, 57],
            [-13, 60],
            [-11, 73],
            [-23, 73],
            [-18, 67],
            [-23, 56],
            [-33, 55],
            [-32, 64],
            [-43, 65],
            [-39, 60],
            [-39, 49],
            [-29, 44],
            [-27, 35],
            [-44, 43],
            [-46, 37],
            [-34, 30],
            [-45, 27],
            [-44, 21],
            [-33, 27],
        ],
        1.3,
    );
    polygon(
        gold,
        [
            [-44, 28],
            [-45, 12],
            [-39, 3],
            [-30, 0],
            [-40, 11],
        ],
        1,
    );
    // Helm, visor and mural crown.
    polygon(
        '#a6abb3',
        [
            [-30, -59],
            [0, -68],
            [30, -59],
            [22, -18],
            [0, -2],
            [-22, -18],
        ],
        3,
    );
    polygon(
        ink,
        [
            [-27, -56],
            [0, -47],
            [27, -56],
            [0, -39],
        ],
        0,
    );
    ctx.fillStyle = ink;
    for (const x of [-15, -8, 8, 15]) for (const y of [-33, -26]) ctx.fillRect(x - 1.5, y, 3, 4);
    polygon(gold, [
        [-24, -70],
        [24, -70],
        [21, -62],
        [-21, -62],
    ]);
    polygon('#ce342a', [
        [-22, -69],
        [-26, -83],
        [-16, -83],
        [-15, -78],
        [-6, -78],
        [-6, -85],
        [6, -85],
        [6, -78],
        [15, -78],
        [16, -83],
        [26, -83],
        [22, -69],
    ]);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    return map;
}
