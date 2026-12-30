import { addSnowfall } from '../render/snowfall.js';
import { currentLanguage, onLanguageChange } from './i18n.js';
import { element } from './element.js';

export const SNOWFALL_KEY = 'J';

const labels = {
    en: 'Snowfall',
    hu: 'Havazás',
    sr: 'Снег',
    'sr-Latn': 'Sneg',
    hr: 'Snijeg',
    bs: 'Snijeg',
    cnr: 'Snijeg',
    ru: 'Снегопад',
};

/**
 * The season owns the snow cover. The visitor can switch the flakes on
 * independently, and leaving winter clears that choice.
 * @param {import('three').Scene} scene
 * @param {ReturnType<typeof import('../render/animation-clock.js').createAnimationClock>} clock
 * @param {(enabled: boolean) => boolean} cover
 * @param {() => void} redraw
 * @param {boolean} touch
 */
export function createSnowControls(scene, clock, cover, redraw, touch) {
    const flakes = addSnowfall(scene, clock);
    const button = document.createElement('button');
    button.id = 'snowfall';
    button.className = 'tool';
    button.dataset.key = SNOWFALL_KEY;
    button.setAttribute('aria-keyshortcuts', SNOWFALL_KEY);
    button.setAttribute('aria-pressed', 'false');
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2v20M9 4l3 3 3-3M9 20l3-3 3 3" />
        <path transform="rotate(60 12 12)" d="M12 2v20M9 4l3 3 3-3M9 20l3-3 3 3" />
        <path transform="rotate(-60 12 12)" d="M12 2v20M9 4l3 3 3-3M9 20l3-3 3 3" />
    </svg>`;
    function translate() {
        button.dataset.tip = labels[currentLanguage()];
        button.setAttribute('aria-label', button.dataset.tip);
    }
    translate();
    onLanguageChange(translate);
    if (touch) {
        const speed = element('#speed');
        const stack = document.createElement('div');
        stack.className = 'speed-stack';
        speed.replaceWith(stack);
        stack.append(speed, button);
    } else element('.controls-row').append(button);

    let winter = false;
    let walk = true;
    let falling = false;
    function setFalling(enabled) {
        falling = enabled;
        button.setAttribute('aria-pressed', String(falling));
        flakes.setEnabled(falling);
    }
    function toggle() {
        if (!winter || !walk) return;
        setFalling(!falling);
        redraw();
    }
    button.addEventListener('click', toggle);
    return {
        toggle,
        setLight: flakes.setLight,
        update: flakes.update,
        show(visible) {
            walk = visible;
            button.hidden = !walk || !winter;
        },
        setWinter(enabled) {
            winter = enabled;
            button.hidden = !walk || !winter;
            if (!winter) setFalling(false);
            return cover(enabled);
        },
    };
}
