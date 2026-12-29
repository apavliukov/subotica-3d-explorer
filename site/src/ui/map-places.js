import { Vector3 } from 'three';
import { onLanguageChange, setText, t } from './i18n.js';
import { places } from './places.js';

// Drawn, not typed: a letter sits off centre by its font's own metrics.
const ICON = `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <circle cx="10" cy="5.4" r="1.5" />
    <rect x="8.7" y="8.2" width="2.6" height="7.7" rx="1.1" />
</svg>`;

// One division of the scale bar, in metres.
const STEP = 25;

/**
 * Names the information signs on the overhead map, and draws north, a scale
 * bar and the size of the study area on its outline.
 * @param {HTMLElement} root An empty element that covers the map.
 * @param {number[]} bounds West, north, east and south, in metres.
 */
export function createMapPlaces(root, [west, north, east, south]) {
    const frame = document.createElement('div');
    frame.className = 'map-frame';
    frame.innerHTML = `
        <div class="map-compass"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1l4 10-4-2.4L2 11z" /></svg><span></span></div>
        <div class="map-size across"></div>
        <div class="map-size down"></div>
        <div class="map-scale"><i></i><i></i><span>0</span><span></span><span></span></div>`;
    const part = (selector) => /** @type {HTMLElement} */ (frame.querySelector(selector));
    // Set from here: the content security policy refuses style attributes in markup.
    part('.map-scale').style.width = `${(100 * 2 * STEP) / (east - west)}%`;
    setText(part('.map-compass span'), 'north');
    function showMetres() {
        const metres = (value) => `${value} ${t('metres')}`;
        part('.across').textContent = metres(east - west);
        part('.down').textContent = metres(south - north);
        part('.map-scale span:nth-of-type(2)').textContent = String(STEP);
        part('.map-scale span:nth-of-type(3)').textContent = metres(2 * STEP);
    }
    showMetres();
    onLanguageChange(showMetres);
    root.append(frame);
    const marks = places.map(({ name, label }) => {
        const mark = document.createElement('div');
        mark.className = `map-place ${label}`;
        mark.innerHTML = ICON;
        const text = document.createElement('span');
        setText(text, name);
        mark.append(text);
        root.append(mark);
        return mark;
    });
    const point = new Vector3();
    return {
        root,
        /** Call after the overhead camera changes. */
        place(camera) {
            const percent = (x, z) => {
                point.set(x, 0, z).project(camera);
                return [50 * (point.x + 1), 50 * (1 - point.y)];
            };
            places.forEach(({ x, z }, index) => {
                const [left, top] = percent(x, z);
                marks[index].style.left = `${left}%`;
                marks[index].style.top = `${top}%`;
            });
            const [left, top] = percent(west, north);
            const [right, bottom] = percent(east, south);
            frame.style.inset = `${top}% ${100 - right}% ${100 - bottom}% ${left}%`;
        },
    };
}
