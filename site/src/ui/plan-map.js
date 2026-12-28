import { t } from './i18n.js';

/** @import { StringKey } from './strings.js' */
/** @typedef {{ x: number, z: number }} PlanPoint Scene metres. */

const STEPS = [1, 1.5, 2.25, 3.5, 5];
// How close to the edge of the view a point may be, as a share of the view.
const MARGIN = 0.15;

/**
 * Keeps a square view inside a square plan.
 * @param {number} start @param {number} size
 * @param {number} low @param {number} whole
 */
const clamp = (start, size, low, whole) => Math.min(Math.max(start, low), low + whole - size);

/**
 * The view after a zoom to `size`. `focus` keeps its place on screen, so a
 * selected point cannot leave the map.
 * @param {{ x: number, y: number, size: number }} view
 * @param {number} size
 * @param {{ x: number, y: number, size: number }} plan
 * @param {PlanPoint} [focus] The middle of the view by default.
 */
export function zoomView(view, size, plan, focus) {
    const x = focus?.x ?? view.x + view.size / 2;
    const z = focus?.z ?? view.y + view.size / 2;
    const ratio = size / view.size;
    return {
        x: clamp(x - (x - view.x) * ratio, size, plan.x, plan.size),
        y: clamp(z - (z - view.y) * ratio, size, plan.y, plan.size),
        size,
    };
}

/**
 * Adds zoom buttons and pins to an SVG that street-plan.js has drawn. Every map
 * page uses it, so they all start from the same plan and zoom alike.
 * @param {SVGSVGElement} map
 * @param {{ drag?: boolean, onView?: () => void }} [options] `drag: false` for
 *     a page where dragging has another meaning; `onView` runs after each move.
 */
export function createPlanMap(map, { drag = true, onView } = {}) {
    const { x: west, y: north, width } = map.viewBox.baseVal;
    const plan = { x: west, y: north, size: width };
    let view = plan;
    let step = 0;
    /** @type {PlanPoint | undefined} */
    let focus;
    /** @type {{ pin: HTMLElement, point: PlanPoint }[]} */
    const pins = [];

    const frame = document.createElement('div');
    frame.className = 'plan-map';
    map.replaceWith(frame);
    const buttons = document.createElement('div');
    buttons.className = 'plan-zoom';
    const zoomIn = button('+', 'zoomIn', 1);
    const zoomOut = button('−', 'zoomOut', -1);
    buttons.append(zoomIn, zoomOut);
    frame.append(map, buttons);

    /** @param {string} sign @param {StringKey} label @param {number} change */
    function button(sign, label, change) {
        const control = document.createElement('button');
        control.type = 'button';
        control.textContent = sign;
        control.dataset.i18nLabel = label;
        control.setAttribute('aria-label', t(label));
        control.addEventListener('click', () => {
            const next = step + change;
            if (next < 0 || next >= STEPS.length) return;
            step = next;
            move(zoomView(view, plan.size / STEPS[step], plan, focus));
        });
        return control;
    }

    /** @param {{ pin: HTMLElement, point: PlanPoint }} entry */
    function place({ pin, point }) {
        const left = (point.x - view.x) / view.size;
        const top = (point.z - view.y) / view.size;
        pin.style.left = `${100 * left}%`;
        pin.style.top = `${100 * top}%`;
        pin.hidden = left < 0 || left > 1 || top < 0 || top > 1;
    }

    /** @param {typeof view} next */
    function move(next) {
        view = next;
        map.setAttribute('viewBox', `${view.x} ${view.y} ${view.size} ${view.size}`);
        // For SVG marks that keep their size on screen: their share of it.
        map.style.setProperty('--view', String(view.size / plan.size));
        pins.forEach(place);
        // Not `disabled`, which would drop the keyboard focus at the last step.
        zoomIn.setAttribute('aria-disabled', String(step === STEPS.length - 1));
        zoomOut.setAttribute('aria-disabled', String(step === 0));
        frame.classList.toggle('draggable', drag && step > 0);
        onView?.();
    }

    if (drag) {
        map.addEventListener('pointerdown', (event) => {
            if (step > 0) map.setPointerCapture(event.pointerId);
        });
        map.addEventListener('pointermove', (event) => {
            if (!map.hasPointerCapture(event.pointerId)) return;
            const metres = view.size / map.clientWidth;
            focus = undefined;
            move({
                x: clamp(view.x - event.movementX * metres, view.size, plan.x, plan.size),
                y: clamp(view.y - event.movementY * metres, view.size, plan.y, plan.size),
                size: view.size,
            });
        });
    }
    move(view);

    return {
        /**
         * Puts `pin` over the map at `point`.
         * @param {HTMLElement} pin @param {PlanPoint} point
         */
        pin(pin, point) {
            const entry = { pin, point };
            pins.push(entry);
            buttons.before(pin);
            place(entry);
        },
        /**
         * Brings a point into view and zooms around it from then on.
         * @param {PlanPoint} point
         */
        show(point) {
            focus = { x: point.x, z: point.z };
            const edge = view.size * MARGIN;
            const near = (start, at) => Math.min(Math.max(start, at + edge - view.size), at - edge);
            const x = clamp(near(view.x, point.x), view.size, plan.x, plan.size);
            const y = clamp(near(view.y, point.z), view.size, plan.y, plan.size);
            if (x !== view.x || y !== view.y) move({ x, y, size: view.size });
        },
    };
}
