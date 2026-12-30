import { element } from './element.js';
import { onLanguageChange, setText, t } from './i18n.js';
import { defaultBloom, READY_TIMES, SEASONS, TIME_PRESETS } from './presets.js';

/** @import { StringKey } from './strings.js' */

// One set of icons for the seasons and the times: the 24-unit grid and rounded
// strokes of the round tools, in muted colours that read on the light panels.
// index.html repeats those of the welcome card for the first paint. Spring and
// summer wait for their scenes, see SEASONS in presets.js.
export const LOOK_ICONS = {
    winter: '<path stroke="#2f7fb0" d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.8 4.4 12 6.6l2.2-2.2M9.8 19.6l2.2-2.2 2.2 2.2"/>',
    spring: '<path stroke="#4f8a34" d="M12 21v-9"/><path fill="#a5cf6b" stroke="#4f8a34" d="M12 15c-4.5 0-7-2.5-7-6.5 4.5 0 7 2.5 7 6.5zM12 12c0-4.5 2.5-7.5 7-7.5 0 4.5-2.5 7.5-7 7.5z"/>',
    summer: '<path stroke="#8a5a34" d="M12 21v-8M9 21h6"/><path fill="#6fae58" stroke="#33753a" d="M8 15a4 4 0 0 1-2-7.3 6 6 0 0 1 12 0A4 4 0 0 1 16 15z"/>',
    autumn: '<path fill="#e0883a" stroke="#a9521c" d="M8.6 15.4C5.6 9.4 10 4.6 19.4 4.6c.4 9.4-4.4 13.8-10.8 10.8z"/><path stroke="#a9521c" d="M4.6 19.4 14 10"/>',
    noon: '<circle fill="#f6c443" stroke="#b97a08" cx="12" cy="12" r="4"/><path stroke="#b97a08" d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
    golden: '<circle fill="#f3a04c" stroke="#c0601a" cx="12" cy="13" r="3.5"/><path stroke="#c0601a" d="M3 19h18M12 5.5v2M5.5 13h-2M20.5 13h-2M7 8l1.2 1.2M17 8l-1.2 1.2"/>',
    dusk: '<path fill="#e08a86" stroke="#a5485c" d="M7 16a5 5 0 0 1 10 0"/><path stroke="#a5485c" d="M12 7v2M6 10.5l1.2 1M18 10.5l-1.2 1"/><path stroke="#6a5a94" d="M3 16h18M7 20h10"/>',
    night: '<path fill="#8f9bd4" stroke="#454f92" d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
};

