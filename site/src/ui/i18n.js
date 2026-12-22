// The interface language. Elements name their string in data attributes, so
// one pass over the page translates it, and a switch needs no reload:
//
//   data-i18n         the text of the element
//   data-i18n-label   its aria-label, and data-tip where it has a tooltip
//   data-i18n-alt     its alt text
//   data-i18n-title   its title
import { LANGUAGES, STRINGS } from './strings.js';

/** @import { Language, StringKey } from './strings.js' */

const STORAGE_KEY = 'language';
/** @type {Language} */
let language = 'en';
/** @type {(() => void)[]} */
const listeners = [];

/**
 * The interface language for a language tag such as `hr-HR`, if there is one.
 * @param {string | null} tag
 * @returns {Language | undefined}
 */
function matchLanguage(tag) {
    if (!tag) return undefined;
    const [base, ...subtags] = tag.toLowerCase().split('-');
    // Serbian is written in Latin where the tag says so, and by default in
    // Montenegro. Old systems call it Serbo-Croatian (sh).
    if (base === 'sh') return 'sr-Latn';
    if (base === 'sr' && !subtags.includes('cyrl')) {
        if (subtags.includes('latn') || subtags.includes('me')) return 'sr-Latn';
    }
    return Object.hasOwn(LANGUAGES, base) ? /** @type {Language} */ (base) : undefined;
}

/**
 * A link's ?lang= wins, then the visitor's last choice, then the first
 * browser language the walk speaks.
 * @param {string} search
 * @param {string | null} saved
 * @param {readonly string[]} preferred
 * @returns {Language}
 */
export function pickLanguage(search, saved, preferred) {
    const linked = new URLSearchParams(search).get('lang');
    return [linked, saved, ...preferred].map(matchLanguage).find(Boolean) ?? 'en';
}

/** @param {StringKey} key */
export function t(key) {
    return STRINGS[language][key];
}

/**
 * Sets the text of `target` and keeps it translated.
 * @param {HTMLElement} target
 * @param {StringKey} key
 */
export function setText(target, key) {
    target.dataset.i18n = key;
    target.textContent = t(key);
}

/**
 * Runs after each language switch, for text that `data-i18n` cannot express.
 * @param {() => void} listener
 */
export function onLanguageChange(listener) {
    listeners.push(listener);
}

/** @param {Language} next */
function applyLanguage(next) {
    language = next;
    document.documentElement.lang = LANGUAGES[next].tag;
    const read = (value) => t(/** @type {StringKey} */ (value));
    const each = (name, apply) => {
        for (const target of document.querySelectorAll(`[${name}]`))
            apply(target, read(target.getAttribute(name)));
    };
    each('data-i18n', (target, text) => (target.textContent = text));
    each('data-i18n-label', (target, text) => {
        target.setAttribute('aria-label', text);
        if (target.dataset.tip) target.dataset.tip = text;
    });
    each('data-i18n-alt', (target, text) => (target.alt = text));
    each('data-i18n-title', (target, text) => (target.title = text));
    for (const listener of listeners) listener();
}

// Storage throws where the browser blocks site data; the choice then lasts
// until the page closes.
function savedLanguage() {
    try {
        return localStorage.getItem(STORAGE_KEY);
    } catch {
        return null;
    }
}

function saveLanguage(value) {
    try {
        localStorage.setItem(STORAGE_KEY, value);
    } catch {
        // Nothing to do: see above.
    }
}

export function currentLanguage() {
    return language;
}

/** Translates the page into the visitor's language. */
export function startLanguage() {
    applyLanguage(pickLanguage(location.search, savedLanguage(), navigator.languages));
}

/** @param {Language} next The visitor's choice, kept for later visits. */
export function chooseLanguage(next) {
    saveLanguage(next);
    // A link that names a language must not undo the choice on reload.
    // Other links stay without one, so they open in the reader's own.
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) {
        url.searchParams.set('lang', next);
        history.replaceState(history.state, '', url);
    }
    applyLanguage(next);
}
