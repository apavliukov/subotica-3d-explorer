import { setText } from '../ui/i18n.js';

/** @import { StringKey } from '../ui/strings.js' */

/**
 * @template {keyof HTMLElementTagNameMap} K
 * @param {K} tag
 * @param {string} [className]
 * @param {(Node | string)[]} [children]
 */
export function node(tag, className = '', children = []) {
    const created = document.createElement(tag);
    if (className) created.className = className;
    created.append(...children);
    return created;
}

/**
 * An element whose text follows the language.
 * @template {keyof HTMLElementTagNameMap} K
 * @param {K} tag
 * @param {StringKey} key
 * @param {string} [className]
 */
export function text(tag, key, className) {
    const created = node(tag, className);
    setText(created, key);
    return created;
}

/** @param {StringKey} key @param {() => void} onClick */
export function button(key, onClick) {
    const created = text('button', key);
    created.type = 'button';
    created.addEventListener('click', onClick);
    return created;
}

/** @param {string} className @param {{ x: number, z: number }} centre @param {number} r */
export function circle(className, { x, z }, r) {
    const created = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    created.setAttribute('class', className);
    created.setAttribute('cx', String(x));
    created.setAttribute('cy', String(z));
    created.setAttribute('r', String(r));
    return created;
}
