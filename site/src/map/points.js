import { node } from './dom.js';

/** @import { LayerContext } from './layers.js' */

/**
 * Numbered pins on the plan, each linked to its card in the panel. A click on
 * either selects both and brings the point into view; pointing only highlights.
 * @param {LayerContext} context
 * @param {{ x: number, z: number, card: HTMLElement }[]} points
 * @param {(index: number) => void} onSelect Also runs for the first point at the start.
 */
export function linkPoints({ plan, pins }, points, onSelect) {
    let selected = 0;
    const buttons = points.map((point, index) => {
        const pin = node('button', 'pin', [String(index + 1)]);
        pin.type = 'button';
        plan.pin(pin, point, pins);
        for (const control of [pin, point.card])
            control.addEventListener('click', () => open(index));
        return pin;
    });

    /** @param {number} index */
    function select(index) {
        selected = index;
        buttons.forEach((pin, i) => {
            pin.setAttribute('aria-pressed', String(i === index));
            points[i].card.classList.toggle('selected', i === index);
        });
        onSelect(index);
    }

    /** @param {number} index */
    function open(index) {
        select(index);
        plan.show(points[index]);
    }
    select(0);
    return {
        pins: buttons,
        open,
        get selected() {
            return points[selected];
        },
    };
}
