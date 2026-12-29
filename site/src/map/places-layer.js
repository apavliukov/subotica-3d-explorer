import { setText, t } from '../ui/i18n.js';
import { places } from '../ui/places.js';
import { node, text } from './dom.js';
import { linkPoints } from './points.js';

/** @import { Layer, LayerContext } from './layers.js' */

function sourceLink() {
    const link = text('a', 'readMore');
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
}

/** @param {LayerContext} context @returns {Layer} */
export function createPlacesLayer(context) {
    const summary = node('div', 'summary panel');
    summary.setAttribute('aria-live', 'polite');
    const [name, note] = [node('strong'), node('span')];
    const more = sourceLink();
    summary.append(name, note, more);
    const list = node('ol', 'captions panel');
    context.panel.append(summary, list);

    const cards = places.map((place, index) => {
        const row = node('button', '', [text('strong', place.name), text('span', place.note)]);
        row.type = 'button';
        const link = sourceLink();
        link.href = place.source;
        const card = node('li', '', [row, link]);
        card.dataset.number = String(index + 1);
        list.append(card);
        return { card, row };
    });
    const points = linkPoints(
        context,
        places.map(({ x, z }, i) => ({ x, z, card: cards[i].card })),
        (index) => {
            setText(name, places[index].name);
            setText(note, places[index].note);
            more.href = places[index].source;
            cards.forEach(({ row }, i) => row.setAttribute('aria-pressed', String(i === index)));
        },
    );
    points.pins.forEach((pin, index) => {
        pin.dataset.i18nLabel = places[index].name;
        pin.setAttribute('aria-label', t(places[index].name));
    });
    return {
        get selected() {
            return points.selected;
        },
        select: (item) => points.open(places.findIndex((place) => place.name === item)),
    };
}