function lookIcon(value) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${LOOK_ICONS[value]}</svg>`;
}

/**
 * @typedef {object} SettingControl
 * @property {string} name The field in presets.js.
 * @property {StringKey} label
 * @property {StringKey} [hint]
 * @property {{ value: string, label: StringKey, ready: boolean }[]} [choices]
 * @property {string} [key] The hotkey that moves on to the next choice, in main.js.
 * @property {string} [impliedBy] A setting that turns this one on.
 * @property {boolean} [inverted]
 * @property {string} [button]
 * @property {boolean} [linkOnly]
 */

// Each season and time is also the key of its name.
const choice = (value, ready = true) => ({
    value,
    label: /** @type {StringKey} */ (value),
    ready,
});

// One control per URL setting. Later presets (weather) add a row here and a
// field in presets.js. A control with `choices` is a part of the look: it has a
// row on the welcome card, where visitors see it before they walk, and one in
// the look panel. A control with `button` is a round toggle button beside the
// panel instead of a row inside it.
/** @type {SettingControl[]} */
export const SETTING_CONTROLS = [
    { name: 'season', label: 'season', key: 'G', choices: SEASONS.map((name) => choice(name)) },
    {
        name: 'time',
        label: 'timeOfDay',
        key: 'T',
        choices: TIME_PRESETS.map((name) => choice(name, READY_TIMES.includes(name))),
    },
    { name: 'sky', label: 'skyShading' },
    { name: 'gtao', label: 'ambientOcclusion', impliedBy: 'cinema' },
    { name: 'lens', label: 'bloom', impliedBy: 'cinema' },
    { name: 'map', label: 'minimap' },
    { name: 'perf', label: 'perfOverlay', hint: 'perfHint' },
    { name: 'mute', label: 'sound', inverted: true, button: 'sound-toggle' },
    // Cinema is a link-only preset for presentations (?cinema=1): it fills
    // the window with both effects at DPR 2, too heavy to offer in the panel.
    { name: 'cinema', label: 'cinema', linkOnly: true },
];

// A segmented radio group for a control with choices. An unready choice
// shows only when a link already chose it.
function createChoices(control, place, settings, change) {
    const group = document.createElement('fieldset');
    group.className = 'choice';
    const legend = document.createElement('legend');
    const name = document.createElement('span');
    setText(name, control.label);
    legend.append(name);
    if (place === 'panel') {
        const key = document.createElement('kbd');
        key.textContent = control.key;
        key.setAttribute('aria-hidden', 'true');
        legend.append(key);
    } else {
        // The card's rows explain themselves; the legend is for screen readers.
        legend.className = 'visually-hidden';
    }
    const options = document.createElement('div');
    const inputs = [];
    for (const { value, label: text, ready } of control.choices) {
        if (!ready && settings[control.name] !== value) continue;
        const label = document.createElement('label');
        if (!ready) {
            label.dataset.i18nTitle = 'notLit';
            label.title = t('notLit');
        }
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = `${control.name}-${place}`;
        input.value = value;
        input.addEventListener('change', () => change(control.name, value));
        const caption = document.createElement('span');
        setText(caption, text);
        label.append(input);
        label.insertAdjacentHTML('beforeend', lookIcon(value));
        label.append(caption);
        options.append(label);
        inputs.push(input);
    }
    group.append(legend, options);
    return { group, inputs };
}

// A panel that opens from any of `buttons` and closes on Escape or a press
// outside.
function createPopover(panel, buttons, onOpen = () => {}) {
    let opener = buttons[0];
    function setOpen(open) {
        panel.hidden = !open;
        for (const button of buttons)
            button.setAttribute('aria-expanded', String(open && button === opener));
    }
    for (const button of buttons) {
        button.addEventListener('click', (event) => {
            opener = button;
            const open = panel.hidden;
            if (open) onOpen();
            setOpen(open);
            // A press of a key or a gamepad button has no click count: move the
            // focus along, because the panel is not next to its button.
            if (open && !event.detail)
                (
                    panel.querySelector('input[type=radio]:checked') ?? panel.querySelector('input')
                )?.focus();
        });
    }
    panel.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        // Escape closes one layer at a time: the map below stays open.
        event.stopPropagation();
        setOpen(false);
        opener.focus();
    });
    document.addEventListener('pointerdown', (event) => {
        if (panel.hidden || panel.contains(event.target)) return;
        if (!buttons.some((button) => button.contains(event.target))) setOpen(false);
    });
    setOpen(false);
    return { close: () => setOpen(false) };
}

// A gear button opens a panel of SETTING_CONTROLS, and the look buttons one with
// the season and the light. `onChange` receives a
// new settings object each time a control changes, synchronously inside the
// click, so it may request full screen.
export function createSettingsPanel(button, panel, initial, onChange) {
    let settings = { ...initial };
    const inputs = new Map();
    const choiceInputs = [];
    /** @type {HTMLElement} */
    const lookPanel = element('#look');
    const lookButtons = [element('#look-toggle'), element('#photo-look')];
    /** @type {HTMLElement} */
    const card = element('#welcome-look');
    card.replaceChildren();
    const form = document.createElement('form');
    form.addEventListener('submit', (event) => event.preventDefault());

    for (const control of SETTING_CONTROLS) {
        if (control.linkOnly) continue;
        if (control.button) {
            const toggle = element(`#${control.button}`);
            toggle.addEventListener('click', () => {
                const pressed = toggle.getAttribute('aria-pressed') !== 'true';
                change(control.name, control.inverted ? !pressed : pressed);
            });
            inputs.set(control.name, toggle);
            continue;
        }
        if (control.choices) {
            for (const place of ['card', 'panel']) {
                const { group, inputs: radios } = createChoices(control, place, settings, change);
                (place === 'card' ? card : lookPanel).append(group);
                choiceInputs.push(...radios.map((input) => ({ control, input })));
            }
            continue;
        }
        const label = document.createElement('label');
        label.className = 'setting toggle';
        const text = document.createElement('span');
        const name = document.createElement('span');
        setText(name, control.label);
        text.append(name);
        if (control.hint) {
            const hint = document.createElement('small');
            setText(hint, control.hint);
            text.append(hint);
        }
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.setAttribute('role', 'switch');
        input.addEventListener('change', () => {
            change(control.name, control.inverted ? !input.checked : input.checked);
        });
        label.append(text, input);
        form.append(label);
        inputs.set(control.name, input);
    }
    panel.append(form);

    function change(name, value) {
        if (name === 'time' && settings.lens === defaultBloom(settings.time)) {
            settings.lens = defaultBloom(value);
        }
        settings = { ...settings, [name]: value };
        sync();
        onChange({ ...settings });
    }

    function sync() {
        for (const { control, input } of choiceInputs) {
            input.checked = input.value === settings[control.name];
        }
        // The look buttons show the current season and light side by side.
        const { season, time } = settings;
        const text = `${t('seasonAndLight')}: ${t(season)}, ${t(time)}`;
        for (const button of lookButtons) {
            button.innerHTML = lookIcon(season) + lookIcon(time);
            button.dataset.tip = text;
            button.setAttribute('aria-label', text);
        }
        for (const control of SETTING_CONTROLS) {
            if (control.linkOnly || control.choices) continue;
            const input = inputs.get(control.name);
            if (control.button) {
                const value = settings[control.name];
                input.setAttribute('aria-pressed', String(control.inverted ? !value : value));
                continue;
            }
            const implied = control.impliedBy && settings[control.impliedBy];
            const value = settings[control.name];
            input.checked = implied || (control.inverted ? !value : value);
            input.disabled = Boolean(implied);
        }
    }

    /** @type {ReturnType<typeof createPopover>[]} */
    const popovers = [];
    function close() {
        for (const popover of popovers) popover.close();
    }
    // One panel at a time: on a phone both are sheets on the bottom edge.
    popovers.push(
        createPopover(panel, [button], close),
        createPopover(lookPanel, lookButtons, close),
    );
    sync();
    onLanguageChange(sync);
    return {
        close,
        // Changes a setting from outside the panel, such as leaving full screen.
        set(name, value) {
            if (settings[name] !== value) change(name, value);
        },
    };
}
