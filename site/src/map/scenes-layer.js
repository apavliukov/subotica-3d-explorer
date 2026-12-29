import { SOUND_SOURCES } from '../environment/soundscape.js';
import { definitions } from '../finds/index.js';
import { currentLanguage, onLanguageChange, setText } from '../ui/i18n.js';
import { button, node } from './dom.js';
import { linkPoints } from './points.js';

/** @import { Layer, LayerContext } from './layers.js' */

// scripts/find-pictures.mjs takes them.
/** @type {Record<string, string>} */
const pictures = import.meta.glob('../assets/finds/*.webp', {
    eager: true,
    query: '?url',
    import: 'default',
});
const pictureOf = (find) => pictures[`../assets/finds/${find.id}.webp`];
const noteOf = (find) => find.note[currentLanguage()];
const soundOf = (find) => SOUND_SOURCES.find((source) => source.find === find.id);

/**
 * Visitors see "scenes"; the code of the walk calls them finds (src/finds/).
 * @param {LayerContext} context
 * @returns {Layer}
 */
export function createScenesLayer(context) {
    const picture = node('img');
    picture.alt = '';
    const note = node('p');
    note.setAttribute('aria-live', 'polite');
    const listen = button('listen', () => (player ? silence() : play()));
    const onSoundMap = button('onSoundMap', () => {
        const sound = soundOf(definitions[selected]);
        if (sound) context.open('sounds', sound.name);
    });
    onSoundMap.className = 'cross-link';
    const actions = node('div', 'row', [listen, onSoundMap]);
    const list = node('ol', 'thumbnails');
    context.panel.append(node('div', 'scene panel', [picture, note, actions]), list);
    let selected = 0;
    /** @type {HTMLAudioElement | undefined} */
    let player;

    const cards = definitions.map((find, index) => {
        const image = node('img');
        image.src = pictureOf(find);
        image.alt = '';
        const card = node('button', '', [image]);
        card.type = 'button';
        card.dataset.number = String(index + 1);
        list.append(node('li', '', [card]));
        return card;
    });

    function silence() {
        player?.pause();
        player = undefined;
        setText(listen, 'listen');
    }

    function play() {
        const url = soundOf(definitions[selected])?.url;
        if (!url) return;
        context.claimSound();
        const started = new Audio(url);
        player = started;
        setText(listen, 'stopSound');
        const stop = () => {
            if (player === started) silence();
        };
        started.addEventListener('ended', stop);
        started.play().catch(stop);
    }

    const points = linkPoints(
        context,
        definitions.map(({ x, z }, i) => ({ x, z, card: cards[i] })),
        (index) => {
            if (index !== selected) silence();
            selected = index;
            const find = definitions[index];
            picture.src = pictureOf(find);
            note.textContent = noteOf(find);
            const sound = soundOf(find);
            actions.hidden = !sound;
            listen.hidden = !sound?.url;
            cards.forEach((card, i) => card.setAttribute('aria-pressed', String(i === index)));
        },
    );
    function translate() {
        note.textContent = noteOf(definitions[selected]);
        definitions.forEach((find, i) => {
            for (const control of [points.pins[i], cards[i]])
                control.setAttribute('aria-label', `${i + 1}. ${noteOf(find)}`);
        });
    }
    onLanguageChange(translate);
    translate();
    return {
        get selected() {
            return points.selected;
        },
        select: (item) => points.open(definitions.findIndex((find) => find.id === item)),
        silence,
    };
}
