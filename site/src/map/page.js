// The map page (map.html): one plan of the square with a layer of sounds,
// places or scenes. The layers read the same modules as the walk.
import { element } from '../ui/element.js';
import { setText, startLanguage } from '../ui/i18n.js';
import { createLanguageMenu } from '../ui/language-menu.js';
import { createPlanMap } from '../ui/plan-map.js';
import { loadStreetPlan } from '../ui/street-plan.js';
import { node, text } from './dom.js';
import { layers, pickLayer } from './layers.js';

/** @import { Layer, LayerId } from './layers.js' */

// The one site that _headers lets embed the page.
const EMBEDDER = 'https://pavliukov.com';

/** @type {SVGSVGElement} */
const map = element('#map');
// An article around the frame has a title of its own and is about one layer.
const embedded = window.self !== window.top;
document.documentElement.classList.toggle('embedded', embedded);
let current = pickLayer(location.search);
/** @type {Map<LayerId, { layer: Layer, parts: Element[] }>} */
const opened = new Map();
/** @type {((id: LayerId) => Layer) | undefined} */
let build;

/** @param {LayerId} id */
function layerUrl(id) {
    const url = new URL(location.href);
    url.searchParams.set('layer', id);
    return url.href;
}

const tabs = layers.map((entry) => {
    const link = text('a', entry.tab);
    link.addEventListener('click', (event) => {
        // A new tab or window is the browser's business.
        if (event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        show(entry.id);
    });
    // The address can gain ?lang= after the page opens.
    const update = () => (link.href = layerUrl(entry.id));
    link.addEventListener('pointerdown', update);
    link.addEventListener('focus', update);
    update();
    return link;
});
element('#layers').append(...tabs);

/** @param {LayerId} id @returns {Layer | undefined} */
function show(id) {
    if (id !== current.id) opened.get(current.id)?.layer.silence?.();
    current = layers.find((entry) => entry.id === id) ?? layers[0];
    history.replaceState(history.state, '', layerUrl(id));
    return render();
}

function render() {
    setText(element('title'), current.title);
    setText(element('h1'), current.title);
    layers.forEach(({ id }, index) => {
        if (id === current.id) tabs[index].setAttribute('aria-current', 'page');
        else tabs[index].removeAttribute('aria-current');
    });
    const layer = build?.(current.id);
    for (const [id, { parts }] of opened)
        for (const part of parts) part.toggleAttribute('hidden', id !== current.id);
    return layer;
}

/**
 * Tells the page around the frame how tall the content is, now and after every
 * change. It measures <main>: the document is never shorter than the frame, so
 * its height could not make the frame smaller.
 */
function reportHeight() {
    const main = element('main');
    new ResizeObserver(() => {
        const height = Math.ceil(main.getBoundingClientRect().height);
        window.parent.postMessage({ type: 'subotica-map:height', height }, EMBEDDER);
        // The name used by /sound: articles that frame the old address wait for it.
        window.parent.postMessage({ type: 'subotica-sound:height', height }, EMBEDDER);
    }).observe(main);
}

/** Null where the browser refuses it, as with site data blocked. */
function soundChannel() {
    try {
        return new BroadcastChannel('subotica-map-sound');
    } catch {
        return null;
    }
}

/** @param {LayerId} id @param {string} item */
function openItem(id, item) {
    show(id)?.select?.(item);
    // The link that led here is hidden now: the focus goes on from the item.
    const [, pins] = opened.get(id)?.parts ?? [];
    /** @type {HTMLElement | null | undefined} */
    const target = pins?.querySelector('.listener, [aria-pressed="true"]');
    target?.focus({ preventScroll: true });
}

startLanguage();
createLanguageMenu();
render();
if (embedded) reportHeight();
import.meta.hot?.on('scene:updated', () => location.reload());

try {
    const scene = await loadStreetPlan(map);
    const plan = createPlanMap(map, {
        onTap: (point) => opened.get(current.id)?.layer.tap?.(point),
        focus: () => opened.get(current.id)?.layer.selected,
    });
    // An article can hold several of these frames. Only one of them plays.
    const channel = soundChannel();
    channel?.addEventListener('message', () => {
        for (const { layer } of opened.values()) layer.silence?.();
    });
    build = (id) => {
        const ready = opened.get(id);
        if (ready) return ready.layer;
        const entry = layers.find((other) => other.id === id) ?? layers[0];
        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        map.append(group);
        const panel = node('section', `layer-${id}`);
        element('#panels').append(panel);
        const pins = plan.board();
        const parts = [group, pins, panel];
        try {
            const layer = entry.create({
                plan,
                group,
                pins,
                panel,
                scene,
                open: openItem,
                claimSound: () => channel?.postMessage(null),
            });
            opened.set(id, { layer, parts });
            return layer;
        } catch (error) {
            // Half a layer would stay over the others.
            for (const part of parts) part.remove();
            throw error;
        }
    };
    render();
} catch (error) {
    console.error(error);
    const message = element('#error');
    setText(message, 'sceneMissing');
    message.hidden = false;
}
