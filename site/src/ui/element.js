/**
 * The page element for `selector`; index.html holds every one the walk uses.
 * @template {Element} [T=HTMLElement]
 * @param {string} selector
 * @returns {T}
 */
export function element(selector) {
    const found = document.querySelector(selector);
    if (!found) throw new Error(`index.html has no ${selector}`);
    return /** @type {T} */ (found);
}
