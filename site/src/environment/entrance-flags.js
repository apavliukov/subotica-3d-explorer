import { CanvasTexture, SRGBColorSpace } from 'three';
import { context2d } from '../kit/canvas-context.js';

function paintedFlag(draw) {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 320;
    const ctx = context2d(canvas);
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 480, 320);
    ctx.translate(240, 160);
    draw(ctx);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    return map;
}

export function provincialFlag() {
    return paintedFlag((ctx) => {
        ctx.fillStyle = '#ca2834';
        ctx.fillRect(-240, -160, 480, 32);
        ctx.fillStyle = '#252f87';
        ctx.fillRect(-240, -128, 480, 256);
        ctx.fillStyle = '#ffdf33';
        for (let j = 0; j < 3; j++) {
            ctx.beginPath();
            for (let i = 0; i < 10; i++) {
                const a = (i * Math.PI) / 5,
                    r = i % 2 ? 17 : 44;
                ctx.lineTo(r * Math.sin(a), -60 - r * Math.cos(a));
            }
            ctx.fill();
            ctx.rotate((2 * Math.PI) / 3);
        }
    });
}

// A small-scale rendering of the crowned mantle, wreath and cross.
export function traditionalFlag() {
    return paintedFlag((ctx) => {
        const gold = '#efbd35',
            red = '#cf1429';
        ctx.fillStyle = '#e61d2a';
        ctx.fillRect(-240, -160, 480, 107);
        ctx.fillStyle = '#0d6c98';
        ctx.fillRect(-240, -53, 480, 106);
        function oval(x, y, w, h, color, angle = 0) {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.ellipse(x, y, w, h, angle, 0, 2 * Math.PI);
            ctx.fill();
        }
        ctx.translate(0, 14);
        oval(0, 7, 65, 66, red);
        oval(0, 14, 56, 64, '#efe9dc');
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            oval(29, -48, 32, 14, gold, -0.16);
            oval(29, -51, 32, 14, red, -0.16);
            oval(56, -57, 8, 8, red);
            for (let j = 0; j < 12; j++) {
                const a = j * 0.15 - 0.58;
                const x = 41 * Math.cos(a),
                    y = 6 + 49 * Math.sin(a);
                oval(x, y, 5, 9, '#184933', a - 0.55);
                oval(x - 5, y + 2, 4, 8, '#417459', a + 0.55);
            }
            oval(9, -78, 14, 13, gold);
            oval(9, -78, 11, 10, red);
            ctx.restore();
        }
        ctx.fillStyle = gold;
        ctx.fillRect(-2, -99, 4, 31);
        ctx.fillRect(-7, -96, 14, 3);
        ctx.fillRect(-18, -69, 36, 6);
        oval(0, 54, 14, 6, '#174d8a', 0.44);
        oval(0, 15, 23, 26, gold);
        ctx.fillRect(-23, -15, 46, 32);
        oval(0, 15, 21, 24, red);
        ctx.fillStyle = red;
        ctx.fillRect(-21, -13, 42, 30);
        ctx.fillStyle = 'white';
        ctx.fillRect(-3, -13, 6, 52);
        ctx.fillRect(-21, 5, 42, 6);
        ctx.strokeStyle = gold;
        ctx.lineWidth = 3;
        for (const x of [-12, 12])
            for (const y of [-4, 21]) {
                ctx.beginPath();
                ctx.arc(x, y, 5, x < 0 ? -2 : 1.14, x < 0 ? 2 : 5.14);
                ctx.stroke();
            }
    });
}

export function cityFlag(arms) {
    return paintedFlag((ctx) => {
        ctx.fillStyle = '#91c9f4';
        ctx.fillRect(-240, 0, 480, 160);
        if (!arms) return;
        ctx.beginPath();
        ctx.arc(0, 0, 105, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(arms, -108, -108, 216, 216);
    });
}
