import { element } from '../ui/element.js';
import { setText, startLanguage, t } from '../ui/i18n.js';
import { createLanguageMenu } from '../ui/language-menu.js';
import { places, READING_DISTANCE } from '../ui/places.js';
import { loadStreetPlan } from '../ui/street-plan.js';

startLanguage();
createLanguageMenu();

/** @type {SVGSVGElement} */
const map = element('#map');
const range = element('#range');

const controls = places.map((place, index) => {
    const pin = document.createElement('button');
    pin.className = 'pin';
    pin.textContent = String(index + 1);
    pin.dataset.i18nLabel = place.name;
    pin.setAttribute('aria-label', t(place.name));
    pin.hidden = true;
    element('#points').append(pin);

    const item = document.createElement('li');
    item.dataset.number = String(index + 1);
    const row = document.createElement('button');
    const name = document.createElement('strong');
    const note = document.createElement('span');
    setText(name, place.name);
    setText(note, place.note);
    row.append(name, note);
    const link = document.createElement('a');
    link.href = place.source;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    setText(link, 'readMore');
    item.append(row, link);
    element('#captions').append(item);
    /** @type {HTMLElement[]} */
    const targets = [pin, item];
    for (const control of targets) {
        control.addEventListener('click', () => select(index));
        control.addEventListener('pointerenter', (event) => {
            if (event.pointerType === 'mouse') select(index);
        });
        control.addEventListener('focusin', () => select(index));
    }
    return { pin, row, item };
});

function select(index) {
    const place = places[index];
    range.setAttribute('cx', String(place.x));
    range.setAttribute('cy', String(place.z));
    range.setAttribute('r', String(READING_DISTANCE));
    setText(element('#selection strong'), place.name);
    setText(element('#selection span'), place.note);
    controls.forEach(({ pin, row, item }, i) => {
        item.classList.toggle('selected', i === index);
        pin.setAttribute('aria-pressed', String(i === index));
        row.setAttribute('aria-pressed', String(i === index));
    });
}
select(0);
import.meta.hot?.on('scene:updated', () => location.reload());
try {
    await loadStreetPlan(map);
    const bounds = map.viewBox.baseVal;
    controls.forEach(({ pin }, index) => {
        const place = places[index];
        pin.style.left = `${(100 * (place.x - bounds.x)) / bounds.width}%`;
        pin.style.top = `${(100 * (place.z - bounds.y)) / bounds.height}%`;
        pin.hidden = false;
    });
} catch {
    const error = element('#error');
    setText(error, 'sceneMissing');
    error.hidden = false;
}
