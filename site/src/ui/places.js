import { setText } from './i18n.js';

/** @import { StringKey } from './strings.js' */

// Scene metres. The anchors follow the public entrances and fountain centres.
// Sources for the captions are relative to docs/.
/** @type {{name: StringKey, note: StringKey, x: number, z: number, radius: number}[]} */
export const places = [
    // DATA_SOURCES.md, City Hall reference case (relation 1180039).
    { name: 'cityHall', note: 'hallNote', x: -18.5, z: -24, radius: 16 },
    // WALK.md, P1.4, municipal operating view and opening-day report.
    { name: 'blueFountain', note: 'blueNote', x: -40.82, z: -58.8, radius: 18 },
    { name: 'newFountain', note: 'newNote', x: 96.16, z: -9.37, radius: 16 },
    // p3/THEATRE.md, right wing and portico.
    { name: 'theatre', note: 'theatreNote', x: 99.5, z: -52, radius: 18 },
    // p3/LIBRARY.md, frame 053.
    { name: 'library', note: 'libraryNote', x: 138.2, z: 21.1, radius: 17 },
    // p5/README.md, frames 049 and 076.
    { name: 'monument', note: 'monumentNote', x: 70.77, z: -36.41, radius: 14 },
];

export function createPlaceGuide() {
    const seen = new Set();
    return ({ x, z }) => {
        if (seen.size === places.length) return;
        const place = places.find(
            (p) => !seen.has(p) && (x - p.x) ** 2 + (z - p.z) ** 2 <= p.radius ** 2,
        );
        if (place) seen.add(place);
        return place;
    };
}

export function createCaptions(viewport) {
    const visit = createPlaceGuide();
    const caption = document.createElement('aside');
    const name = document.createElement('strong');
    const note = document.createElement('span');
    caption.className = 'place-caption';
    caption.setAttribute('role', 'status');
    caption.hidden = true;
    caption.append(name, note);
    viewport.append(caption);
    let timeout;
    function hide() {
        clearTimeout(timeout);
        caption.hidden = true;
    }
    return {
        hide,
        check(position) {
            const place = visit(position);
            if (!place) return;
            hide();
            setText(name, place.name);
            setText(note, place.note);
            caption.hidden = false;
            timeout = setTimeout(hide, 6500);
        },
    };
}
