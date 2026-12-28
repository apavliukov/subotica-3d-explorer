import { element } from '../ui/element.js';
import { chooseLanguage, currentLanguage, setText, startLanguage, t } from '../ui/i18n.js';
import { places } from '../ui/places.js';
import { loadStreetPlan } from '../ui/street-plan.js';
import { LANGUAGES } from '../ui/strings.js';

/** @import { Language } from '../ui/strings.js' */

startLanguage();
/** @type {HTMLSelectElement} */
const language = element('#language');
for (const [code, { name, tag }] of Object.entries(LANGUAGES)) {
    const option = new Option(name, code);
    option.lang = tag;
    language.add(option);
}
language.value = currentLanguage();
language.addEventListener('change', () => chooseLanguage(/** @type {Language} */ (language.value)));

/** @type {SVGSVGElement} */
const map = element('#map');
const range = element('#range');
const bounds = map.viewBox.baseVal;
const controls = places.map((place, index) => {
    const pin = document.createElement('button');
    pin.className = 'pin';
    pin.textContent = String(index + 1);
    pin.dataset.i18nLabel = place.name;
    pin.setAttribute('aria-label', t(place.name));
    pin.style.left = `${(100 * (place.x - bounds.x)) / bounds.width}%`;
    pin.style.top = `${(100 * (place.z - bounds.y)) / bounds.height}%`;
    element('#points').append(pin);

    const item = document.createElement('li');
    const row = document.createElement('button');
    const name = document.createElement('strong');
    const note = document.createElement('span');
    setText(name, place.name);
    setText(note, place.note);
    row.dataset.number = String(index + 1);
    row.append(name, note);
    item.append(row);
    element('#captions').append(item);
    for (const control of [pin, row]) {
        control.addEventListener('click', () => select(index));
        control.addEventListener('pointerenter', (event) => {
            if (event.pointerType === 'mouse') select(index);
        });
        control.addEventListener('focus', () => select(index));
    }
    return { pin, row };
});

function select(index) {
    const place = places[index];
    range.setAttribute('cx', String(place.x));
    range.setAttribute('cy', String(place.z));
    range.setAttribute('r', String(place.radius));
    setText(element('#selection strong'), place.name);
    setText(element('#selection span'), place.note);
    controls.forEach(({ pin, row }, i) => {
        pin.setAttribute('aria-pressed', String(i === index));
        row.setAttribute('aria-pressed', String(i === index));
    });
}
select(0);
import.meta.hot?.on('scene:updated', () => location.reload());
try {
    await loadStreetPlan(map);
} catch {
    const error = element('#error');
    setText(error, 'sceneMissing');
    error.hidden = false;
}
