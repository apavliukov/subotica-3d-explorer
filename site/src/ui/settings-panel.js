import { element } from './element.js';
import { onLanguageChange, setText, t } from './i18n.js';
import { defaultBloom, nextTime, READY_TIMES, TIME_PRESETS } from './presets.js';

/** @import { StringKey } from './strings.js' */

// Line icons for the times, in the 24-unit grid and stroke of the round
// tools. Emoji would look different on every system.
export const TIME_ICONS = {
    noon: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
    golden: '<circle cx="12" cy="13" r="3.5"/><path d="M3 19h18M12 5.5v2M5.5 13h-2M20.5 13h-2M7 8l1.2 1.2M17 8l-1.2 1.2"/>',
    dusk: '<path d="M7 16a5 5 0 0 1 10 0M3 16h18M7 20h10M12 7v2M6 10.5l1.2 1M18 10.5l-1.2 1"/>',
    night: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
};

function timeIcon(time) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${TIME_ICONS[time]}</svg>`;
}

/**
 * @typedef {object} SettingControl
 * @property {string} name The field in presets.js.
 * @property {StringKey} label
 * @property {StringKey} [hint]
 * @property {{ value: string, label: StringKey, ready: boolean }[]} [choices]
 * @property {{ button: string, next: (value: string) => string }} [cycle]
 * @property {string} [card]
 * @property {string} [impliedBy] A setting that turns this one on.
 * @property {boolean} [inverted]
 * @property {string} [button]
 * @property {boolean} [linkOnly]
 */

// One control per URL setting. Later presets (night, summer, weather) add a
// row here and a field in presets.js. A control with `button` is a round
// toggle button beside the panel instead of a row inside it.
/** @type {SettingControl[]} */
export const SETTING_CONTROLS = [
    {
        name: 'time',
        label: 'timeOfDay',
        choices: TIME_PRESETS.map((value) => ({
            value,
            // Each time is also the key of its name.
            label: /** @type {StringKey} */ (value),
            ready: READY_TIMES.includes(value),
        })),
        // A round button that cycles the ready times, and the same choice on
        // the welcome card, so visitors see the light before they walk.
        cycle: { button: 'time-toggle', next: nextTime },
        card: 'welcome-time',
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
// shows only when `showUnready` or when a link already chose it.
function createChoices(control, name, settings, showUnready, change) {
    const group = document.createElement('fieldset');
    group.className = 'choice';
    // The times explain themselves; the legend is for screen readers.
    const legend = document.createElement('legend');
    legend.className = 'visually-hidden';
    setText(legend, control.label);
    group.append(legend);
    const options = document.createElement('div');
    const inputs = [];
    for (const choice of control.choices) {
        const selected = settings[control.name] === choice.value;
        if (!choice.ready && !showUnready && !selected) continue;
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = name;
        input.value = choice.value;
        // An unready preset stays selectable when a link already chose it.
        input.disabled = !choice.ready && !selected;
        if (name === 'time-photo') {
            label.dataset.i18nTitle = choice.label;
            label.title = t(choice.label);
        }
        if (!choice.ready) {
            label.dataset.i18nTitle = 'notLit';
            label.title = t('notLit');
        }
        input.addEventListener('change', () => change(control.name, choice.value));
        const text = document.createElement('span');
        setText(text, choice.label);
        label.append(input);
        if (control.name === 'time') label.insertAdjacentHTML('beforeend', timeIcon(choice.value));
        if (name === 'time-photo') text.className = 'visually-hidden';
        label.append(text);
        options.append(label);
        inputs.push(input);
    }
    group.append(options);
    return { group, inputs };
}

// A gear button opens a panel of SETTING_CONTROLS. `onChange` receives a
// new settings object each time a control changes, synchronously inside the
// click, so it may request full screen.
export function createSettingsPanel(button, panel, initial, onChange) {
    let settings = { ...initial };
    const inputs = new Map();
    const choiceInputs = [];
    const cycleButtons = [];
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
            // A control with a round cycle button has no row in the panel: the
            // button and the welcome card already offer the choice.
            if (!control.cycle) {
                const { group, inputs: radios } = createChoices(
                    control,
                    control.name,
                    settings,
                    true,
                    change,
                );
                group.classList.add('setting');
                form.append(group);
                choiceInputs.push(...radios.map((input) => ({ control, input })));
            }
            if (control.card) {
                const card = createChoices(
                    control,
                    `${control.name}-card`,
                    settings,
                    false,
                    change,
                );
                element(`#${control.card}`).replaceChildren(card.group);
                choiceInputs.push(...card.inputs.map((input) => ({ control, input })));
            }
            if (control.name === 'time') {
                const photo = createChoices(control, 'time-photo', settings, false, change);
                element('#photo-light').replaceChildren(photo.group);
                choiceInputs.push(...photo.inputs.map((input) => ({ control, input })));
            }
            if (control.cycle) {
                const { button: id, next } = control.cycle;
                const cycle = element(`#${id}`);
                cycle.addEventListener('click', () =>
                    change(control.name, next(settings[control.name])),
                );
                cycleButtons.push({ control, button: cycle });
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
        for (const { control, button: cycle } of cycleButtons) {
            const value = settings[control.name];
            const label = control.choices.find((choice) => choice.value === value).label;
            cycle.innerHTML = timeIcon(value);
            const text = `${t(control.label)}: ${t(label)}`;
            cycle.dataset.tip = text;
            cycle.setAttribute('aria-label', text);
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

    function setOpen(open) {
        panel.hidden = !open;
        button.setAttribute('aria-expanded', String(open));
    }

    button.addEventListener('click', () => setOpen(panel.hidden));
    panel.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        // Escape closes one layer at a time: the map below stays open.
        event.stopPropagation();
        setOpen(false);
        button.focus();
    });
    document.addEventListener('pointerdown', (event) => {
        if (!panel.hidden && !panel.contains(event.target) && !button.contains(event.target)) {
            setOpen(false);
        }
    });
    sync();
    onLanguageChange(sync);
    setOpen(false);
    return {
        close: () => setOpen(false),
        // Changes a setting from outside the panel, such as leaving full screen.
        set(name, value) {
            if (settings[name] !== value) change(name, value);
        },
    };
}
