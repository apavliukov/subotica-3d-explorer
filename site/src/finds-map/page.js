// The finds page (finds.html). Positions, distances and notes come from the
// walk's own finds, so the page follows every change to them.
import { definitions } from '../finds/index.js';
import { element } from '../ui/element.js';
import { currentLanguage, onLanguageChange, setText, startLanguage } from '../ui/i18n.js';
import { createLanguageMenu } from '../ui/language-menu.js';
import { createPlanMap } from '../ui/plan-map.js';
import { loadStreetPlan } from '../ui/street-plan.js';

/** @type {Record<string, string>} */
const pictures = import.meta.glob('../assets/finds/*.webp', {
    eager: true,
    query: '?url',
    import: 'default',
});
const pictureOf = (find) => pictures[`../assets/finds/${find.id}.webp`];
const noteOf = (find) => find.note[currentLanguage()];

startLanguage();
createLanguageMenu();

/** @type {SVGSVGElement} */
const map = element('#map');
const range = element('#range');
/** @type {HTMLImageElement} */
const picture = element('#find img');
/** @type {ReturnType<typeof createPlanMap> | undefined} */
let view;
let selected = 0;

const controls = definitions.map((find, index) => {
    const pin = document.createElement('button');
    pin.className = 'pin';
    pin.textContent = String(index + 1);
    const card = document.createElement('button');
    card.dataset.number = String(index + 1);
    const image = new Image();
    image.src = pictureOf(find);
    image.alt = '';
    card.append(image);
    const item = document.createElement('li');
    item.append(card);
    element('#finds').append(item);
    for (const control of [pin, card]) {
        control.addEventListener('pointerenter', (event) => {
            if (event.pointerType === 'mouse') select(index);
        });
        control.addEventListener('focus', () => select(index));
        control.addEventListener('click', () => {
            select(index);
            view?.show(find);
        });
    }
    return { pin, card };
});

/** @param {number} index */
function select(index) {
    selected = index;
    const find = definitions[index];
    range.setAttribute('cx', String(find.x));
    range.setAttribute('cy', String(find.z));
    range.setAttribute('r', String(find.trigger));
    picture.src = pictureOf(find);
    element('#find span').textContent = noteOf(find);
    controls.forEach((pair, i) => {
        for (const control of [pair.pin, pair.card])
            control.setAttribute('aria-pressed', String(i === index));
    });
}

function translate() {
    controls.forEach((pair, i) => {
        for (const control of [pair.pin, pair.card])
            control.setAttribute('aria-label', `${i + 1}. ${noteOf(definitions[i])}`);
    });
    select(selected);
}
onLanguageChange(translate);
translate();

import.meta.hot?.on('scene:updated', () => location.reload());
try {
    await loadStreetPlan(map);
    const plan = createPlanMap(map);
    view = plan;
    controls.forEach(({ pin }, index) => plan.pin(pin, definitions[index]));
} catch {
    const error = element('#error');
    setText(error, 'sceneMissing');
    error.hidden = false;
}
