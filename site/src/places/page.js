import { element } from '../ui/element.js';
import { setText, startLanguage, t } from '../ui/i18n.js';
import { createLanguageMenu } from '../ui/language-menu.js';
import { places } from '../ui/places.js';
import { createPlanMap } from '../ui/plan-map.js';
import { loadStreetPlan } from '../ui/street-plan.js';

startLanguage();
createLanguageMenu();

/** @type {SVGSVGElement} */
const map = element('#map');
const range = element('#range');
/** @type {ReturnType<typeof createPlanMap> | undefined} */
let view;
const controls = places.map((place, index) => {
    const pin = document.createElement('button');
    pin.className = 'pin';
    pin.textContent = String(index + 1);
    pin.dataset.i18nLabel = place.name;
    pin.setAttribute('aria-label', t(place.name));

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
        control.addEventListener('click', () => {
            select(index);
            view?.show(place);
        });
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
    const plan = createPlanMap(map);
    view = plan;
    controls.forEach(({ pin }, index) => plan.pin(pin, places[index]));
} catch {
    const error = element('#error');
    setText(error, 'sceneMissing');
    error.hidden = false;
}
