import { balcony } from '../kit/balcony.js';

/** @import { Draw, Polygon, Rectangle } from '../kit/facade-relief.js' */

const stone = '#dfcba4';
const shadow = '#88755d';
const cream = '#f5e5bd';
const metal = '#443f3d';

// Frames 071 and 081. Each shop has a deep display, fascia and clerestory.
function shop(left, width, color, rect) {
    rect(left, 0, width, 5.32, '#625d57', 0.03);
    rect(left + 0.1, 0.15, width - 0.2, 2.55, '#334451', 0.06);
    rect(left + 0.1, 3.64, width - 0.2, 1.52, '#89969b', 0.06);
    const panes = Math.max(2, Math.round(width / 1.1));
    for (let i = 1; i < panes; i++) {
        const x = left + (width * i) / panes;
        rect(x - 0.04, 0.12, 0.08, 5.1, metal, 0.09);
        rect(x - 0.17, 3.67, 0.1, 1.48, '#c1c6c0', 0.08);
    }
    rect(left, 0, 0.18, 5.32, '#a19a88', 0.12);
    rect(left + 0.18, 0.12, width - 0.18, 0.21, metal, 0.11);
    rect(left + 0.18, 2.13, width - 0.18, 0.08, metal, 0.11);
    if (width > 3.5) {
        const door = left + width / panes;
        rect(door - 0.06, 0, 1.23, 2.21, '#887e70', 0.12);
        rect(door + 0.03, 0.1, 1.05, 2.02, '#485966', 0.13);
        rect(door + 0.86, 0.8, 0.05, 0.51, cream, 0.16);
    }
    rect(left, 2.7, width, 0.94, color, 0.15);
    rect(left, 2.7, width, 0.08, metal, 0.17);
}

function opening(x, bottom, width, height, blind, rect) {
    rect(x - width / 2 - 0.1, bottom - 0.1, width + 0.2, height + 0.2, shadow, 0.07);
    rect(x - width / 2, bottom, width, height, '#536176', 0.09);
    for (const side of [-1, 1])
        rect(x + (side * width) / 6 - 0.04, bottom, 0.08, height, cream, 0.11);
    rect(x - width / 2, bottom + height - blind, width, blind, '#ece3ce', 0.13);
    rect(x - width / 2 - 0.14, bottom - 0.14, width + 0.28, 0.14, cream, 0.16);
}

function courses(length, rect) {
    for (const [y, h, shade] of [
        [5.32, 0.16, shadow],
        [5.48, 0.28, stone],
        [6.5, 0.14, cream],
        [12.55, 0.22, shadow],
        [12.77, 0.43, stone],
    ]) {
        rect(0, y, length, h, shade, 0.23);
    }
    const count = Math.round(length / 0.51);
    for (let i = 0; i < count; i++) rect((i * length) / count, 12.47, 0.19, 0.27, cream, 0.26);
}

/**
 * @param {boolean} korzo The Korzo wing rather than the square wing.
 * @returns {Draw}
 */
export function shoppingWing(korzo) {
    return function wing(length, rect, poly) {
        const span = length / 6;
        const signs = korzo
            ? ['#332e3d', '#93404a', '#b7afa0', '#252431', '#1e3456', '#1e3456']
            : Array(6).fill('#455d53');
        for (let i = 0; i < 6; i++) {
            const left = i * span,
                x = left + span / 2;
            const recessed = i % 2 === (korzo ? 0 : 1);
            shop(left, span, signs[i], rect);
            if (recessed) {
                rect(left, 5.75, span, 6.77, '#b39d7a', 0.02);
                rect(left, 12.17, span, 0.38, shadow, 0.04);
                rect(left, 5.76, span, 0.74, shadow, 0.05);
                for (let j = 0; j < 12; j++)
                    rect(left + ((j + 0.5) * span) / 12 - 0.08, 5.76, 0.16, 0.74, stone, 0.19);
                balcony(x, 9.4, 2.72, 0.89, stone, metal, rect, poly);
            } else {
                rect(x - 0.78, 8.6, 1.56, 0.84, shadow, 0.05);
                rect(x - 0.7, 8.68, 1.4, 0.68, stone, 0.07);
                poly(
                    [
                        [x, 8.79],
                        [x + 0.39, 9.02],
                        [x, 9.25],
                        [x - 0.39, 9.02],
                    ],
                    cream,
                    0.1,
                );
            }
            opening(x, 6.69, 2, 1.64, i % 3 === 2 ? 0.25 : 0.8, rect);
            opening(
                x,
                recessed ? 9.4 : 9.83,
                2,
                recessed ? 2.45 : 2.02,
                recessed ? 0.28 : 1.14,
                rect,
            );
            rect(left, 5.76, 0.18, 6.79, cream, 0.18);
        }
        courses(length, rect);
    };
}

/** @type {Draw} */
export function turn(length, rect) {
    shop(0, length, '#4373a2', rect);
    for (const y of [6.8, 9.83]) opening(length / 2, y, length * 0.57, 1.94, 0.5, rect);
    rect(0, 5.76, length, 0.74, shadow, 0.05);
    for (let i = 0; i < 6; i++)
        rect(((i + 0.5) * length) / 6 - 0.07, 5.76, 0.14, 0.74, stone, 0.19);
    for (const x of [0, length - 0.22]) rect(x, 6.64, 0.22, 5.91, stone, 0.2);
    courses(length, rect);
}
