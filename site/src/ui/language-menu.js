import { element } from './element.js';
import { flagIcon } from './flags.js';
import { chooseLanguage, currentLanguage, onLanguageChange, t } from './i18n.js';
import { LANGUAGES } from './strings.js';

/** @import { Language } from './strings.js' */

/**
 * A round flag that opens the list of languages, the same on every page. Fills
 * the empty `#language` element; language-menu.css draws it.
 */
export function createLanguageMenu() {
    const root = element('#language');
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'language-toggle';
    toggle.dataset.tip = t('language');
    toggle.setAttribute('aria-controls', 'language-list');
    toggle.setAttribute('aria-expanded', 'false');
    const list = document.createElement('div');
    list.id = 'language-list';
    list.className = 'language-list';
    list.setAttribute('role', 'group');
    list.hidden = true;
    for (const part of [toggle, list]) {
        part.dataset.i18nLabel = 'language';
        part.setAttribute('aria-label', t('language'));
    }
    root.append(toggle, list);
    /** @type {Map<Language, HTMLButtonElement>} */
    const options = new Map();

    function setOpen(open) {
        list.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
    }

    for (const value of /** @type {Language[]} */ (Object.keys(LANGUAGES))) {
        const { name, tag } = LANGUAGES[value];
        const option = document.createElement('button');
        option.type = 'button';
        option.lang = tag;
        option.innerHTML = flagIcon(value);
        option.append(name);
        option.addEventListener('click', () => {
            chooseLanguage(value);
            setOpen(false);
            toggle.focus();
        });
        list.append(option);
        options.set(value, option);
    }

    function sync() {
        const current = currentLanguage();
        toggle.innerHTML = flagIcon(current, { round: true });
        for (const [value, option] of options)
            option.setAttribute('aria-pressed', String(value === current));
    }

    toggle.addEventListener('click', () => {
        setOpen(list.hidden);
        if (!list.hidden) options.get(currentLanguage())?.focus();
    });
    root.addEventListener('keydown', (event) => {
        if (list.hidden) return;
        if (event.key === 'Escape') {
            setOpen(false);
            toggle.focus();
        }
        const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        const buttons = [...options.values()];
        const index = buttons.findIndex((button) => button === document.activeElement);
        const next = index < 0 && step < 0 ? -1 : index + step;
        buttons.at(next % buttons.length)?.focus();
    });
    // A press or a Tab outside closes the list.
    document.addEventListener('pointerdown', (event) => {
        if (!root.contains(/** @type {Node} */ (event.target))) setOpen(false);
    });
    root.addEventListener('focusout', (event) => {
        const next = /** @type {Node | null} */ (event.relatedTarget);
        if (next && !root.contains(next)) setOpen(false);
    });
    onLanguageChange(sync);
    sync();
}
