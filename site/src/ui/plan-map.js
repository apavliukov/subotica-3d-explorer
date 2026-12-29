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

/** @typedef {ReturnType<typeof createPlanMap>} PlanMap */

/**
 * Adds zoom buttons, dragging and pins to an SVG that street-plan.js has drawn.
 * @param {SVGSVGElement} map
 * @param {{ onTap?: (point: PlanPoint) => void, focus?: () => PlanPoint | undefined }} [options]
 *     `onTap` gets a click on the plan that was no drag; `focus` is the point
 *     that zooming keeps in place while it is in view.
 */
export function createPlanMap(map, { onTap, focus } = {}) {
    const { x: west, y: north, width } = map.viewBox.baseVal;
    const plan = { x: west, y: north, size: width };
    let view = plan;
    let step = 0;
    /** @type {{ pin: HTMLElement, point: PlanPoint, inside: boolean }[]} */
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

    /** @param {PlanPoint} point */
    const inView = ({ x, z }) =>
        x >= view.x && x <= view.x + view.size && z >= view.y && z <= view.y + view.size;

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
            const point = focus?.();
            const kept = point && inView(point) ? point : undefined;
            move(zoomView(view, plan.size / STEPS[step], plan, kept));
        });
        return control;
    }

    /** @param {typeof pins[number]} entry */
    function place({ pin, point, inside }) {
        pin.hidden = !inView(point);
        let left = (point.x - view.x) / view.size;
        if (inside && !pin.hidden && frame.clientWidth) {
            const half = (pin.offsetWidth / 2 + 4) / frame.clientWidth;
            left = Math.min(Math.max(left, half), 1 - half);
        }
        pin.style.left = `${100 * left}%`;
        pin.style.top = `${(100 * (point.z - view.y)) / view.size}%`;
    }

    /** @param {typeof view} next */
    function move(next) {
        view = next;
        map.setAttribute('viewBox', `${view.x} ${view.y} ${view.size} ${view.size}`);
        pins.forEach(place);
        // Not `disabled`, which would drop the keyboard focus at the last step.
        zoomIn.setAttribute('aria-disabled', String(step === STEPS.length - 1));
        zoomOut.setAttribute('aria-disabled', String(step === 0));
        frame.classList.toggle('draggable', step > 0);
    }

    // Pixels moved since the press: a shaky click is still a click.
    let travel = 0;
    let [lastX, lastY] = [0, 0];
    // Only the first finger drags: a second one would pull the plan its own way.
    map.addEventListener('pointerdown', (event) => {
        if (!event.isPrimary) return;
        travel = 0;
        [lastX, lastY] = [event.clientX, event.clientY];
        if (step > 0) map.setPointerCapture(event.pointerId);
    });
    map.addEventListener('pointermove', (event) => {
        if (!event.isPrimary) return;
        // Browsers disagree on the unit of `movementX`.
        const [right, down] = [event.clientX - lastX, event.clientY - lastY];
        [lastX, lastY] = [event.clientX, event.clientY];
        travel += Math.abs(right) + Math.abs(down);
        if (!map.hasPointerCapture(event.pointerId) || travel < 5) return;
        const metres = view.size / map.clientWidth;
        move({
            x: clamp(view.x - right * metres, view.size, plan.x, plan.size),
            y: clamp(view.y - down * metres, view.size, plan.y, plan.size),
            size: view.size,
        });
    });
    map.addEventListener('click', (event) => {
        if (travel < 5) onTap?.(pointAt(event));
    });

    /** @param {MouseEvent} event @returns {PlanPoint} */
    function pointAt(event) {
        const box = map.getBoundingClientRect();
        return {
            x: view.x + ((event.clientX - box.left) / box.width) * view.size,
            z: view.y + ((event.clientY - box.top) / box.height) * view.size,
        };
    }

    // A label changes its width with the language and when its board opens.
    const resized = new ResizeObserver(() => pins.forEach(place));
    resized.observe(frame);
    move(view);

    return {
        /** A sheet over the map for the pins of one layer: hide it to hide them. */
        board() {
            const board = document.createElement('div');
            board.className = 'plan-board';
            buttons.before(board);
            return board;
        },
        /**
         * Puts `pin` over the map at `point`.
         * @param {HTMLElement} pin
         * @param {PlanPoint} point
         * @param {HTMLElement} board
         * @param {boolean} [inside] Shifts a wide pin sideways to stay on the map.
         */
        pin(pin, point, board, inside = false) {
            const entry = { pin, point: { x: point.x, z: point.z }, inside };
            pins.push(entry);
            board.append(pin);
            if (inside) resized.observe(pin);
            place(entry);
            return {
                /** @param {PlanPoint} next */
                move(next) {
                    entry.point = { x: next.x, z: next.z };
                    place(entry);
                },
            };
        },
        pointAt,
        /**
         * Brings a point into view.
         * @param {PlanPoint} point
         */
        show(point) {
            const edge = view.size * MARGIN;
            const near = (start, at) => Math.min(Math.max(start, at + edge - view.size), at - edge);
            const x = clamp(near(view.x, point.x), view.size, plan.x, plan.size);
            const y = clamp(near(view.y, point.z), view.size, plan.y, plan.size);
            if (x !== view.x || y !== view.y) move({ x, y, size: view.size });
        },
    };
}
