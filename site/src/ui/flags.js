// Flags for the language list, drawn on a 60 × 40 field: Windows has no flag
// emoji. Small sizes only, so the Croatian shield is a plain chequerboard,
// and the Montenegrin eagle is an outline. Both Serbian scripts use the City Hall flag.

function stripes(...colors) {
    return colors
        .map((color, i) => `<path fill="${color}" d="M0 ${(i * 40) / 3}h60V40H0z"/>`)
        .join('');
}

function chequers() {
    let squares = '';
    for (let i = 0; i < 16; i++) {
        const [column, row] = [i % 4, Math.floor(i / 4)];
        const color = (column + row) % 2 ? '#fff' : '#d8232a';
        squares += `<path fill="${color}" d="M${22 + column * 4} ${11 + row * 4.5}h4v4.5h-4z"/>`;
    }
    return squares;
}

function stars() {
    let dots = '';
    for (let i = 0; i < 7; i++)
        dots += `<circle fill="#fff" cx="${13 + i * 5.6}" cy="${3 + i * 5.6}" r="1.9"/>`;
    return dots;
}

export const SERBIA = new URL('../assets/serbia.webp', import.meta.url).href;

const DRAWINGS = {
    en:
        '<path fill="#012169" d="M0 0h60v40H0z"/>' +
        '<path stroke="#fff" stroke-width="8" d="m0 0 60 40M60 0 0 40"/>' +
        '<path stroke="#c8102e" stroke-width="3" d="m0 0 60 40M60 0 0 40"/>' +
        '<path stroke="#fff" stroke-width="13" d="M30 0v40M0 20h60"/>' +
        '<path stroke="#c8102e" stroke-width="8" d="M30 0v40M0 20h60"/>',
    hu: stripes('#ce2939', '#fff', '#477050'),
    sr: SERBIA,
    'sr-Latn': SERBIA,
    hr: stripes('#d8232a', '#fff', '#171796') + chequers(),
    bs:
        '<path fill="#002395" d="M0 0h60v40H0z"/>' +
        '<path fill="#fecb00" d="M17 0h36v36z"/>' +
        stars(),
    cnr:
        '<path fill="#d3ae3b" d="M0 0h60v40H0z"/><path fill="#c40308" d="M3 3h54v34H3z"/>' +
        '<path fill="#d3ae3b" d="M30 12l-3-4-4 2 3 3-9-3 1 11 5 5 4-1-2 5 5 3 5-3-2-5 4 1 5-5 1-11-9 3 3-3-4-2z"/>',
    ru: stripes('#fff', '#0039a6', '#d52b1e'),
};

/**
 * @param {keyof typeof DRAWINGS} language
 * @param {{ round?: boolean }} [options] Round takes the square middle.
 */
export function flagIcon(language, { round = false } = {}) {
    if (language === 'sr' || language === 'sr-Latn')
        return `<img class="flag" src="${SERBIA}" alt="">`;
    const view = round ? '10 0 40 40' : '0 0 60 40';
    return `<svg class="flag" viewBox="${view}" aria-hidden="true">${DRAWINGS[language]}</svg>`;
}
